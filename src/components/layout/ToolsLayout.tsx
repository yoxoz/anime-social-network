/**
 * 服务工具页面布局组件
 * 功能：展示各种实用工具和服务功能
 * 特色：二次元可爱风格，工具卡片式布局
 * 修改说明：根据用户定义的Tool接口重构，移除分类逻辑，简化组件结构
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';

interface Tool {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  url: string;
  requireIdentity: string[];
  level: number;
}

// 工具数据 - 根据用户定义的Tool接口调整
const toolsData: Tool[] = [
  {
    id: 1,
    name: '黑名单管理',
    description: '管理用户黑名单记录，维护社区秩序，支持增删改操作',
    icon: '🚫',
    color: '#ff6b6b',
    url: '/tools/blacklist',
    requireIdentity: ['COP','ADMIN'],
    level: 0
  },
  {
    id: 2,
    name: '黑名单查询',
    description: '查询用户是否在黑名单中，支持批量查询',
    icon: '🔍',
    color: '#4ecdc4',
    url: '/tools/blacklist/query',
    requireIdentity: ['ANY'],
    level: 0
  },
  {
    id: 3,
    name: '作品管理',
    description: '管理作品记录，支持发布、编辑、删除作品，支持多图上传',
    icon: '📝',
    color: '#45b7d1',
    url: '/tools/post',
    requireIdentity: ['ADMIN','AGENT'],
    level: 0
  },
  {
    id: 12,
    name: '作品查询',
    description: '按UU号、标题、内容等条件搜索作品，支持高级筛选',
    icon: '🔍',
    color: '#9c88ff',
    url: '/tools/post/search',
    requireIdentity: ['ANY'],
    level: 0
  },
  {
    id: 4,
    name: '壁纸库',
    description: '海量二次元壁纸资源，支持高清下载',
    icon: '🖼️',
    color: '#96ceb4',
    url: '/tools/wallpapers',
    requireIdentity: ['ANY'],
    level: 1  
  },
  {
    id: 5,
    name: '音乐播放器',
    description: '在线播放动漫音乐，支持创建歌单',
    icon: '🎵',
    color: '#feca57',
    url: '/tools/music-player',
    requireIdentity: ['ANY'],
    level: 1  
  },
  {
    id: 6,
    name: '日程提醒',
    description: '可爱的日程管理工具，支持提醒功能',
    icon: '📅',
    color: '#ff9ff3',
    url: '/tools/schedule',
    requireIdentity: ['ANY'],
    level: 1  
  },
  {
    id: 7,
    name: '天气查询',
    description: '二次元风格天气应用，支持多城市查询',
    icon: '☀️',
    color: '#54a0ff',
    url: '/tools/weather',
    requireIdentity: ['ANY'],
    level: 10  
  },
  {
    id: 8,
    name: '翻译工具',
    description: '多语言翻译，支持动漫术语翻译',
    icon: '🌐',
    color: '#5f27cd',
    url: '/tools/translator',
    requireIdentity: ['ANY'],
    level: 10 
  },
  {
    id: 9,
    name: '计算器',
    description: '可爱风格计算器，支持科学计算',
    icon: '🧮',
    color: '#00d2d3',
    url: '/tools/calculator',
    requireIdentity: ['ANY'],
    level: 10  
  },
  {
    id: 10,
    name: '笔记应用',
    description: '二次元风格笔记应用，支持Markdown',
    icon: '📝',
    color: '#ff9f43',
    url: '/tools/notes',
    requireIdentity: ['ANY'],
    level: 10  
  },
  {
    id: 11,
    name: '倒计时',
    description: '重要事件倒计时，支持自定义提醒',
    icon: '⏰',
    color: '#ee5253',
    url: '/tools/countdown',
    requireIdentity: ['ANY'],
    level: 10 
  }
];

export default function ToolsLayout() {
  // 使用认证上下文获取用户信息
  const { user, isLoading } = useAuth();
  
  // 添加调试信息，更详细地输出用户信息
  console.log('用户信息完整对象:', user);
  console.log('用户身份:', user?.identity || '未登录/身份未知');
  console.log('认证状态:', isLoading ? '加载中...' : user ? '已登录' : '未登录');
  
  /**
   * 根据用户身份和等级过滤工具
   * 1. 如果工具requireIdentity包含['ANY']，则所有用户可见
   * 2. 如果工具requireIdentity不包含['ANY']，则仅用户身份在列表中的用户可见
   * 3. 根据用户等级过滤，显示用户等级大于等于工具要求等级的工具
   */
  const filteredTools = toolsData.filter(tool => {
    // 检查用户身份是否满足要求
    const identityMatch = 
      tool.requireIdentity.includes('ANY') || 
      (user?.identity && tool.requireIdentity.includes(user.identity));
    return identityMatch
  });

  /**
   * 处理工具使用按钮点击事件
   * @param tool - 要使用的工具对象
   * @param e - 鼠标事件对象
   */
  const handleUseTool = (tool: Tool, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // 检查用户是否登录
    if (!user && tool.level > 0) {
      alert('请先登录后使用该工具！');
      return;
    }
    
    // 检查用户等级是否足够
    const userLevel = user?.level || 0;
    if (userLevel < tool.level) {
      alert(`您的等级不足，需要等级${tool.level}才能使用此工具！`);
      return;
    }
    
    // 检查用户身份是否符合要求
    if (!tool.requireIdentity.includes('ANY') && (!user?.identity || !tool.requireIdentity.includes(user.identity))) {
      alert('您的身份不允许使用此工具！');
      return;
    }
    
    console.log(`使用工具: ${tool.name}`, tool);
    // 跳转到工具页面
    if (tool.url) {
      window.open(tool.url, '_blank');
    }
  };

  return (
    <div className="tools-layout">
      {/* 页面头部 */}
      <motion.div
        className="tools-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="header-content">
          <h1 className="header-title">
            服务工具大全
          </h1>
          <p className="header-subtitle">所有工具免费使用喔,有需要改进的地方请反馈给我们喔宝宝们</p>
        </div>
      </motion.div>

      {/* 工具网格 */}
      <motion.div
        className="tools-grid-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        
        <div className="tools-grid">
          <AnimatePresence>
            {filteredTools.map((tool, index) => (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ 
                  duration: 0.4, 
                  delay: index * 0.05 
                }}
                layout
              >
                <motion.div
                  key={tool.id}
                  className="tool-card"
                  whileHover={{ 
                    scale: 1.02, 
                    y: -5 
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => handleUseTool(tool, e)}
                >
                  {/* 工具图标 */}
                  <div 
                    className="tool-icon"
                    style={{ backgroundColor: `${tool.color}20` }}
                  >
                    <span style={{ color: tool.color, fontSize: '2.5rem' }}>
                      {tool.icon}
                    </span>
                  </div>
                  
                  {/* 工具信息 */}
                  <div className="tool-info">
                    <h3 className="tool-name">{tool.name}</h3>
                    <p className="tool-desc">{tool.description}</p>
                    
                    {/* 显示工具等级要求 */}
                    {tool.level > 0 && (
                      <div className="tool-level-requirement" style={{ 
                        fontSize: '0.8rem', 
                        color: '#ff69b4', 
                        marginTop: '0.5rem' 
                      }}>
                        等级要求: {tool.level}
                      </div>
                    )}
                    
                    {/* 显示工具身份要求 */}
                    {!tool.requireIdentity.includes('ANY') && (
                      <div className="tool-identity-requirement" style={{ 
                        fontSize: '0.8rem', 
                        color: '#9370db', 
                        marginTop: '0.25rem' 
                      }}>
                        身份要求: {tool.requireIdentity.join('、')}
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </motion.div>

      <style jsx>{`
        .tools-layout {
          min-height: 100vh;
          padding: 1.5rem 2rem;
          background: linear-gradient(135deg, #fff0f8 0%, #f0f8ff 100%);
          position: relative;
        }
        
        .tools-layout::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: 
            radial-gradient(circle at 20% 20%, rgba(255, 105, 180, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(255, 192, 203, 0.1) 0%, transparent 50%);
          pointer-events: none;
          z-index: -1;
        }
        
        .tools-header {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 240, 248, 0.9) 100%);
          border-radius: 20px;
          padding: 2rem;
          margin-bottom: 2rem;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 182, 193, 0.3);
          box-shadow: 0 8px 32px rgba(255, 105, 180, 0.1);
        }
        
        .header-content {
          text-align: center;
        }
        
        .header-title {
          font-size: 2rem;
          font-weight: 700;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        
        .title-icon {
          font-size: 1.5rem;
          animation: bounce 2s infinite;
        }
        
        .header-subtitle {
          color: #666;
          font-size: 1rem;
          margin-bottom: 1.5rem;
        }
        
        .tools-grid-container {
          min-height: 400px;
        }
        
        .tools-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }
        
        .tool-card {
          background: rgba(255, 255, 255, 0.9);
          border-radius: 15px;
          padding: 1rem;
          cursor: pointer;
          position: relative;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 182, 193, 0.3);
          box-shadow: 0 4px 15px rgba(255, 105, 180, 0.1);
          transition: all 0.3s ease;
        }
        
        .tool-icon {
          width: 60px;
          height: 60px;
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.75rem;
        }
        
        .tool-info {
          margin-bottom: 1.5rem;
        }
        
        .tool-name {
          font-size: 1.2rem;
          font-weight: 600;
          color: #333;
          margin-bottom: 0.5rem;
        }
        
        .tool-desc {
          color: #666;
          font-size: 0.9rem;
          line-height: 1.4;
          margin-bottom: 1rem;
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        /* 响应式设计 */
        @media (max-width: 768px) {
          .tools-layout {
            padding: 1rem;
          }
          
          .tools-header {
            padding: 1.5rem;
          }
          
          .header-title {
            font-size: 1.5rem;
          }
          
          .tools-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
        }
      `}</style>
    </div>
  );
}