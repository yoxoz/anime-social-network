'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useImageViewer } from '@/hooks/useImageViewer';
import { Post, PostListResponse } from '@/types/post';

/**
 * 帖子列表页面
 * 功能：显示所有帖子的列表，支持分页加载和图片展示
 */
export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const { openImageViewer } = useImageViewer();

  // 加载帖子列表
  const loadPosts = async (pageNum: number = 1, append: boolean = false) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/posts?page=${pageNum}&pageSize=10`);
      const data: PostListResponse = await response.json();
      
      if (append) {
        setPosts(prev => [...prev, ...data.posts]);
      } else {
        setPosts(data.posts);
      }
      
      setPage(data.page);
      setHasMore(data.hasMore);
      setTotal(data.total);
    } catch (error) {
      console.error('加载帖子失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    loadPosts(1, false);
  }, []);

  // 加载更多
  const loadMore = () => {
    if (hasMore && !loading) {
      loadPosts(page + 1, true);
    }
  };

  // 处理图片加载错误
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src = '/default-avatar.svg';
  };

  // 格式化时间
  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    if (diff < 2592000000) return `${Math.floor(diff / 86400000)}天前`;
    
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 py-4 sm:py-8 px-4 safe-area-top safe-area-bottom">
      <div className="max-w-4xl mx-auto">
        {/* 页面标题和创建按钮 */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              帖子列表
            </h1>
            <span className="text-sm text-gray-600 font-normal bg-white/50 px-3 py-1 rounded-full">
              {total} 条帖子
            </span>
          </div>
          <Link 
            href="/posts/create"
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 sm:px-6 py-2 rounded-full font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105 touch-target w-full sm:w-auto text-center"
          >
            ✏️ 发布新帖
          </Link>
        </div>

        {/* 帖子列表 */}
        <div className="space-y-4 sm:space-y-6">
          {posts.map((post) => (
            <div 
              key={post.id}
              className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-4 sm:p-6 hover:shadow-xl transition-all duration-300"
            >
              {/* 帖子头部信息 */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xs sm:text-sm">
                      {post.uu?.slice(0, 2) || 'UU'}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800 text-sm sm:text-base">
                      {post.uu || '匿名用户'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatTime(post.created_at)}
                    </div>
                  </div>
                </div>
                
                {post.class && (
                  <span className="bg-pink-100 text-pink-600 px-2 py-1 rounded-full text-xs font-medium self-start sm:self-auto">
                    {post.class}
                  </span>
                )}
              </div>

              {/* 帖子内容 */}
              <div className="mb-4">
                {post.title && (
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">
                    {post.title}
                  </h3>
                )}
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                  {post.content}
                </p>
              </div>

              {/* 图片展示 */}
              {post.images && post.images.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {post.images.map((imageUrl, index) => (
                      <div 
                        key={index}
                        className="relative group cursor-pointer touch-target"
                        onClick={() => openImageViewer(imageUrl)}
                      >
                        <img
                          src={imageUrl}
                          alt={`帖子图片 ${index + 1}`}
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl border-2 border-gray-200 shadow-md group-hover:scale-110 transition-transform duration-200"
                          onError={handleImageError}
                        />
                        <div className="absolute inset-0 bg-gradient-to-br from-black/30 to-black/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                          <div className="bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 shadow-lg">
                            <span className="text-gray-800 text-xs font-bold">
                              🔍 查看
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 帖子底部操作 */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">💬 {post.comments_count || 0}</span>
                  <span className="flex items-center gap-1">❤️ {post.favorites_count || 0}</span>
                </div>
                
                <div className="flex space-x-3">
                  <Link 
                    href={`/posts/${post.id}`}
                    className="text-pink-600 hover:text-pink-700 font-medium text-sm touch-target px-3 py-2 rounded-lg hover:bg-pink-50 transition-colors"
                  >
                    查看详情
                  </Link>
                  <Link 
                    href={`/posts/edit/${post.id}`}
                    className="text-blue-600 hover:text-blue-700 font-medium text-sm touch-target px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    编辑
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 加载更多 */}
        {hasMore && (
          <div className="text-center mt-8">
            <button
              onClick={loadMore}
              disabled={loading}
              className="bg-gradient-to-r from-pink-400 to-purple-500 text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '加载中...' : '加载更多'}
            </button>
          </div>
        )}

        {/* 空状态 */}
        {!loading && posts.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              还没有帖子
            </h3>
            <p className="text-gray-500 mb-6">
              快来发布第一条帖子吧！
            </p>
            <Link 
              href="/posts/create"
              className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg transition-all duration-300"
            >
              发布新帖
            </Link>
          </div>
        )}

        {/* 加载状态 */}
        {loading && posts.length === 0 && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
            <p className="text-gray-500 mt-4">加载中...</p>
          </div>
        )}
      </div>
    </div>
  );
}