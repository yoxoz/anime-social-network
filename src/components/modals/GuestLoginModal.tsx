'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface GuestLoginModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * 游客登录确认模态框组件
 * 功能：当未登录用户点击"我的"导航时，显示确认对话框询问是否登录
 * @param isOpen - 控制模态框显示状态
 * @param onConfirm - 确认登录的回调函数
 * @param onCancel - 取消登录的回调函数
 */
export default function GuestLoginModal({ 
  isOpen, 
  onConfirm, 
  onCancel 
}: GuestLoginModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 遮罩层 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onCancel}
          />
          
          {/* 模态框内容 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -50 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50"
          >
            <div className="glass-morphism rounded-2xl p-8 max-w-sm mx-auto shadow-2xl">
              {/* 图标 */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl text-white">🔐</span>
                </div>
                <h3 className="text-xl font-bold text-gray-800 anime-font">
                  登录提示
                </h3>
              </div>
              
              {/* 内容 */}
              <div className="text-center mb-6">
                <p className="text-gray-600 leading-relaxed anime-font">
                  您还没有登录哦～
                  <br />
                  登录后可以查看个人中心和更多功能
                </p>
              </div>
              
              {/* 按钮组 */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onCancel}
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-full font-medium anime-font hover:bg-gray-200 transition-colors duration-200"
                >
                  稍后再说
                </button>
                <button
                  onClick={onConfirm}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-full font-medium anime-font hover:from-pink-500 hover:to-rose-600 transition-all duration-200 transform hover:scale-105"
                >
                  立即登录
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}