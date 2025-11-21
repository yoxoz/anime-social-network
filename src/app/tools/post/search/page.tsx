'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { AuthService } from '@/lib/auth';
import { ImageViewerModal } from '@/components/modals/ImageViewerModal';
import { useImageViewer } from '@/hooks/useImageViewer';

/**
 * 作品记录接口定义
 */
interface PostRecord {
  id: number;
  user_id: number;
  uu: string;
  title: string;
  content: string;
  images: any[];
  class: string;
  value: string;
  created_at: string;
  updated_at: string;
}

/**
 * 分页信息接口定义
 */
interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * 作品查询页面组件
 * 提供搜索功能，按UU号、标题、内容等条件搜索作品
 */
export default function PostSearchPage() {
  const router = useRouter();
  const { user } = useAuth(); // 获取用户认证信息
  
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchId, setSearchId] = useState('');
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  // 使用图片查看器hook管理状态
  const { isOpen: imageViewerOpen, currentImageUrl, openImageViewer, closeImageViewer } = useImageViewer();

  /**
   * 加载作品数据
   * @param page 页码
   * @param search 搜索关键词
   * @param id 作品ID（精确查找）
   */
  const loadPosts = async (page: number = 1, search: string = '', id: string = '') => {
    if (!user) {
      alert('请先登录');
      router.push('/auth/login');
      return;
    }

    setLoading(true);
    try {
      const token = AuthService.getAccessToken();
      if (!token) {
        alert('请重新登录');
        router.push('/auth/login');
        return;
      }

      // 构建查询参数
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
        ...(search && { search }),
        ...(id && { id })
      });

      const response = await fetch(`/api/posts?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setPosts(result.data.posts || []);
        setPagination(result.data.pagination);
      } else {
        throw new Error(result.message || '加载失败');
      }
    } catch (error) {
      console.error('[post-search] 加载作品失败:', error);
      alert('加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 组件挂载时加载数据
   */
  useEffect(() => {
    if (user) {
      loadPosts();
    }
  }, [user]);

  /**
   * 处理关键词搜索
   */
  const handleSearch = () => {
    setSearchId(''); // 清空ID搜索
    loadPosts(1, searchTerm.trim(), '');
  };

  /**
   * 处理ID精确搜索
   */
  const handleIdSearch = () => {
    if (!searchId.trim()) {
      alert('请输入作品ID');
      return;
    }
    setSearchTerm(''); // 清空关键词搜索
    loadPosts(1, '', searchId.trim());
  };

  /**
   * 处理回车键搜索（关键词搜索）
   * @param e 键盘事件
   */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  /**
   * 处理回车键搜索（ID搜索）
   * @param e 键盘事件
   */
  const handleIdKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleIdSearch();
    }
  };

  /**
   * 处理分页
   * @param page 页码
   */
  const handlePageChange = (page: number) => {
    loadPosts(page, searchTerm.trim());
  };

  /**
   * 查看作品详情
   * @param postId 作品ID
   */
  const handleViewDetail = (postId: number) => {
    router.push(`/tools/post/view/${postId}`);
  };

  /**
   * 清空关键词搜索
   */
  const handleClearSearch = () => {
    setSearchTerm('');
    loadPosts(1, '', '');
  };

  /**
   * 清空ID搜索
   */
  const handleClearIdSearch = () => {
    setSearchId('');
    loadPosts(1, '', '');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🔍 作品查询
          </h1>
          <p className="text-gray-600">按UU号、标题、内容等条件搜索作品</p>
        </div>

        {/* 搜索栏 */}
        <div className="bg-white rounded-xl shadow-sm p-6 backdrop-blur-sm bg-white/80 mb-6">
          {/* 关键词搜索 */}
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入UU号、标题、内容、分类或价值进行搜索..."
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSearch}
                disabled={loading}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50"
              >
                {loading ? '搜索中...' : '关键词搜索'}
              </button>
              {searchTerm && (
                <button
                  onClick={handleClearSearch}
                  className="bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
                >
                  清空
                </button>
              )}
            </div>
          </div>
          
          {/* ID精确搜索 */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="number"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                onKeyPress={handleIdKeyPress}
                placeholder="输入作品ID进行精确查找..."
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleIdSearch}
                disabled={loading}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50"
              >
                {loading ? '搜索中...' : 'ID精确搜索'}
              </button>
              {searchId && (
                <button
                  onClick={handleClearIdSearch}
                  className="bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
                >
                  清空
                </button>
              )}
            </div>
          </div>
          
          {/* 搜索提示 */}
          <div className="mt-4 text-sm text-gray-500">
            <p>💡 搜索提示：</p>
            <p>• 关键词搜索：可以搜索UU号、作品标题、内容描述、分类或价值信息</p>
            <p>• ID精确搜索：输入作品ID可以精确查找特定作品</p>
          </div>
        </div>

        {/* 搜索结果 */}
        <div className="bg-white rounded-xl shadow-sm p-6 backdrop-blur-sm bg-white/80">
          {/* 统计信息 */}
          <div className="flex justify-between items-center mb-6">
            <div className="text-gray-600">
              共找到 <span className="font-semibold text-pink-600">{pagination.total}</span> 个作品
              {searchTerm && (
                <span>，搜索关键词：<span className="font-semibold">{searchTerm}</span></span>
              )}
            </div>
          </div>

          {/* 加载状态 */}
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto mb-2"></div>
              <p className="text-gray-600">加载中...</p>
            </div>
          )}

          {/* 作品列表 */}
          {!loading && posts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                {searchTerm ? '未找到匹配的作品' : '暂无作品'}
              </h3>
              <p className="text-gray-500">
                {searchTerm ? '请尝试其他搜索关键词' : '点击右上角按钮添加第一个作品'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* 图片预览 */}
                    {post.images && post.images.length > 0 && (
                      <div className="md:w-1/4">
                        <div className="grid grid-cols-2 gap-2">
                          {post.images.slice(0, 4).map((imageInfo, index) => (
                            <img
                              key={index}
                              src={imageInfo.url || imageInfo.localPreview}
                              alt="作品图片"
                              className="w-full h-20 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => openImageViewer(imageInfo.url || imageInfo.localPreview)}
                            />
                          ))}
                        </div>
                        {post.images.length > 4 && (
                          <div className="text-xs text-gray-500 mt-1 text-center">
                            还有 {post.images.length - 4} 张图片
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* 作品信息 */}
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold text-gray-800">{post.title}</h3>
                        <button
                          onClick={() => handleViewDetail(post.id)}
                          className="bg-gradient-to-r from-green-500 to-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:shadow-lg transition-all duration-200"
                        >
                          👁️ 查看详情
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600 mb-2">
                        <div><span className="font-medium">UU号：</span>{post.uu}</div>
                        <div><span className="font-medium">分类：</span>{post.class || '未分类'}</div>
                        <div><span className="font-medium">价值：</span>{post.value || '未设置'}</div>
                      </div>
                      
                      <p className="text-gray-700 text-sm line-clamp-2">{post.content}</p>
                      
                      <div className="flex justify-between items-center mt-3 text-xs text-gray-500">
                        <span>创建时间：{new Date(post.created_at).toLocaleString('zh-CN')}</span>
                        <span>更新时间：{new Date(post.updated_at).toLocaleString('zh-CN')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 分页控件 */}
          {!loading && pagination.totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  上一页
                </button>
                
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, pagination.page - 2) + i;
                  if (pageNum > pagination.totalPages) return null;
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-4 py-2 rounded ${
                        pageNum === pagination.page
                          ? 'bg-pink-500 text-white'
                          : 'border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-4 py-2 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  下一页
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* 图片查看器模态框 */}
      <ImageViewerModal
        isOpen={imageViewerOpen}
        imageUrl={currentImageUrl}
        onClose={closeImageViewer}
      />
    </div>
  );
}