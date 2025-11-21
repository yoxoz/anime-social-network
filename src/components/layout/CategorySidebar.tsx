import { useState } from 'react';
import { motion } from 'framer-motion';

interface Category {
  id: string;
  name: string;
  icon: string;
  count?: number;
}

interface CategorySidebarProps {
  selectedCategory: string;
  onCategorySelect: (categoryId: string) => void;
}

/**
 * 分类侧边栏组件
 * [trace-id] category-sidebar-component
 * 
 * @param {CategorySidebarProps} props - 组件属性
 * @param {string} props.selectedCategory - 当前选中的分类ID
 * @param {Function} props.onCategorySelect - 分类选择回调函数
 * @returns {JSX.Element} 分类侧边栏组件
 * 
 * @example
 * // 基础使用
 * <CategorySidebar 
 *   selectedCategory="all" 
 *   onCategorySelect={(categoryId) => console.log(categoryId)} 
 * />
 */
export default function CategorySidebar({ 
  selectedCategory, 
  onCategorySelect 
}: CategorySidebarProps) {
  const [categories] = useState<Category[]>([
    { id: 'all', name: '全部', icon: '🌟', count: 128 },
    { id: 'anime', name: '动漫', icon: '🎌', count: 45 },
    { id: 'game', name: '游戏', icon: '🎮', count: 32 },
    { id: 'music', name: '音乐', icon: '🎵', count: 28 },
    { id: 'art', name: '绘画', icon: '🎨', count: 23 },
    { id: 'cosplay', name: 'COS', icon: '👘', count: 15 },
    { id: 'food', name: '美食', icon: '🍰', count: 12 },
    { id: 'travel', name: '旅行', icon: '🗾', count: 8 }
  ]);

  return (
    <div className="category-sidebar">
      <motion.div 
        className="sidebar-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="header-decoration">
          <span className="deco-flower">🌸</span>
          <span className="deco-sparkle">✨</span>
        </div>
        <h3 className="sidebar-title">分类</h3>
        <p className="sidebar-subtitle">发现更多精彩内容</p>
      </motion.div>

      <motion.div 
        className="category-list"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        {categories.map((category, index) => (
          <motion.button
            key={category.id}
            className={`category-item ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => onCategorySelect(category.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <div className="category-icon">
              <span className="icon-emoji">{category.icon}</span>
              {selectedCategory === category.id && (
                <motion.div
                  className="active-glow"
                  layoutId="activeGlow"
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              )}
            </div>
            
            <div className="category-info">
              <span className="category-name">{category.name}</span>
              {category.count !== undefined && (
                <span className="category-count">{category.count}</span>
              )}
            </div>

            {selectedCategory === category.id && (
              <motion.div
                className="category-particles"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <span className="particle">✨</span>
                <span className="particle">💕</span>
                <span className="particle">🌸</span>
              </motion.div>
            )}
          </motion.button>
        ))}
      </motion.div>

      <motion.div 
        className="sidebar-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <div className="footer-decoration">
          <span className="deco-icon">🌸</span>
          <span className="deco-icon">✨</span>
          <span className="deco-icon">💕</span>
        </div>
        <p className="footer-text">发现更多美好~</p>
      </motion.div>

      <style jsx>{`
        .category-sidebar {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 24px;
          padding: 2rem 1.5rem;
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 182, 193, 0.4);
          box-shadow: 0 12px 40px rgba(255, 105, 180, 0.15);
          height: fit-content;
          position: relative;
          width: 100%;
          max-width: 280px;
        }

        .sidebar-header {
          margin-bottom: 2rem;
          text-align: center;
          padding-bottom: 1rem;
          border-bottom: 1px solid rgba(255, 182, 193, 0.3);
          position: relative;
        }

        .header-decoration {
          position: absolute;
          top: -0.5rem;
          right: 0;
          display: flex;
          gap: 0.5rem;
          opacity: 0.6;
        }

        .deco-flower {
          font-size: 1.2rem;
          animation: float 3s ease-in-out infinite;
        }

        .deco-sparkle {
          font-size: 1rem;
          animation: sparkle 2s ease-in-out infinite;
        }

        .sidebar-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #333;
          margin: 0 0 0.5rem 0;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.025em;
        }

        .sidebar-subtitle {
          font-size: 0.875rem;
          color: #666;
          margin: 0;
        }

        .category-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          width: 100%;
        }

        .category-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.25rem;
          border: none;
          background: rgba(255, 255, 255, 0.7);
          border-radius: 18px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(255, 182, 193, 0.3);
          width: 100%;
          box-shadow: 0 2px 8px rgba(255, 105, 180, 0.05);
        }

        .category-item:hover {
          background: rgba(255, 182, 193, 0.15);
          transform: translateY(-2px) scale(1.02);
          box-shadow: 0 8px 20px rgba(255, 105, 180, 0.15);
          border-color: rgba(255, 105, 180, 0.4);
        }

        .category-item.active {
          background: linear-gradient(135deg, rgba(255, 105, 180, 0.12), rgba(214, 51, 132, 0.08));
          border-color: rgba(255, 105, 180, 0.5);
          box-shadow: 0 8px 24px rgba(255, 105, 180, 0.25);
          transform: translateY(-1px);
        }

        .category-icon {
          position: relative;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .icon-emoji {
          font-size: 1.4rem;
          display: block;
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
        }

        .active-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 40px;
          height: 40px;
          background: radial-gradient(circle, rgba(255, 105, 180, 0.3) 0%, transparent 70%);
          border-radius: 50%;
          pointer-events: none;
        }

        .category-info {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .category-name {
          font-size: 1rem;
          font-weight: 500;
          color: #333;
          letter-spacing: -0.01em;
        }

        .category-count {
          font-size: 0.875rem;
          color: #999;
          background: rgba(255, 182, 193, 0.2);
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-weight: 500;
          margin-left: auto;
        }

        .category-item.active .category-name {
          color: #ff69b4;
          font-weight: 600;
        }

        .category-item.active .category-count {
          background: rgba(255, 105, 180, 0.2);
          color: #ff69b4;
        }

        .category-particles {
          position: absolute;
          top: -8px;
          right: 8px;
          pointer-events: none;
        }

        .particle {
          position: absolute;
          font-size: 0.75rem;
          animation: particle-float 2s ease-in-out infinite;
          filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.1));
        }

        .particle:nth-child(1) {
          left: -10px;
          animation-delay: 0s;
          color: #ffd700;
        }

        .particle:nth-child(2) {
          left: 0px;
          animation-delay: 0.5s;
          color: #ff69b4;
        }

        .particle:nth-child(3) {
          left: 10px;
          animation-delay: 1s;
          color: #ff85a2;
        }

        .sidebar-footer {
          margin-top: 1.5rem;
          text-align: center;
          padding-top: 1rem;
          border-top: 1px solid rgba(255, 182, 193, 0.2);
        }

        .footer-decoration {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .deco-icon {
          font-size: 1rem;
          animation: float 3s ease-in-out infinite;
        }

        .deco-icon:nth-child(2) {
          animation-delay: 0.5s;
        }

        .deco-icon:nth-child(3) {
          animation-delay: 1s;
        }

        .footer-text {
          font-size: 0.8125rem;
          color: #999;
          margin: 0;
          font-style: italic;
        }

        @keyframes particle-float {
          0%, 100% {
            transform: translateY(0px) scale(1);
            opacity: 0.8;
          }
          50% {
            transform: translateY(-6px) scale(1.1);
            opacity: 1;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes sparkle {
          0%, 100% { opacity: 0.6; transform: scale(1) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.2) rotate(180deg); }
        }

        /* 移动端适配 */
        @media (max-width: 768px) {
          .category-sidebar {
            padding: 1rem;
          }

          .sidebar-title {
            font-size: 1.125rem;
          }

          .category-item {
            padding: 0.625rem;
            gap: 0.5rem;
          }

          .category-icon {
            width: 28px;
            height: 28px;
          }

          .icon-emoji {
            font-size: 1.125rem;
          }

          .category-name {
            font-size: 0.875rem;
          }

          .category-count {
            font-size: 0.75rem;
          }
        }

        @media (max-width: 480px) {
          .category-sidebar {
            padding: 0.75rem;
          }

          .sidebar-title {
            font-size: 1rem;
          }

          .sidebar-subtitle {
            font-size: 0.8125rem;
          }

          .category-item {
            padding: 0.5rem;
          }

          .category-icon {
            width: 24px;
            height: 24px;
          }

          .icon-emoji {
            font-size: 1rem;
          }

          .category-name {
            font-size: 0.8125rem;
          }

          .category-count {
            font-size: 0.6875rem;
            padding: 0.125rem 0.375rem;
          }
        }
      `}</style>
    </div>
  );
}