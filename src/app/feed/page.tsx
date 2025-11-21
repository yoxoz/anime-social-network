'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

// 动态导入组件以优化性能
const HomeLayout = dynamic(() => import('@/components/layout/HomeLayout'), {
  loading: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">加载中...</p>
      </div>
    </div>
  ),
  ssr: false
});

const BottomNavigation = dynamic(() => import('@/components/layout/BottomNavigation'), {
  ssr: false
});

/**
 * 动态流页面 - 用户登录后的主页
 * 展示帖子列表和分类导航
 */
export default function FeedPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState('home');

  // 移除未登录重定向逻辑，允许游客访问
  // React.useEffect(() => {
  //   if (!isLoading && !user) {
  //     router.push('/login');
  //   }
  // }, [user, isLoading, router]);

  // 处理标签页切换
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    // 这里可以添加页面跳转逻辑
    console.log('切换到标签页:', tabId);
  };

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

  // 未登录状态 - 允许游客访问，显示游客模式UI
  // if (!user) {
  //   return null;
  // }

  return (
    <div className="min-h-screen">
      {/* 主要内容区域 */}
      <HomeLayout />
      
      {/* 底部导航栏 */}
      <BottomNavigation 
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
    </div>
  );
}