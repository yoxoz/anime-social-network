'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import GuestLoginModal from '@/components/modals/GuestLoginModal';
import HomeLayout from '@/components/layout/HomeLayout';
import ProfileLayout from '@/components/layout/ProfileLayout';
import ToolsLayout from '@/components/layout/ToolsLayout';
import BottomNavigation from '@/components/layout/BottomNavigation';
/**
 * 首页组件 - 直接展示底部导航栏的首页内容
 * 功能：
 * 1. 直接显示HomeLayout组件作为首页内容
 * 2. 处理底部导航栏点击事件
 * 3. 当用户点击"我的"导航时，检查登录状态，未登录则提示登录
 * 4. 使用确认对话框引导用户登录
 */
export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  /**
   * 处理导航切换
   * @param tab - 要切换的标签页名称
   */
  const handleTabChange = (tab: string) => {
    if (tab === 'profile') {
      // 当点击"我的"导航时，检查用户登录状态
      if (!user) {
        // 未登录用户，显示确认对话框
        setShowGuestModal(true);
        return; // 不切换标签页
      }
    }
    
    // 登录用户或非profile标签，正常切换
    setActiveTab(tab);
  };

  /**
   * 处理登录确认 - 用户点击"是"按钮
   */
  const handleLoginConfirm = () => {
    setShowGuestModal(false);
    // 跳转到登录页面
    router.push('/login');
  };

  /**
   * 处理取消登录 - 用户点击"否"按钮
   */
  const handleLoginCancel = () => {
    setShowGuestModal(false);
    // 保持当前标签页不变
  };

  // 加载状态显示
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>加载中...</p>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* 主要内容区域 - 直接显示HomeLayout作为首页内容 */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <HomeLayout />
            </motion.div>
          )}
          
          {/* 个人中心页面 - 仅对登录用户显示 */}
          {activeTab === 'profile' && user && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ProfileLayout />
            </motion.div>
          )}
          
          {/* 工具中心页面 - 仅对登录用户显示 */}
          {activeTab === 'tools' && user && (
            <motion.div
              key="tools"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ToolsLayout />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 底部导航栏 */}
      <BottomNavigation 
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      {/* 游客登录确认模态框 */}
      <GuestLoginModal
        isOpen={showGuestModal}
        onConfirm={handleLoginConfirm}
        onCancel={handleLoginCancel}
      />

      <style jsx>{`
        .home-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
        }

        .sakura-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }

        .sakura {
          position: absolute;
          user-select: none;
          pointer-events: none;
        }

        .main-content {
          position: relative;
          z-index: 1;
          min-height: calc(100vh - 80px);
          padding-bottom: 80px;
        }

        .profile-placeholder,
        .tools-placeholder {
          padding: 2rem;
          text-align: center;
          color: #666;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          gap: 1rem;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #ff69b4;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .main-content {
            padding-bottom: 70px;
          }
        }
      `}</style>
    </div>
  );
}
