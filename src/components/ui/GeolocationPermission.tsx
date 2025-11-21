'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { getGeolocationPermission, isGeolocationSupported } from '@/utils/geolocation';

interface GeolocationPermissionProps {
  onPermissionGranted?: () => void;
  onPermissionDenied?: () => void;
  onClose?: () => void;
  show?: boolean;
}

/**
 * 位置权限请求组件
 * 二次元可爱风格的位置权限请求弹窗
 */
export const GeolocationPermission: React.FC<GeolocationPermissionProps> = ({
  onPermissionGranted,
  onPermissionDenied,
  onClose,
  show = true
}) => {
  const [permissionState, setPermissionState] = useState<PermissionState>('prompt');
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(show);

  // 检查权限状态
  useEffect(() => {
    const checkPermission = async () => {
      const state = await getGeolocationPermission();
      setPermissionState(state);
      
      // 如果已经授权或拒绝，自动关闭弹窗
      if (state === 'granted' || state === 'denied') {
        setTimeout(() => {
          setShowModal(false);
          onClose?.();
        }, 2000);
      }
    };

    checkPermission();
  }, [onClose]);

  // 请求位置权限
  const requestPermission = async () => {
    setIsLoading(true);
    
    try {
      // 模拟位置请求（实际权限请求在用户点击时由浏览器处理）
      const newState = await getGeolocationPermission();
      setPermissionState(newState);
      
      if (newState === 'granted') {
        onPermissionGranted?.();
      } else {
        onPermissionDenied?.();
      }
      
      // 延迟关闭弹窗
      setTimeout(() => {
        setShowModal(false);
        onClose?.();
      }, 1500);
    } catch (error) {
      console.error('请求位置权限失败:', error);
      onPermissionDenied?.();
    } finally {
      setIsLoading(false);
    }
  };

  // 处理拒绝
  const handleDeny = () => {
    setPermissionState('denied');
    onPermissionDenied?.();
    setShowModal(false);
    onClose?.();
  };

  // 处理关闭
  const handleClose = () => {
    setShowModal(false);
    onClose?.();
  };

  // 如果不支持地理位置功能
  if (!isGeolocationSupported()) {
    return (
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative bg-gradient-to-br from-pink-100 to-purple-100 rounded-3xl p-8 max-w-md mx-4 shadow-2xl border-2 border-pink-200"
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: -20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              {/* 关闭按钮 */}
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 text-pink-400 hover:text-pink-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* 图标 */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full mb-4">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>

              {/* 内容 */}
              <div className="text-center">
                <h3 className="text-2xl font-bold text-pink-600 mb-2">不支持地理位置</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  您的浏览器不支持地理位置功能，请使用现代浏览器如 Chrome、Firefox 或 Safari。
                </p>
                
                <button
                  onClick={handleClose}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-3 rounded-full font-semibold hover:from-pink-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  知道了
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {showModal && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative bg-gradient-to-br from-pink-100 to-purple-100 rounded-3xl p-8 max-w-md mx-4 shadow-2xl border-2 border-pink-200"
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* 关闭按钮 */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-pink-400 hover:text-pink-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* 图标 */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full mb-4">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              
              {/* 樱花飘落动画 */}
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute text-pink-300 text-2xl"
                    initial={{ 
                      x: Math.random() * 100 - 50, 
                      y: -20, 
                      opacity: 0,
                      rotate: Math.random() * 360 
                    }}
                    animate={{ 
                      y: 400, 
                      opacity: [0, 1, 0],
                      rotate: Math.random() * 360 + 360,
                      x: Math.random() * 100 - 50 + i * 20
                    }}
                    transition={{ 
                      duration: 3 + Math.random() * 2, 
                      repeat: Infinity,
                      delay: i * 0.5,
                      ease: 'linear'
                    }}
                    style={{ left: `${20 + i * 15}%` }}
                  >
                    ❀
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 内容 */}
            <div className="text-center">
              <h3 className="text-2xl font-bold text-pink-600 mb-2">位置权限请求</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                为了提供更好的个性化服务，我们需要获取您的位置信息。
                这有助于显示附近的动态、天气信息等个性化内容。
              </p>

              {/* GDPR合规说明 */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <h3 className="font-medium text-blue-800 mb-1 text-sm">数据使用说明</h3>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• 仅收集城市级别的近似位置信息</li>
                  <li>• 数据用于个性化内容推荐</li>
                  <li>• 您可以随时在设置中撤回同意</li>
                  <li>• 符合GDPR和个人信息保护法要求</li>
                </ul>
              </div>

              {/* 权限状态指示器 */}
              <div className="flex items-center justify-center mb-6">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  permissionState === 'granted' ? 'bg-green-500' :
                  permissionState === 'denied' ? 'bg-red-500' : 'bg-yellow-500'
                }`}></div>
                <span className="text-sm text-gray-500">
                  {permissionState === 'granted' ? '已授权' :
                   permissionState === 'denied' ? '已拒绝' : '等待授权'}
                </span>
              </div>

              {/* 按钮组 */}
              <div className="flex gap-4 justify-center">
                <motion.button
                  onClick={handleDeny}
                  className="bg-gray-200 text-gray-700 px-6 py-3 rounded-full font-semibold hover:bg-gray-300 transition-all duration-300 shadow-lg"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={isLoading}
                >
                  拒绝
                </motion.button>
                
                <motion.button
                  onClick={requestPermission}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-3 rounded-full font-semibold hover:from-pink-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={isLoading || permissionState === 'granted'}
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <motion.div
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      请求中...
                    </div>
                  ) : permissionState === 'granted' ? '已授权' : '允许'}
                </motion.button>
              </div>

              {/* 底部链接 */}
              <div className="text-center mt-4">
                <Link 
                  href="/privacy" 
                  className="text-xs text-pink-600 hover:text-pink-700 transition-colors inline-block"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    window.open('/privacy', '_blank');
                  }}
                >
                  查看完整隐私政策
                </Link>
                <p className="text-xs text-gray-400 mt-2">
                  您可以在浏览器设置中随时修改位置权限
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};