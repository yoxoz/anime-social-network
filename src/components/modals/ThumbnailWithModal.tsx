'use client';

import React, { useState } from 'react';

interface ThumbnailWithModalProps {
  imageUrl: string;
  alt?: string;
  className?: string;
  thumbnailClassName?: string;
}

/**
 * 缩略图组件，点击可打开大图预览模态框
 * 封装了缩略图显示和大图预览的完整功能
 * 
 * @param {string} imageUrl - 图片URL
 * @param {string} alt - 图片描述文本
 * @param {string} className - 外层容器样式类
 * @param {string} thumbnailClassName - 缩略图样式类
 * 
 * @example
 * ```tsx
 * <ThumbnailWithModal 
 *   imageUrl="/images/example.jpg"
 *   alt="示例图片"
 *   className="w-32 h-32"
 *   thumbnailClassName="rounded-lg"
 * />
 * ```
 */
const ThumbnailWithModal: React.FC<ThumbnailWithModalProps> = ({ 
  imageUrl, 
  alt = "图片预览",
  className = "",
  thumbnailClassName = ""
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleThumbnailClick = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  return (
    <div className={className}>
      {/* 缩略图 */}
      <img 
        src={imageUrl} 
        alt={alt}
        onClick={handleThumbnailClick} 
        className={`max-w-full max-h-32 object-contain cursor-pointer transition-transform hover:scale-105 ${thumbnailClassName}`}
        loading="lazy"
      />
      
      {/* 大图预览模态框 */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="relative max-w-4xl max-h-full">
            {/* 关闭按钮 */}
            <button 
              onClick={handleModalClose}
              className="absolute -top-12 right-0 text-white text-2xl hover:text-pink-300 transition-colors"
            >
              ✕
            </button>
            
            {/* 图片容器 */}
            <div className="max-h-[90vh] max-w-full overflow-auto">
              <img 
                src={imageUrl} 
                alt={alt}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { ThumbnailWithModal };