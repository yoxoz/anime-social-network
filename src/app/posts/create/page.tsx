/**
 * 发布帖子页面
 * 路径：/posts/create
 * 功能：发布新帖子的表单页面，支持文字和多图上传
 */

'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import PostForm from '@/components/posts/PostForm';

export default function CreatePostPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // 路由保护：未登录用户重定向到登录页
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login?redirect=/posts/create');
    }
  }, [user, isLoading, router]);

  // 加载中状态
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  // 未登录状态 - 显示游客提示页面
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 text-center shadow-xl border border-pink-100">
            <div className="mb-6">
              <div className="text-6xl mb-4">🌸</div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent mb-2">
                请先登录
              </h2>
              <p className="text-gray-600 mb-6">
                登录后可以发布精彩的内容，与大家分享你的二次元世界～
              </p>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={() => router.push('/login?redirect=/posts/create')}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 px-6 rounded-full font-medium hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200"
              >
                立即登录
              </button>
              
              <button
                onClick={() => router.push('/')}
                className="w-full bg-white text-gray-600 py-3 px-6 rounded-full font-medium border border-gray-200 hover:bg-gray-50 transition-all duration-200"
              >
                返回首页
              </button>
            </div>
            
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                还没有账号？
                <button
                  onClick={() => router.push('/register')}
                  className="text-pink-500 hover:text-pink-600 font-medium ml-1"
                >
                  立即注册
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100">
      <PostForm />
    </div>
  );
}