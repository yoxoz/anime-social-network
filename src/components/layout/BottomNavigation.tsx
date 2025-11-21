/**
 * 底部导航栏组件
 * 功能：提供首页、个人中心、工具三个主要页面的导航
 * 特色：二次元可爱风格，包含动画效果
 */

'use client';

import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';

interface NavItem {
  id: string;
  name: string;
  icon: string;
  activeIcon: string;
}

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const navItems: NavItem[] = [
  {
    id: 'home',
    name: '首页',
    icon: '🌸',
    activeIcon: '💖'
  },
  {
    id: 'profile',
    name: '我的',
    icon: '🥰',
    activeIcon: '🌟'
  },
  {
    id: 'tools',
    name: '工具',
    icon: '🎀',
    activeIcon: '✨'
  }
];

export default function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  const { user } = useAuth();

  const handleNavClick = (e: React.MouseEvent<HTMLButtonElement>, tabId: string) => {
    e.preventDefault();
    
    // 如果用户未登录且点击的是个人中心或工具页面，显示提示
    if (!user && (tabId === 'profile' || tabId === 'tools')) {
      const message = tabId === 'profile' 
        ? '请先登录！登录后可以查看个人主页～' 
        : '请先登录！登录后可以使用更多工具～';
      alert(message);
      return;
    }
    
    // 调用父组件的onTabChange回调函数
    onTabChange(tabId);
  };

  return (
    <nav className="bottom-nav">
      <div className="nav-container">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={(e) => handleNavClick(e, item.id)}
            >
              <motion.div
                className="nav-icon"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                  scale: isActive ? 1.15 : 1,
                  rotate: isActive ? [0, -5, 5, 0] : 0
                }}
                transition={{
                  duration: 0.3,
                  ease: "easeInOut"
                }}
              >
                <span className="icon-emoji">
                  {isActive ? item.activeIcon : item.icon}
                </span>
                {isActive && (
                  <motion.div
                    className="active-indicator"
                    layoutId="activeIndicator"
                    initial={false}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </motion.div>
              
              <motion.span
                className="nav-label"
                animate={{
                  color: isActive ? '#ff69b4' : '#666',
                  fontWeight: isActive ? '600' : '400'
                }}
                transition={{ duration: 0.2 }}
              >
                {item.name}
              </motion.span>
              
              {isActive && (
                <motion.div
                  className="nav-particles"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <span className="particle">✨</span>
                  <span className="particle">💕</span>
                  <span className="particle">🌸</span>
                </motion.div>
              )}
            </button>
          );
        })}
      </div>
      
      <style jsx>{`
        .bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-top: 1px solid rgba(255, 182, 193, 0.3);
          z-index: 1000;
          padding: 0.75rem 0;
          box-shadow: 0 -4px 20px rgba(255, 105, 180, 0.1);
        }
        
        .nav-container {
          display: flex;
          justify-content: space-around;
          align-items: center;
          max-width: 600px;
          margin: 0 auto;
          padding: 0 1rem;
        }
        
        .nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-decoration: none;
          padding: 0.5rem 1rem;
          border-radius: 15px;
          transition: all 0.3s ease;
          position: relative;
          min-width: 60px;
        }
        
        .nav-item:hover {
          background: rgba(255, 182, 193, 0.1);
          transform: translateY(-2px);
        }
        
        .nav-item.active {
          background: rgba(255, 105, 180, 0.1);
        }
        
        .nav-icon {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.25rem;
          height: 24px;
        }
        
        .icon-emoji {
          font-size: 1.5rem;
          display: block;
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
        }
        
        .nav-label {
          font-size: 0.75rem;
          color: #666;
          transition: all 0.3s ease;
          margin-top: 0.125rem;
        }
        
        .active-indicator {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 8px;
          height: 8px;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(255, 105, 180, 0.4);
        }
        
        .nav-particles {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
        }
        
        .particle {
          position: absolute;
          font-size: 0.8rem;
          animation: particle-float 2s ease-in-out infinite;
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
        }
        
        .particle:nth-child(1) {
          left: -15px;
          animation-delay: 0s;
          color: #ffd700;
        }
        
        .particle:nth-child(2) {
          left: 0px;
          animation-delay: 0.5s;
          color: #ff69b4;
        }
        
        .particle:nth-child(3) {
          left: 15px;
          animation-delay: 1s;
          color: #ff85a2;
        }
        
        @keyframes particle-float {
          0%, 100% {
            transform: translateY(0px) scale(1);
            opacity: 0.8;
          }
          50% {
            transform: translateY(-8px) scale(1.1);
            opacity: 1;
          }
        }
        
        /* 移动端适配 */
        @media (max-width: 640px) {
          .bottom-nav {
            padding: 0.5rem 0;
          }
          
          .nav-container {
            padding: 0 0.5rem;
          }
          
          .nav-item {
            min-width: 50px;
            padding: 0.375rem 0.75rem;
          }
          
          .icon-emoji {
            font-size: 1.25rem;
          }
          
          .nav-label {
            font-size: 0.6875rem;
          }
        }
        
        @media (max-width: 390px) {
          .nav-item {
            min-width: 45px;
            padding: 0.25rem 0.5rem;
          }
          
          .nav-label {
            font-size: 0.625rem;
          }
        }
      `}</style>
    </nav>
  );
}