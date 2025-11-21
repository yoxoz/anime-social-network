'use client';

import React from 'react';

interface ImageViewerModalProps {
  isOpen: boolean;
  imageUrl: string;
  onClose: () => void;
}

/**
 * 可复用的图片查看器模态框组件
 * 用于在全局任何地方显示图片大图预览
 * 
 * @param {boolean} isOpen - 模态框是否打开
 * @param {string} imageUrl - 要显示的图片URL
 * @param {function} onClose - 关闭模态框的回调函数
 * 
 * @example
 * ```tsx
 * import ImageViewerModal from '@/components/modals/ImageViewerModal';
 * 
 * const [viewerOpen, setViewerOpen] = useState(false);
 * const [currentImage, setCurrentImage] = useState('');
 * 
 * <ImageViewerModal
 *   isOpen={viewerOpen}
 *   imageUrl={currentImage}
 *   onClose={() => setViewerOpen(false)}
 * />
 * ```
 */
const ImageViewerModal: React.FC<ImageViewerModalProps> = ({ isOpen, imageUrl, onClose }) => {
  // 如果模态框未打开，则不渲染任何内容
  if (!isOpen || !imageUrl) {
    return null;
  }

  // 处理背景点击关闭
  const handleBackdropClick = () => {
    onClose();
  };

  // 阻止内容区域的点击事件冒泡到背景
  const handleContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  // 处理ESC键关闭模态框
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // 防止页面滚动
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // 恢复页面滚动
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div 
        className="relative max-w-4xl max-h-[90vh] w-full"
        onClick={handleContentClick}
      >
        {/* 关闭按钮 */}
        <button
          className="absolute -top-12 right-0 text-white text-2xl hover:text-gray-300 transition-colors"
          onClick={onClose}
          aria-label="关闭预览"
        >
          ×
        </button>
        
        {/* 图片预览 */}
        <img
          src={imageUrl}
          alt="大图预览"
          className="max-w-full max-h-[80vh] object-contain rounded-lg mx-auto"
          loading="eager"
        />
      </div>
    </div>
  );
};

export { ImageViewerModal };