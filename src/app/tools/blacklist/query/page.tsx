/**
 * 黑名单查询页面组件
 * 功能：模糊查询黑名单记录，支持多字段搜索
 * 特色：二次元可爱风格，支持UU号、QQ号、标题、原因等多字段模糊查询
 */

'use client';

import { useState, useEffect } from 'react';
import { ThumbnailWithModal } from '@/components/modals/ThumbnailWithModal';

interface BlacklistRecord {
  id: string;
  uu?: string;
  qq?: string;
  title: string;
  reason: string;
  evidence_images: string[];
  created_by: string;
  created_at: string;
  updated_at: string;
}

export default function BlacklistQueryPage() {
    const [records, setRecords] = useState<BlacklistRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
  
  /**
   * 加载黑名单记录数据
   */
  const loadRecords = async (page = 1, search = '') => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        search: search
      });

      const response = await fetch(`/api/blacklist?${params}`);
      const result = await response.json();

      if (result.success) {
        setRecords(result.data);
        setTotalPages(result.pagination.pages);
        setCurrentPage(result.pagination.page);
      }
    } catch (error) {
      console.error('加载黑名单记录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 处理搜索功能
   */
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadRecords(1, searchTerm);
  };

  /**
   * 组件挂载时自动加载数据
   */
  useEffect(() => {
    loadRecords(1, '');
  }, []);


  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🔍 黑名单查询
          </h1>
          <p className="text-gray-600">模糊查询黑名单记录，支持UU号、QQ号、标题、原因等多字段搜索</p>
        </div>

        {/* 搜索栏 */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 backdrop-blur-sm bg-white/80">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索UU号、QQ号、标题或原因..."
              className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-pink-400 to-purple-500 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200"
            >
              🔍 搜索
            </button>
          </form>
        </div>

        {/* 查询结果列表 */}
        <div className="bg-white rounded-xl shadow-sm p-6 backdrop-blur-sm bg-white/80">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
              <p className="text-gray-600 mt-4">加载中...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-gray-600 text-lg">暂无查询结果</p>
              <p className="text-gray-500">请输入搜索条件进行查询</p>
            </div>
          ) : (
            <>
              <div className="grid gap-4">
                {records.map((record) => (
                  <div key={record.id} className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-800 mb-2">
                          {record.title}
                        </h3>
                        <div className="text-sm text-gray-600 space-y-1">
                          {record.uu && <div>UU号: {record.uu}</div>}
                          {record.qq && <div>QQ号: {record.qq}</div>}
                          <div>原因: {record.reason}</div>
                          <div className="text-xs text-gray-500">
                            创建时间: {new Date(record.created_at).toLocaleString('zh-CN')}
                          </div>
                        {record.evidence_images && (
                          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {record.evidence_images.map((image: string | { url?: string; img?: string }, index) => {
                              // 兼容新旧格式：新格式为对象包含url字段，旧格式为字符串URL
                              const imageUrl = typeof image === 'string' ? image : image.url || image.img;
                               
                              // 如果imageUrl是undefined，使用一个默认的占位图片
                              const safeImageUrl = imageUrl || '/default-avatar.svg';
                               
                              return (
                                <div key={index} className="relative group">
                                  <ThumbnailWithModal
                                    imageUrl={safeImageUrl}
                                    alt={`证据图片 ${index + 1}`}
                                    className="max-w-full max-h-32 object-contain rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                                  />
                                </div>
                              );
                            })}
                          </div>
                        )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 分页控件 */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-6 gap-2">
                  <button
                    onClick={() => loadRecords(currentPage - 1, searchTerm)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一页
                  </button>
                  <span className="px-4 py-2 text-gray-600">
                    第 {currentPage} 页 / 共 {totalPages} 页
                  </span>
                  <button
                    onClick={() => loadRecords(currentPage + 1, searchTerm)}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一页
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
  }
