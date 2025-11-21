/**
 * 帖子卡片组件
 * 功能：展示单个帖子的完整信息
 * 特色：二次元可爱风格，支持点赞收藏
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import GuestLoginModal from '@/components/auth/GuestLoginModal';

interface Author {
  id: number;
  username: string;
  avatar: string;
}

interface Post {
  id: number;
  title: string;
  content: string;
  images: string[];
  author: Author;
  category: string;
  likes: number;
  isLiked: boolean;
  isFavorited: boolean;
  createdAt: string;
  tags: string[];
}

interface PostCardProps {
  post: Post;
  onLike: (postId: number) => void;
  onFavorite: (postId: number) => void;
}

export default function PostCard({ post, onLike, onFavorite }: PostCardProps) {
  const { user } = useAuth();
  const [imageIndex, setImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [guestModalAction, setGuestModalAction] = useState('进行此操作');

  const handleLike = () => {
    if (!user) {
      setGuestModalAction('点赞');
      setShowGuestModal(true);
      return;
    }
    onLike(post.id);
  };

  const handleFavorite = () => {
    if (!user) {
      setGuestModalAction('收藏');
      setShowGuestModal(true);
      return;
    }
    onFavorite(post.id);
  };

  const openImageModal = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setShowImageModal(true);
  };

  const nextImage = () => {
    setImageIndex((prev) => (prev + 1) % post.images.length);
  };

  const prevImage = () => {
    setImageIndex((prev) => (prev - 1 + post.images.length) % post.images.length);
  };

  return (
    <>
      <motion.article
        className="post-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        whileHover={{ y: -5 }}
      >
        {/* 帖子头部 */}
        <header className="post-header">
          <div className="author-info">
            <div className="author-avatar">
              <Image
                src={post.author.avatar}
                alt={post.author.username}
                width={48}
                height={48}
                className="avatar-image"
              />
              <div className="avatar-glow"></div>
            </div>
            <div className="author-details">
              <h3 className="author-name">{post.author.username}</h3>
              <p className="post-time">{post.createdAt}</p>
            </div>
          </div>
          
          <div className="post-meta">
            <span className="category-tag">
              <span className="tag-icon">🏷️</span>
              {getCategoryName(post.category)}
            </span>
          </div>
        </header>

        {/* 帖子标题 */}
        <h2 className="post-title">{post.title}</h2>

        {/* 帖子内容 */}
        <div className="post-content">
          <p className="content-text">{post.content}</p>
          
          {/* 标签 */}
          {post.tags.length > 0 && (
            <div className="post-tags">
              {post.tags.map((tag, index) => (
                <span key={index} className="tag-item">
                  <span className="tag-prefix">#</span>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 图片展示 */}
        {post.images.length > 0 && (
          <div className="post-images">
            {post.images.length === 1 ? (
              <div className="single-image" onClick={() => openImageModal(post.images[0])}>
                <Image
                  src={post.images[0]}
                  alt="Post image"
                  width={400}
                  height={300}
                  className="post-image"
                  objectFit="cover"
                />
                <div className="image-overlay">
                  <span className="zoom-icon">🔍</span>
                </div>
              </div>
            ) : (
              <div className="image-carousel">
                <div className="carousel-container">
                  <button 
                    className="carousel-btn prev" 
                    onClick={prevImage}
                    disabled={post.images.length <= 1}
                  >
                    <span className="btn-icon">‹</span>
                  </button>
                  
                  <div className="carousel-image" onClick={() => openImageModal(post.images[imageIndex])}>
                    <Image
                      src={post.images[imageIndex]}
                      alt={`Post image ${imageIndex + 1}`}
                      width={400}
                      height={300}
                      className="post-image"
                      objectFit="cover"
                    />
                    <div className="image-overlay">
                      <span className="zoom-icon">🔍</span>
                    </div>
                  </div>
                  
                  <button 
                    className="carousel-btn next" 
                    onClick={nextImage}
                    disabled={post.images.length <= 1}
                  >
                    <span className="btn-icon">›</span>
                  </button>
                </div>
                
                {/* 图片指示器 */}
                {post.images.length > 1 && (
                  <div className="image-indicators">
                    {post.images.map((_, index) => (
                      <button
                        key={index}
                        className={`indicator ${index === imageIndex ? 'active' : ''}`}
                        onClick={() => setImageIndex(index)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 互动操作 */}
        <footer className="post-actions">
          <motion.button
            className={`action-btn like-btn ${post.isLiked ? 'liked' : ''}`}
            onClick={handleLike}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="action-icon">
              {post.isLiked ? '💖' : '🤍'}
            </span>
            <span className="action-count">{post.likes}</span>
            {post.isLiked && (
              <motion.div
                className="like-particles"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <span className="particle">✨</span>
                <span className="particle">💕</span>
                <span className="particle">🌸</span>
              </motion.div>
            )}
          </motion.button>

          <motion.button
            className={`action-btn favorite-btn ${post.isFavorited ? 'favorited' : ''}`}
            onClick={handleFavorite}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="action-icon">
              {post.isFavorited ? '⭐' : '☆'}
            </span>
            <span className="action-label">收藏</span>
            {post.isFavorited && (
              <motion.div
                className="favorite-sparkle"
                initial={{ scale: 0, rotate: 0 }}
                animate={{ scale: 1, rotate: 360 }}
                transition={{ duration: 0.5 }}
              />
            )}
          </motion.button>

          <motion.button
            className="action-btn comment-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="action-icon">💬</span>
            <span className="action-label">评论</span>
          </motion.button>

          <motion.button
            className="action-btn share-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="action-icon">📤</span>
            <span className="action-label">分享</span>
          </motion.button>
        </footer>
      </motion.article>

      {/* 游客登录提示弹窗 */}
      <GuestLoginModal 
        isOpen={showGuestModal}
        onClose={() => setShowGuestModal(false)}
        actionText={guestModalAction}
      />

      {/* 图片预览模态框 */}
      <AnimatePresence>
        {showImageModal && (
          <motion.div
            className="image-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowImageModal(false)}
          >
            <motion.div
              className="modal-content"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="modal-close"
                onClick={() => setShowImageModal(false)}
              >
                <span className="close-icon">✕</span>
              </button>
              
              <div className="modal-image-container">
                <Image
                  src={selectedImage}
                  alt="Preview"
                  width={800}
                  height={600}
                  className="modal-image"
                  objectFit="contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .post-card {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          padding: 1.5rem;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 182, 193, 0.3);
          box-shadow: 0 8px 32px rgba(255, 105, 180, 0.1);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        
        .post-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #ff69b4, #d63384, #ff69b4);
          opacity: 0.7;
        }
        
        .post-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }
        
        .author-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .author-avatar {
          position: relative;
          width: 48px;
          height: 48px;
        }
        
        .avatar-image {
          border-radius: 50%;
          border: 2px solid rgba(255, 105, 180, 0.3);
          transition: all 0.3s ease;
        }
        
        .avatar-glow {
          position: absolute;
          top: -2px;
          left: -2px;
          right: -2px;
          bottom: -2px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: -1;
        }
        
        .post-card:hover .avatar-glow {
          opacity: 0.5;
        }
        
        .author-details {
          flex: 1;
        }
        
        .author-name {
          font-size: 1rem;
          font-weight: 600;
          color: #333;
          margin: 0 0 0.125rem 0;
        }
        
        .post-time {
          font-size: 0.75rem;
          color: #999;
          margin: 0;
        }
        
        .post-meta {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .category-tag {
          background: rgba(255, 105, 180, 0.1);
          color: #ff69b4;
          padding: 0.25rem 0.75rem;
          border-radius: 15px;
          font-size: 0.75rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 0.25rem;
          border: 1px solid rgba(255, 105, 180, 0.2);
        }
        
        .tag-icon {
          font-size: 0.875rem;
        }
        
        .post-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #333;
          margin: 0 0 0.75rem 0;
          line-height: 1.4;
        }
        
        .post-content {
          margin-bottom: 1rem;
        }
        
        .content-text {
          color: #666;
          line-height: 1.6;
          margin: 0 0 0.75rem 0;
        }
        
        .post-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        
        .tag-item {
          background: rgba(255, 192, 203, 0.2);
          color: #d63384;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          font-size: 0.75rem;
          border: 1px solid rgba(255, 192, 203, 0.3);
          display: flex;
          align-items: center;
          gap: 0.125rem;
        }
        
        .tag-prefix {
          color: #ff69b4;
          font-weight: 600;
        }
        
        .post-images {
          margin-bottom: 1rem;
        }
        
        .single-image {
          position: relative;
          border-radius: 15px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .single-image:hover {
          transform: scale(1.02);
        }
        
        .post-image {
          width: 100%;
          height: auto;
          display: block;
          transition: all 0.3s ease;
        }
        
        .image-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        
        .single-image:hover .image-overlay {
          opacity: 1;
        }
        
        .zoom-icon {
          font-size: 2rem;
          color: white;
          animation: pulse 1.5s infinite;
        }
        
        .image-carousel {
          position: relative;
        }
        
        .carousel-container {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .carousel-image {
          flex: 1;
          position: relative;
          border-radius: 15px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .carousel-image:hover {
          transform: scale(1.02);
        }
        
        .carousel-btn {
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(255, 182, 193, 0.3);
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          z-index: 2;
          backdrop-filter: blur(10px);
        }
        
        .carousel-btn:hover:not(:disabled) {
          background: rgba(255, 105, 180, 0.1);
          transform: scale(1.1);
        }
        
        .carousel-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .carousel-btn.prev {
          margin-right: 0.5rem;
        }
        
        .carousel-btn.next {
          margin-left: 0.5rem;
        }
        
        .btn-icon {
          font-size: 1.2rem;
          color: #ff69b4;
        }
        
        .image-indicators {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          margin-top: 0.75rem;
        }
        
        .indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: rgba(255, 182, 193, 0.3);
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .indicator.active {
          background: #ff69b4;
          transform: scale(1.2);
        }
        
        .post-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1rem;
          border-top: 1px solid rgba(255, 182, 193, 0.2);
        }
        
        .action-btn {
          background: none;
          border: none;
          padding: 0.5rem;
          border-radius: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.375rem;
          transition: all 0.3s ease;
          position: relative;
          font-size: 0.875rem;
          color: #666;
        }
        
        .action-btn:hover {
          background: rgba(255, 182, 193, 0.1);
        }
        
        .like-btn.liked {
          color: #ff69b4;
          background: rgba(255, 105, 180, 0.1);
        }
        
        .favorite-btn.favorited {
          color: #ffd700;
          background: rgba(255, 215, 0, 0.1);
        }
        
        .action-icon {
          font-size: 1.125rem;
          transition: all 0.3s ease;
        }
        
        .action-count {
          font-weight: 500;
          min-width: 20px;
          text-align: center;
        }
        
        .action-label {
          font-size: 0.75rem;
        }
        
        .like-particles {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
        }
        
        .particle {
          position: absolute;
          font-size: 0.8rem;
          animation: particle-float 1s ease-out forwards;
        }
        
        .particle:nth-child(1) {
          left: -10px;
          animation-delay: 0s;
          color: #ffd700;
        }
        
        .particle:nth-child(2) {
          left: 0px;
          animation-delay: 0.1s;
          color: #ff69b4;
        }
        
        .particle:nth-child(3) {
          left: 10px;
          animation-delay: 0.2s;
          color: #ff85a2;
        }
        
        .favorite-sparkle {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%);
          width: 20px;
          height: 20px;
          background: linear-gradient(45deg, #ffd700, #ffed4e);
          clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
        }
        
        .image-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(10px);
        }
        
        .modal-content {
          position: relative;
          max-width: 90vw;
          max-height: 90vh;
          border-radius: 20px;
          overflow: hidden;
        }
        
        .modal-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: rgba(255, 255, 255, 0.9);
          border: none;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }
        
        .modal-close:hover {
          background: rgba(255, 105, 180, 0.9);
          transform: scale(1.1);
        }
        
        .modal-close:hover .close-icon {
          color: white;
        }
        
        .close-icon {
          font-size: 1.5rem;
          color: #666;
          transition: color 0.3s ease;
        }
        
        .modal-image-container {
          display: flex;
          align-items: center;
          justify-content: center;
          max-height: 90vh;
        }
        
        .modal-image {
          max-width: 100%;
          max-height: 90vh;
          object-fit: contain;
          border-radius: 10px;
        }
        
        @keyframes particle-float {
          0% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-30px) scale(0.5);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 0.8;
          }
          50% {
            opacity: 1;
          }
        }
        
        /* 响应式设计 */
        @media (max-width: 768px) {
          .post-card {
            padding: 1.25rem;
          }
          
          .post-title {
            font-size: 1.125rem;
          }
          
          .post-actions {
            gap: 0.5rem;
          }
          
          .action-btn {
            padding: 0.375rem;
            font-size: 0.8125rem;
          }
          
          .action-icon {
            font-size: 1rem;
          }
          
          .carousel-btn {
            width: 28px;
            height: 28px;
          }
          
          .btn-icon {
            font-size: 1rem;
          }
        }
        
        @media (max-width: 480px) {
          .post-card {
            padding: 1rem;
          }
          
          .post-header {
            margin-bottom: 0.75rem;
          }
          
          .author-avatar {
            width: 40px;
            height: 40px;
          }
          
          .author-name {
            font-size: 0.875rem;
          }
          
          .post-time {
            font-size: 0.6875rem;
          }
          
          .post-title {
            font-size: 1rem;
            margin-bottom: 0.5rem;
          }
          
          .content-text {
            font-size: 0.875rem;
          }
          
          .post-actions {
            flex-wrap: wrap;
            gap: 0.25rem;
          }
          
          .action-btn {
            flex: 1;
            justify-content: center;
            min-width: 60px;
          }
          
          .action-label {
            display: none;
          }
          
          .modal-close {
            top: 0.5rem;
            right: 0.5rem;
            width: 36px;
            height: 36px;
          }
          
          .close-icon {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </>
  );
}

// 辅助函数：获取分类名称
function getCategoryName(category: string): string {
  const categoryMap: { [key: string]: string } = {
    'anime': '动漫',
    'game': '游戏',
    'cosplay': 'Cosplay',
    'music': '音乐',
    'art': '绘画',
    'daily': '日常',
    'all': '全部'
  };
  return categoryMap[category] || category;
}