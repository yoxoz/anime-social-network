'use client';

import { useState } from 'react';

/**
 * 图片查看器自定义Hook
 * 用于简化图片查看功能的状态管理和交互逻辑
 * 
 * @returns {Object} 包含图片查看相关的状态和方法
 * @returns {boolean} isOpen - 图片查看器是否打开
 * @returns {string} currentImageUrl - 当前查看的图片URL
 * @returns {function} openImageViewer - 打开图片查看器的方法
 * @returns {function} closeImageViewer - 关闭图片查看器的方法
 * 
 * @example
 * ```tsx
 * import { useImageViewer } from '@/hooks/useImageViewer';
 * import { ImageViewerModal } from '@/components/modals';
 * 
 * const MyComponent = () => {
 *   const { isOpen, currentImageUrl, openImageViewer, closeImageViewer } = useImageViewer();
 *   
 *   return (
 *     <>
 *       <img 
 *         src="/image.jpg" 
 *         onClick={() => openImageViewer('/image.jpg')}
 *         className="cursor-pointer"
 *       />
 *       <ImageViewerModal
 *         isOpen={isOpen}
 *         imageUrl={currentImageUrl}
 *         onClose={closeImageViewer}
 *       />
 *     </>
 *   );
 * };
 * ```
 */
export const useImageViewer = () => {
  // 图片查看器状态
  const [isOpen, setIsOpen] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState('');

  /**
   * 打开图片查看器并显示指定图片
   * @param {string | undefined} imageUrl - 要查看的图片URL（可能为undefined）
   */
  const openImageViewer = (imageUrl: string | undefined) => {
    if (imageUrl) {
      setCurrentImageUrl(imageUrl);
      setIsOpen(true);
    }
  };

  /**
   * 关闭图片查看器
   */
  const closeImageViewer = () => {
    setIsOpen(false);
    // 可选：清空图片URL
    setCurrentImageUrl('');
  };

  return {
    isOpen,
    currentImageUrl,
    openImageViewer,
    closeImageViewer,
  };
};