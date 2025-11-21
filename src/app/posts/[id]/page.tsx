'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useImageViewer } from '@/hooks/useImageViewer';
import { Post } from '@/types/post';

/**
 * 帖子详情页面
 * 路径：/posts/[id]
 * 功能：显示单个帖子的详细信息，包括内容、图片、评论等，支持图片大图查看
 */
interface PostDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function PostDetailPage({ params }: PostDetailPageProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const router = useRouter();
  const { openImageViewer } = useImageViewer();

  // 加载帖子详情
  const loadPostDetail = async (postId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/posts/${postId}`);
      
      if (!response.ok) {
        throw new Error('帖子不存在或已被删除');
      }
      
      const postData: Post = await response.json();
      setPost(postData);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  // 删除帖子
  const handleDelete = async () => {
    if (!post) return;
    
    // 创建更友好的确认对话框
    const confirmed = window.confirm(
      `确定要删除帖子"${post.title || '无标题'}"吗？\n\n` +
      `此操作不可撤销，帖子及其所有内容将被永久删除。`
    );
    
    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        // 显示成功消息并跳转
        alert('✅ 帖子删除成功');
        router.push('/posts');
      } else {
        const result = await response.json();
        alert('❌ 删除失败: ' + (result.error || '未知错误'));
      }
    } catch (err) {
      console.error('删除帖子失败:', err);
      alert('❌ 删除失败，请稍后重试');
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

  // 使用useEffect处理异步params
  useEffect(() => {
    const fetchParams = async () => {
      const { id } = await params;
      loadPostDetail(id);
    };
    
    fetchParams();
  }, [params]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-500 mx-auto"></div>
          <p className="text-gray-600 mt-4">加载中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">加载失败</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link 
            href="/posts"
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg transition-all duration-300"
          >
            返回帖子列表
          </Link>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📝</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">帖子不存在</h2>
          <p className="text-gray-600 mb-6">该帖子可能已被删除或不存在</p>
          <Link 
            href="/posts"
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg transition-all duration-300"
          >
            返回帖子列表
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* 返回按钮 */}
        <Link 
          href="/posts"
          className="inline-flex items-center text-gray-600 hover:text-gray-800 mb-6 transition-colors duration-200"
        >
          <span className="mr-2">←</span>
          返回帖子列表
        </Link>

        {/* 帖子详情卡片 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
          {/* 帖子头部 */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">
                    {post.uu?.slice(0, 2) || 'UU'}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-gray-800 text-lg">
                    {post.uu || '匿名用户'}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatTime(post.created_at)}
                  </div>
                </div>
              </div>
              
              {post.class && (
                <span className="bg-pink-100 text-pink-600 px-4 py-2 rounded-full text-sm font-medium">
                  {post.class}
                </span>
              )}
            </div>

            {/* 帖子标题和内容 */}
            <div className="space-y-4">
              {post.title && (
                <h1 className="text-3xl font-bold text-gray-800 leading-tight">
                  {post.title}
                </h1>
              )}
              
              <div className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
                {post.content}
              </div>
            </div>
          </div>

          {/* 图片展示区域 */}
          {post.images && post.images.length > 0 && (
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                图片 ({post.images.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {post.images.map((imageUrl, index) => (
                  <div 
                    key={index}
                    className="relative group cursor-pointer"
                    onClick={() => openImageViewer(imageUrl)}
                  >
                    <img
                      src={imageUrl}
                      alt={`帖子图片 ${index + 1}`}
                      className="w-full h-48 object-cover rounded-xl border-2 border-gray-200 shadow-md group-hover:scale-105 transition-transform duration-200"
                      onError={handleImageError}
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-black/30 to-black/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                      <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg">
                        <span className="text-gray-800 text-sm font-bold">
                          🔍 查看大图
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 帖子统计信息 */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between text-gray-600">
              <div className="flex items-center space-x-6">
                <span className="flex items-center space-x-2">
                  <span className="text-xl">💬</span>
                  <span>{post.comments_count || 0} 条评论</span>
                </span>
                <span className="flex items-center space-x-2">
                  <span className="text-xl">❤️</span>
                  <span>{post.favorites_count || 0} 个喜欢</span>
                </span>
              </div>
              
              {post.value && (
                <span className="text-lg font-semibold text-pink-600">
                  {post.value}
                </span>
              )}
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="p-6">
            <div className="flex justify-end space-x-4">
              <Link 
                href={`/posts/edit/${post.id}`}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg transition-all duration-300"
              >
                编辑帖子
              </Link>
              <button
                onClick={handleDelete}
                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg transition-all duration-300"
              >
                删除帖子
              </button>
            </div>
          </div>
        </div>

        {/* 评论区（预留） */}
        <div className="mt-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            评论 ({post.comments_count || 0})
          </h3>
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">💬</div>
            <p>评论功能正在开发中...</p>
          </div>
        </div>
      </div>
    </div>
  );
}