/**
 * 黑名单查询页面组件
 * 功能：模糊查询黑名单记录，支持多字段搜索
 * 特色：二次元可爱风格，支持UU号、QQ号、标题、原因等多字段模糊查询
 */

'use client';

import { useState, useEffect } from 'react';
import { ImageViewerModal } from '@/components/modals/ImageViewerModal';
import { useImageViewer } from '@/hooks/useImageViewer';

// 证据图片信息接口
interface EvidenceImage {
  url: string;
  githubUrl?: string;
  fileName?: string;
  filePath?: string;
  repo?: string;
  sha?: string;
  img?: string; // 兼容旧格式
}

interface BlacklistRecord {
  id: string;
  uu?: string;
  qq?: string;
  title: string;
  reason: string;
  evidence_images: (string | EvidenceImage)[];
  created_by: string;
  created_at: string;
  updated_at: string;
}

export default function BlacklistQueryPage() {
  const [searchValue, setSearchValue] = useState('');
  const [searchResults, setSearchResults] = useState<BlacklistRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchType, setSearchType] = useState<'fuzzy' | 'exact'>('fuzzy'); // 搜索类型：模糊或精确
  const [hasSearched, setHasSearched] = useState(false); // 标记是否已经执行过搜索
  
  // 使用图片查看器hook管理状态
  const { isOpen: imageViewerOpen, currentImageUrl, openImageViewer, closeImageViewer } = useImageViewer();

  /**
   * 智能识别搜索类型
   * - 纯数字且长度固定（UU号：8-12位，QQ号：5-12位）→ 精确查询
   * - 包含文字或不确定 → 模糊查询
   */
  const detectSearchType = (value: string): 'fuzzy' | 'exact' => {
    const trimmedValue = value.trim();
    
    // 检查是否为纯数字
    if (/^\d+$/.test(trimmedValue)) {
      const length = trimmedValue.length;
      
      // UU号通常为8-12位数字
      if (length === 8) {
        return 'exact';
      }
      
      // QQ号通常为5-12位数字
      if (length >= 9 && length <= 12) {
        return 'exact';
      }
    }
    
    // 默认使用模糊查询
    return 'fuzzy';
  };

  /**
   * 精确查询 - 针对UU号或QQ号进行精确匹配
   */
  const handleExactSearch = async (value: string) => {
    const trimmedValue = value.trim();
    
    // 判断是UU号还是QQ号
    const isUU = trimmedValue.length === 8;
    const field = isUU ? 'uu' : 'qq';
    
    try {
      const params = new URLSearchParams({
        [field]: trimmedValue,
        page: '1',
        limit: '50'
      });

      const response = await fetch(`/api/blacklist?${params}`);
      const data = await response.json();
      
      if (response.ok) {
        setSearchResults(data.data || []);
      } else {
        setError(data.error || '精确查询失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    }
  };

  /**
   * 智能路由搜索 - 根据输入内容自动选择查询方式
   * - 纯数字且长度固定 → 精确查询（性能优化）
   * - 包含文字或不确定 → 模糊查询（全面搜索）
   */
  const handleSearch = async () => {
    if (!searchValue.trim()) {
      setError('请输入搜索内容');
      return;
    }

    setIsLoading(true);
    setError('');
    setHasSearched(true); // 标记已执行搜索
    
    // 智能识别搜索类型
    const detectedType = detectSearchType(searchValue);
    setSearchType(detectedType);
    
    try {
      if (detectedType === 'exact') {
        // 精确查询 - 针对UU号或QQ号
        await handleExactSearch(searchValue);
      } else {
        // 模糊查询 - 多字段搜索
        const params = new URLSearchParams({
          search: searchValue.trim(),
          page: '1',
          limit: '50'
        });

        const response = await fetch(`/api/blacklist?${params}`);
        const data = await response.json();
        
        if (response.ok) {
          setSearchResults(data.data || []);
        } else {
          setError(data.error || '模糊查询失败');
        }
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 清空查询结果
   */
  const clearResults = () => {
    setSearchValue('');
    setSearchResults([]);
    setError('');
    setHasSearched(false); // 重置搜索状态
    setSearchType('fuzzy');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-fuchsia-50 p-4 relative overflow-hidden">
      {/* 装饰性背景元素 - 樱花粉主题 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-20 h-20 bg-pink-300/20 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-32 right-20 w-16 h-16 bg-rose-300/20 rounded-full blur-lg animate-bounce delay-300"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-fuchsia-300/20 rounded-full blur-md animate-pulse delay-700"></div>
        <div className="absolute bottom-40 right-1/3 w-24 h-24 bg-pink-400/15 rounded-full blur-2xl"></div>
        {/* 爱心粒子特效 */}
        <div className="absolute top-1/4 left-1/3 animate-bounce text-pink-400 text-2xl">💖</div>
        <div className="absolute top-1/3 right-1/4 animate-bounce delay-500 text-rose-400 text-2xl">🌸</div>
        <div className="absolute bottom-1/4 left-1/5 animate-bounce delay-1000 text-fuchsia-400 text-2xl">✨</div>
      </div>
      <ImageViewerModal
        isOpen={imageViewerOpen}
        imageUrl={currentImageUrl}
        onClose={closeImageViewer}
      />
      
      <div className="max-w-4xl mx-auto relative z-10">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <div className="inline-block relative">
            <div className="absolute -inset-2 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full blur opacity-30 animate-pulse"></div>
            <h1 className="relative text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-600 via-rose-600 to-fuchsia-600 bg-clip-text text-transparent mb-4">
              🌸 黑名单智能查询
            </h1>
          </div>
          <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-6 mx-auto max-w-2xl border-2 border-white/30 shadow-xl">
            <p className="text-gray-700 text-sm md:text-base leading-relaxed">
              ✨ 支持UU号、QQ号、标题、原因等多字段智能搜索
              <br className="hidden md:block" />
              <span className="text-pink-600 font-medium">💡 建议：</span>每次只输入一个字段进行查询(例如:只输入QQ号或者只输入UU号,不要同时输入QQ号和UU号)
            </p>
          </div>
        </div>

        {/* 搜索区域 */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 mb-8 shadow-2xl border border-white/30">
            {/* 搜索输入框 */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-gray-400 text-lg">🔍</span>
              </div>
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="请输入UU号、QQ号、标题或关键词进行搜索..."
                className="w-full pl-12 pr-32 py-4 bg-white/80 border-2 border-gray-200 rounded-2xl text-lg focus:outline-none focus:ring-4 focus:ring-pink-200 focus:border-pink-400 transition-all duration-300 shadow-inner"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  }
                }}
              />
              <button
                onClick={handleSearch}
                disabled={isLoading}
                className="absolute inset-y-0 right-0 px-6 m-2 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-xl hover:from-pink-600 hover:to-rose-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
              >
                <span className="font-semibold">
                  {isLoading ? '🔍 搜索中...' : '🔍 搜索'}
                </span>
              </button>
            </div>
            
            {/* 智能提示 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-2xl border-2 border-green-100 shadow-md">
                <span className="text-green-700 text-sm leading-relaxed">
                  输入纯数字自动切换：UU号(8位) 或 QQ号(9-12位)
                  <br />
                  <span className="text-xs text-green-600">✨ 快速定位，秒出结果</span>
                </span>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-2xl border-2 border-blue-100 shadow-md">
                <span className="text-blue-700 text-sm leading-relaxed">
                  输入文字或混合内容：标题、原因、昵称等
                  <br />
                  <span className="text-xs text-blue-600">🌟 智能匹配，全面搜索</span>
                </span>
              </div>
            </div>
          </div>

          {/* 加载状态 */}
          {isLoading && (
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 text-center border border-white/30 shadow-2xl">
              <div className="relative inline-block">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-300 border-t-pink-500 mx-auto mb-6"></div>
                <div className="absolute inset-0 rounded-full animate-ping bg-pink-200 opacity-20"></div>
              </div>
              <h3 className="text-xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent mb-3">
                正在为您搜索...
              </h3>
            </div>
          )}

          {/* 错误提示 */}
          {error && (
            <div className="bg-gradient-to-br from-red-50 to-rose-50 backdrop-blur-xl rounded-3xl p-6 border-2 border-red-200 shadow-2xl">
              <div className="flex items-center">
                <div className="text-red-500 text-3xl mr-4 animate-bounce">❌</div>
                <div className="flex-1">
                  <h3 className="text-red-800 font-bold text-lg mb-2">搜索出错</h3>
                  <p className="text-red-600 text-sm leading-relaxed">{error}</p>
                </div>
              </div>
              <div className="mt-4 bg-white/70 rounded-2xl p-4">
                <p className="text-xs text-red-500">
                  💡 建议检查网络连接或稍后重试，如问题持续请联系技术支持
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 搜索结果 */}
        {searchResults.length > 0 && (
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 mb-8 shadow-2xl border border-white/30">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold">📋</span>
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  搜索结果 ({searchResults.length} 条记录)
                </h3>
              </div>
              <button
                onClick={clearResults}
                className="px-4 py-2 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 rounded-2xl hover:from-gray-300 hover:to-gray-400 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
              >
                🗑️ 清空结果
              </button>
            </div>

            <div className="space-y-6">
              {searchResults.map((record) => (
                <div key={record.id} className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 border-2 border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]">
                  {/* 标题栏 */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                    <div className="flex-1">
                      <h4 className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-1">
                        {record.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>🕒 {new Date(record.created_at).toLocaleString()}</span>
                        <span>•</span>
                        <span>👤 {record.created_by}</span>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-bold rounded-2xl shadow-md">
                      🚫 黑名单
                    </span>
                  </div>
                  
                  {/* 详细信息 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">📱</span>
                        <div>
                          <p className="text-xs text-gray-500">UU号</p>
                          <p className="font-semibold text-gray-800">{record.uu || '未填写'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">💬</span>
                        <div>
                          <p className="text-xs text-gray-500">QQ号</p>
                          <p className="font-semibold text-gray-800">{record.qq || '未填写'}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-start gap-2">
                        <span className="text-lg mt-1">📝</span>
                        <div className="flex-1">
                          <p className="text-xs text-gray-500 mb-1">原因</p>
                          <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-xl">
                            {record.reason}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* 证据图片 */}
                  {record.evidence_images && record.evidence_images.length > 0 && (
                    <div className="mt-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">📸</span>
                        <span className="font-semibold text-gray-700">证据图片 ({record.evidence_images.length}张)</span>
                      </div>
                      <div className="flex gap-3 overflow-x-auto pb-2">
                        {record.evidence_images.map((img, index) => {
                          // 兼容新旧格式：新格式为对象包含url字段，旧格式为字符串URL
                          // 添加默认占位图片，确保即使图片URL无效或不存在时也能显示占位图
                          const imageUrl = typeof img === 'string' ? img : (img.url || img.img || '/file.svg');
                          
                          // 添加图片加载错误处理
                          const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
                            e.currentTarget.src = '/file.svg';
                          };
                          
                          return (
                            <div 
                              key={index} 
                              className="flex-shrink-0 relative group cursor-pointer"
                              onClick={() => openImageViewer(imageUrl)}
                            >
                              <img
                                src={imageUrl}
                                alt={`证据图片 ${index + 1}`}
                                className="w-20 h-20 object-cover rounded-xl border-2 border-gray-200 shadow-md group-hover:scale-110 transition-transform duration-200"
                                onError={handleImageError}
                              />
                              <div className="absolute inset-0 bg-gradient-to-br from-black/30 to-black/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                                <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1 shadow-lg transform group-hover:scale-110 transition-transform duration-200">
                                  <span className="text-gray-800 text-xs font-bold flex items-center gap-1">
                                    🔍 查看大图
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 无结果提示 */}
        {searchResults.length === 0 && !isLoading && !error && !searchValue.trim() && (
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 text-center border border-white/30 shadow-2xl">
            <div className="text-8xl mb-6 animate-bounce">🔍</div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-gray-600 to-gray-400 bg-clip-text text-transparent mb-3">
              准备开始智能搜索
            </h3>
            <p className="text-gray-600 leading-relaxed">
              输入UU号、QQ号、标题或关键词
              <br />
              <span className="text-pink-600 font-medium">✨ 智能助手将为您匹配最佳搜索方式</span>
            </p>
          </div>
        )}

        {/* 搜索成功但无结果提示 - 只有在点击搜索按钮后才显示 */}
        {searchResults.length === 0 && !isLoading && !error && searchValue.trim() && hasSearched && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 backdrop-blur-xl rounded-3xl p-8 border-2 border-green-200 shadow-2xl">
            <div className="text-center">
              <div className="text-8xl mb-6 animate-pulse">🎉</div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                太棒了！搜索完成
              </h3>
              <div className="bg-white/70 rounded-2xl p-6 mb-4">
                <p className="text-green-700 mb-2">
                  未找到与 <span className="font-bold">"{searchValue}"</span> 相关的黑名单记录
                </p>
                <p className="text-sm text-green-600 font-medium">
                  🌟 这是一个好消息！您的查询对象不在黑名单中
                </p>
              </div>
              <div className="text-xs text-green-500">
                💡 您可以尝试其他关键词或检查输入是否正确
              </div>
            </div>
          </div>
        )}
        
        {/* 搜索结果 */}
        {searchResults.length > 0 && (
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 mb-8 shadow-2xl border border-white/30">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold">📋</span>
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  搜索结果 ({searchResults.length} 条记录)
                </h3>
              </div>
              <button
                onClick={clearResults}
                className="px-4 py-2 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 rounded-2xl hover:from-gray-300 hover:to-gray-400 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
              >
                🗑️ 清空结果
              </button>
            </div>

            <div className="space-y-6">
              {searchResults.map((record) => (
                <div key={record.id} className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 border-2 border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]">
                  {/* 标题栏 */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                    <div className="flex-1">
                      <h4 className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-1">
                        {record.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>🕒 {new Date(record.created_at).toLocaleString()}</span>
                        <span>•</span>
                        <span>👤 {record.created_by}</span>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-bold rounded-2xl shadow-md">
                      🚫 黑名单
                    </span>
                  </div>
                  
                  {/* 详细信息 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">📱</span>
                        <div>
                          <p className="text-xs text-gray-500">UU号</p>
                          <p className="font-semibold text-gray-800">{record.uu || '未填写'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">💬</span>
                        <div>
                          <p className="text-xs text-gray-500">QQ号</p>
                          <p className="font-semibold text-gray-800">{record.qq || '未填写'}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-start gap-2">
                        <span className="text-lg mt-1">📝</span>
                        <div className="flex-1">
                          <p className="text-xs text-gray-500 mb-1">原因</p>
                          <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-xl">
                            {record.reason}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* 证据图片 */}
                  {record.evidence_images && record.evidence_images.length > 0 && (
                    <div className="mt-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">📸</span>
                        <span className="font-semibold text-gray-700">证据图片 ({record.evidence_images.length}张)</span>
                      </div>
                      <div className="flex gap-3 overflow-x-auto pb-2">
                        {record.evidence_images.map((img, index) => {
                          // 兼容新旧格式：新格式为对象包含url字段，旧格式为字符串URL
                          // 添加默认占位图片，确保即使图片URL无效或不存在时也能显示占位图
                          const imageUrl = typeof img === 'string' ? img : (img.url || img.img || '/file.svg');
                          
                          // 添加图片加载错误处理
                          const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
                            e.currentTarget.src = '/file.svg';
                          };
                          
                          return (
                            <div key={index} className="flex-shrink-0 relative group">
                              <img
                                src={imageUrl}
                                alt={`证据图片 ${index + 1}`}
                                className="w-20 h-20 object-cover rounded-xl border-2 border-gray-200 shadow-md group-hover:scale-110 transition-transform duration-200 cursor-pointer"
                                onError={handleImageError}
                                onClick={() => openImageViewer(imageUrl)}
                              />
                              <div className="absolute inset-0 bg-black/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                                <span className="text-white text-xs font-bold">查看</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 无结果提示 */}
        {searchResults.length === 0 && !isLoading && !error && !searchValue.trim() && (
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 text-center border border-white/30 shadow-2xl">
            <div className="text-8xl mb-6 animate-bounce">🔍</div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-gray-600 to-gray-400 bg-clip-text text-transparent mb-3">
              准备开始智能搜索
            </h3>
            <p className="text-gray-600 leading-relaxed">
              输入UU号、QQ号、标题或关键词
              <br />
              <span className="text-pink-600 font-medium">✨ 智能助手将为您匹配最佳搜索方式</span>
            </p>
          </div>
        )}

        {/* 搜索成功但无结果提示 - 只有在点击搜索按钮后才显示 */}
        {searchResults.length === 0 && !isLoading && !error && searchValue.trim() && hasSearched && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 backdrop-blur-xl rounded-3xl p-8 border-2 border-green-200 shadow-2xl">
            <div className="text-center">
              <div className="text-8xl mb-6 animate-pulse">🎉</div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                太棒了！搜索完成
              </h3>
              <div className="bg-white/70 rounded-2xl p-6 mb-4">
                <p className="text-green-700 mb-2">
                  未找到与 <span className="font-bold">"{searchValue}"</span> 相关的黑名单记录
                </p>
                <p className="text-sm text-green-600 font-medium">
                  🌟 这是一个好消息！您的查询对象不在黑名单中
                </p>
              </div>
              <div className="text-xs text-green-500">
                💡 您可以尝试其他关键词或检查输入是否正确
              </div>
            </div>
          </div>
        )}
      </div>
  )
  }
