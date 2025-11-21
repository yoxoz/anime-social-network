/**
 * 游客登录提示弹窗组件
 * 当游客用户尝试进行敏感操作时弹出，引导用户登录或注册
 */

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { cn } from '@/utils';

interface GuestLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionText?: string; // 触发弹窗的操作描述
}

export default function GuestLoginModal({ isOpen, onClose, actionText = '进行此操作' }: GuestLoginModalProps) {
  const [showParticles, setShowParticles] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowParticles(true);
      // 3秒后自动隐藏粒子效果
      const timer = setTimeout(() => setShowParticles(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleBackdropClick}
        >
          {/* 背景遮罩 */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          
          {/* 粒子效果 */}
          {showParticles && (
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-pink-400 text-xl"
                  initial={{ 
                    x: Math.random() * window.innerWidth,
                    y: window.innerHeight + 50,
                    opacity: 0
                  }}
                  animate={{ 
                    y: -50,
                    opacity: [0, 1, 0]
                  }}
                  transition={{ 
                    duration: Math.random() * 3 + 2,
                    delay: Math.random() * 2,
                    ease: "easeOut"
                  }}
                >
                  {['🌸', '✨', '💕', '🎀', '🌟', '💖'][i % 6]}
                </motion.div>
              ))}
            </div>
          )}

          {/* 弹窗主体 */}
          <motion.div
            className="glass-morphism rounded-3xl p-8 max-w-md w-full mx-4 relative overflow-hidden"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", damping: 20 }}
          >
            {/* 装饰性元素 */}
            <div className="absolute top-4 right-4 text-2xl animate-pulse">🌸</div>
            <div className="absolute bottom-4 left-4 text-xl animate-bounce">✨</div>
            
            {/* 关闭按钮 */}
            <button
              onClick={onClose}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 transition-colors flex items-center justify-center text-gray-600 hover:text-gray-800"
            >
              ✕
            </button>

            {/* 图标 */}
            <div className="text-center mb-6">
              <motion.div
                className="text-6xl mb-4 inline-block"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                🔐
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-800 anime-font mb-2">
                需要先登录哦～
              </h3>
              <p className="text-gray-600 anime-font">
                游客无法{actionText}，登录后即可享受完整功能！
              </p>
            </div>

            {/* 功能介绍 */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-3">
                <span className="text-pink-400 text-lg">🌸</span>
                <span className="text-sm text-gray-700">点赞和收藏喜欢的作品</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-pink-400 text-lg">✨</span>
                <span className="text-sm text-gray-700">发布自己的创作和想法</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-pink-400 text-lg">💕</span>
                <span className="text-sm text-gray-700">关注喜欢的创作者</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-pink-400 text-lg">🎀</span>
                <span className="text-sm text-gray-700">参与社区互动和讨论</span>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="space-y-3">
              <Link
                href="/login"
                onClick={onClose}
                className={cn(
                  "w-full flex items-center justify-center space-x-2 px-6 py-3",
                  "bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-full",
                  "hover:from-pink-500 hover:to-rose-600 transition-all duration-200",
                  "transform hover:scale-105 font-medium anime-font"
                )}
              >
                <span>🔑</span>
                <span>立即登录</span>
              </Link>
              
              <Link
                href="/register"
                onClick={onClose}
                className={cn(
                  "w-full flex items-center justify-center space-x-2 px-6 py-3",
                  "glass-morphism text-gray-700 rounded-full border border-white/30",
                  "hover:bg-white/20 transition-all duration-200",
                  "transform hover:scale-105 font-medium anime-font"
                )}
              >
                <span>🎀</span>
                <span>注册新账号</span>
              </Link>
            </div>

            {/* 继续浏览按钮 */}
            <button
              onClick={onClose}
              className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 transition-colors anime-font"
            >
              继续浏览 →
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}