'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Post } from '@/types/post';

/**
 * 编辑帖子页面
 * 路径：/posts/edit/[id]
 * 功能：编辑已发布帖子的表单页面，支持修改文字和图片
 */
interface EditPostPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditPostPage({ params }: EditPostPageProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>('');
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // 表单数据
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    images: [] as string[]
  });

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
      
      // 填充表单数据
      setFormData({
        title: postData.title || '',
        content: postData.content || '',
        images: postData.images || []
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  // 更新帖子
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      alert('请填写标题和内容');
      return;
    }

    if (!post) return;

    setSaving(true);
    try {
      const updateData = {
        title: formData.title,
        content: formData.content,
        images: formData.images
      };

      const response = await fetch(`/api/posts/${post.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      });

      if (response.ok) {
        alert('帖子更新成功');
        router.push(`/posts/${post.id}`);
      } else {
        const result = await response.json();
        throw new Error(result.error || '更新失败');
      }
    } catch (err) {
      alert('更新失败，请重试');
      console.error('更新帖子失败:', err);
    } finally {
      setSaving(false);
    }
  };

  // 处理图片移除
  const handleRemoveImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // 使用useEffect处理异步params
  useEffect(() => {
    const fetchParams = async () => {
      const { id } = await params;
      loadPostDetail(id);
    };
    
    fetchParams();
  }, [params]);

  // 路由保护：未登录用户重定向到登录页
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login?redirect=/posts');
    }
  }, [user, isLoading, router]);

  if (isLoading || loading) {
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
          href={`/posts/${post.id}`}
          className="inline-flex items-center text-gray-600 hover:text-gray-800 mb-6 transition-colors duration-200"
        >
          <span className="mr-2">←</span>
          返回帖子详情
        </Link>

        {/* 编辑表单 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">编辑帖子</h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 标题 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标题 *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="请输入帖子标题"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>

            {/* 内容 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                内容 *
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="请输入帖子内容"
                rows={8}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
              />
            </div>

            {/* 图片预览 */}
            {formData.images.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  当前图片 ({formData.images.length} 张)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {formData.images.map((imageUrl, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={imageUrl}
                        alt={`帖子图片 ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"
                      >
                        ×
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate">
                        图片 {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  注意：移除图片后无法恢复，请谨慎操作
                </p>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-100">
              <Link 
                href={`/posts/${post.id}`}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
              >
                取消
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg hover:shadow-lg disabled:opacity-50 transition-all duration-200"
              >
                {saving ? '保存中...' : '保存修改'}
              </button>
            </div>
          </form>
        </div>

        {/* 帖子信息 */}
        <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>创建时间: {new Date(post.created_at).toLocaleString('zh-CN')}</span>
            <span>评论数: {post.comments_count || 0}</span>
            <span>喜欢数: {post.favorites_count || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
}