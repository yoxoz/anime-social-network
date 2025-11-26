/**
 * 主页布局组件
 * 功能：展示帖子列表和右侧分类按钮组
 * 特色：二次元可爱风格，支持分类筛选
 */

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PostCard from '@/components/post/PostCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/contexts/AuthContext';

interface Post {
  id: number;
  title: string;
  content: string;
  images: string[];
  author: {
    id: number;
    username: string;
    avatar: string;
  };
  category: string;
  likes: number;
  isLiked: boolean;
  isFavorited: boolean;
  createdAt: string;
  tags: string[];
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const categories: Category[] = [
  { id: 'all', name: '全部', icon: '🌸', color: '#ff69b4' },
  { id: 'anime', name: '动漫', icon: '🎌', color: '#ff6b6b' },
  { id: 'game', name: '游戏', icon: '🎮', color: '#4ecdc4' },
  { id: 'cosplay', name: 'Cosplay', icon: '👘', color: '#45b7d1' },
  { id: 'music', name: '音乐', icon: '🎵', color: '#96ceb4' },
  { id: 'art', name: '绘画', icon: '🎨', color: '#feca57' },
  { id: 'daily', name: '日常', icon: '🌟', color: '#ff9ff3' }
];

// 模拟帖子数据
const mockPosts: Post[] = [
  {
    id: 1,
    title: '今日份的快乐源泉！',
    content: '今天的阳光超级好，和朋友们一起去公园拍照了！樱花真的超美的说～ 还遇到了一只超可爱的小猫咪，忍不住拍了很多照片分享给大家！',
    images: [
      'https://picsum.photos/400/300?random=1',
      'https://picsum.photos/400/300?random=2',
      'https://picsum.photos/400/300?random=3'
    ],
    author: {
      id: 1,
      username: '樱花少女',
      avatar: 'https://picsum.photos/100/100?random=avatar1'
    },
    category: 'daily',
    likes: 128,
    isLiked: false,
    isFavorited: false,
    createdAt: '2小时前',
    tags: ['樱花', '日常', '拍照']
  },
  {
    id: 2,
    title: '新番推荐！《魔法少女小圆》真的超神！',
    content: '最近重新补了一遍魔法少女小圆，还是被剧情深深震撼到了！qb真的太坏了，小圆的成长让人心疼又感动。强烈推荐给还没看过的朋友们！',
    images: [
      'https://picsum.photos/400/300?random=4',
      'https://picsum.photos/400/300?random=5'
    ],
    author: {
      id: 2,
      username: '动漫迷',
      avatar: 'https://picsum.photos/100/100?random=avatar2'
    },
    category: 'anime',
    likes: 256,
    isLiked: true,
    isFavorited: true,
    createdAt: '4小时前',
    tags: ['魔法少女', '推荐', '经典']
  },
  {
    id: 3,
    title: 'cos正片｜初音未来 - 世界第一的公主殿下',
    content: '终于完成了初音的cos正片！这套服装真的超难做的，但是看到成片的时候觉得一切都值得了！感谢摄影师的辛苦拍摄～',
    images: [
      'https://picsum.photos/400/300?random=6',
      'https://picsum.photos/400/300?random=7',
      'https://picsum.photos/400/300?random=8',
      'https://picsum.photos/400/300?random=9'
    ],
    author: {
      id: 3,
      username: 'miku_lover',
      avatar: 'https://picsum.photos/100/100?random=avatar3'
    },
    category: 'cosplay',
    likes: 342,
    isLiked: false,
    isFavorited: false,
    createdAt: '6小时前',
    tags: ['初音未来', 'cosplay', '公主殿下']
  },
  {
    id: 4,
    title: '原创画作｜星空下的约定',
    content: '最近画的一幅原创插画，灵感来源于一个美好的梦境。星空下的约定，希望每个人都能找到属于自己的那颗星星～',
    images: [
      'https://picsum.photos/400/300?random=10'
    ],
    author: {
      id: 4,
      username: '画师小樱',
      avatar: 'https://picsum.photos/100/100?random=avatar4'
    },
    category: 'art',
    likes: 189,
    isLiked: true,
    isFavorited: false,
    createdAt: '8小时前',
    tags: ['插画', '原创', '星空']
  },
  {
    id: 5,
    title: '游戏推荐｜《原神》4.0版本真的超棒！',
    content: '枫丹地区真的太美了！水下探索系统做得超棒，剧情也很精彩。新角色林尼和琳妮特都超可爱的，抽卡系统还是一如既往的毒瘤（笑）',
    images: [
      'https://picsum.photos/400/300?random=11',
      'https://picsum.photos/400/300?random=12'
    ],
    author: {
      id: 5,
      username: '旅行者',
      avatar: 'https://picsum.photos/100/100?random=avatar5'
    },
    category: 'game',
    likes: 445,
    isLiked: false,
    isFavorited: true,
    createdAt: '12小时前',
    tags: ['原神', '枫丹', '游戏推荐']
  }
];

export default function HomeLayout() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadPosts();
  }, [selectedCategory]);

  /**
   * 从API获取帖子数据
   * @param {boolean} loadMore - 是否加载更多
   */
  const loadPosts = async (loadMore = false) => {
    try {
      setLoading(true);
      
      // 构建API请求URL
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      });
      
      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }
      
      const response = await fetch(`/api/posts?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // 转换API数据格式为前端需要的格式
      const formattedPosts = data.posts.map((post: any) => ({
        id: post.id,
        title: post.title,
        content: post.content,
        images: post.images || [],
        author: {
          id: post.user_id,
          username: post.username || '匿名用户',
          avatar: post.avatar_url || '/default-avatar.svg'
        },
        category: post.category || 'general',
        likes: post.likes_count || 0,
        isLiked: post.is_liked || false,
        isFavorited: post.is_favorited || false,
        createdAt: formatDate(post.created_at),
        tags: post.tags || []
      }));
      
      if (loadMore) {
        setPosts(prev => [...prev, ...formattedPosts]);
      } else {
        setPosts(formattedPosts);
      }
      
      setHasMore(data.hasMore || false);
    } catch (error) {
      console.error('Failed to load posts:', error);
      // 如果API调用失败，回退到模拟数据
      console.log('使用模拟数据作为回退方案');
      loadMockPosts(loadMore);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 加载模拟数据作为回退方案
   * @param {boolean} loadMore - 是否加载更多
   */
  const loadMockPosts = async (loadMore = false) => {
    // 筛选帖子
    let filteredPosts = mockPosts;
    if (selectedCategory !== 'all') {
      filteredPosts = mockPosts.filter(post => post.category === selectedCategory);
    }
    
    // 模拟分页
    const startIndex = (page - 1) * 3;
    const endIndex = startIndex + 3;
    const newPosts = filteredPosts.slice(startIndex, endIndex);
    
    if (loadMore) {
      setPosts(prev => [...prev, ...newPosts]);
    } else {
      setPosts(newPosts);
    }
    
    setHasMore(endIndex < filteredPosts.length);
  };

  /**
   * 格式化日期
   * @param {string} dateString - 日期字符串
   * @returns {string} 格式化后的日期
   */
  const formatDate = (dateString: string): string => {
    if (!dateString) return '刚刚';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    
    return date.toLocaleDateString('zh-CN');
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setPage(1);
    setPosts([]);
  };

  const handleLike = (postId: number) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
  };

  const handleFavorite = (postId: number) => {
    // 移除登录检查，让PostCard组件自己处理游客模式
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isFavorited: !post.isFavorited
        };
      }
      return post;
    }));
  };

  const loadMore = () => {
    setPage(prev => prev + 1);
    loadPosts(true);
  };

  return (
    <div className="home-layout">
      <div className="home-container">
        {/* 主要内容区域 */}
        <main className="main-content">
          {/* 欢迎横幅 */}
          <motion.div
            className="welcome-banner"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="banner-content">
              <h1 className="banner-title">
                <span className="title-icon">🌸</span>
                欢迎来到UU空间
                <span className="title-icon">✨</span>
              </h1>
              <p className="banner-subtitle">发现二次元的美好世界，分享你的精彩瞬间～</p>
            </div>
            <div className="banner-decoration">
              <span className="deco-icon">🌸</span>
              <span className="deco-icon">💕</span>
              <span className="deco-icon">✨</span>
            </div>
          </motion.div>

          {/* 游客模式提示 */}
            {!user && (
              <motion.div
                className="guest-mode-banner"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="guest-banner-content">
                  <span className="guest-icon">🌸</span>
                  <p className="guest-text">你正在以游客身份浏览，登录后可享受更多功能～</p>
                  <button 
                    className="guest-login-btn"
                    onClick={() => {
                      // 跳转到登录页面
                      window.location.href = '/login';
                    }}
                  >
                    立即登录
                  </button>
                </div>
              </motion.div>
            )}
          <div className="posts-container">
            <AnimatePresence mode="wait">
              {loading && posts.length === 0 ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="loading-container"
                >
                  <LoadingSpinner size="lg" />
                  <p className="loading-text">正在加载精彩内容...</p>
                </motion.div>
              ) : (
                <motion.div
                  key="posts"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="posts-grid"
                >
                  {posts.map((post, index) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ 
                        duration: 0.4, 
                        delay: index * 0.1 
                      }}
                    >
                      <PostCard
                        post={post}
                        onLike={() => handleLike(post.id)}
                        onFavorite={() => handleFavorite(post.id)}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* 加载更多 */}
            {hasMore && !loading && (
              <motion.div
                className="load-more-container"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <button
                  className="load-more-btn"
                  onClick={loadMore}
                  disabled={loading}
                >
                  {loading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <span className="btn-icon">🌸</span>
                      加载更多
                      <span className="btn-icon">🌸</span>
                    </>
                  )}
                </button>
              </motion.div>
            )}

            {/* 没有更多内容 */}
            {!hasMore && posts.length > 0 && (
              <motion.div
                className="end-message"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <span className="end-icon">🌸</span>
                <p>已经到底啦～</p>
                <span className="end-icon">🌸</span>
              </motion.div>
            )}

            {/* 空状态 */}
            {!loading && posts.length === 0 && (
              <motion.div
                className="empty-state"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="empty-icon">🌸</div>
                <h3 className="empty-title">还没有内容哦</h3>
                <p className="empty-desc">成为第一个分享的人吧～</p>
                <button className="empty-btn">
                  <span className="btn-icon">✨</span>
                  发布第一条动态
                  <span className="btn-icon">✨</span>
                </button>
              </motion.div>
            )}
          </div>
        </main>
      </div>

      <style jsx>{`
        .guest-mode-banner {
          background: linear-gradient(135deg, rgba(255, 105, 180, 0.1) 0%, rgba(255, 192, 203, 0.1) 100%);
          border-radius: 16px;
          padding: 1rem 1.5rem;
          margin-bottom: 2rem;
          border: 1px solid rgba(255, 182, 193, 0.3);
          backdrop-filter: blur(5px);
        }
        
        .guest-banner-content {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }
        
        .guest-icon {
          font-size: 1.5rem;
          animation: pulse 2s infinite;
        }
        
        .guest-text {
          flex: 1;
          color: #d63384;
          font-size: 0.95rem;
          margin: 0;
        }
        
        .guest-login-btn {
          background: linear-gradient(135deg, #ff69b4, #d63384);
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 500;
        }
        
        .guest-login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 105, 180, 0.3);
        }
        
        @media (max-width: 768px) {
          .guest-banner-content {
            flex-direction: column;
            text-align: center;
          }
          
          .guest-text {
            width: 100%;
          }
        }
          min-height: 100vh;
          padding-bottom: 80px; /* 为底部导航栏留出空间 */
          background: linear-gradient(135deg, #fff0f8 0%, #f0f8ff 100%);
          position: relative;
          overflow-x: hidden;
        }
        
        .home-layout::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: 
            radial-gradient(circle at 20% 20%, rgba(255, 105, 180, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(255, 192, 203, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 40% 60%, rgba(255, 218, 185, 0.05) 0%, transparent 50%);
          pointer-events: none;
          z-index: -1;
        }
        
        .home-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 1.5rem 2rem;
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 2.5rem;
          min-height: calc(100vh - 80px);
        }
        
        .main-content {
          padding-top: 1rem;
        }
        
        .welcome-banner {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 240, 248, 0.9) 100%);
          border-radius: 20px;
          padding: 2rem;
          margin-bottom: 2rem;
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 182, 193, 0.3);
          box-shadow: 0 8px 32px rgba(255, 105, 180, 0.1);
        }
        
        .banner-content {
          text-align: center;
          position: relative;
          z-index: 2;
        }
        
        .banner-title {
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
        
        .title-icon:nth-child(2) {
          animation-delay: 0.3s;
        }
        
        .banner-subtitle {
          color: #666;
          font-size: 1rem;
          margin: 0;
        }
        
        .banner-decoration {
          position: absolute;
          top: 0;
          right: 0;
          padding: 1rem;
          z-index: 1;
        }
        
        .deco-icon {
          font-size: 1.2rem;
          margin: 0 0.25rem;
          animation: float 3s ease-in-out infinite;
        }
        
        .deco-icon:nth-child(2) {
          animation-delay: 0.5s;
        }
        
        .deco-icon:nth-child(3) {
          animation-delay: 1s;
        }
        
        .posts-container {
          min-height: 400px;
        }
        
        .posts-grid {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 300px;
          gap: 1rem;
        }
        
        .loading-text {
          color: #666;
          font-size: 1rem;
        }
        
        .load-more-container {
          text-align: center;
          margin-top: 2rem;
        }
        
        .load-more-btn {
          background: linear-gradient(135deg, #ff69b4, #d63384);
          color: white;
          border: none;
          padding: 0.75rem 2rem;
          border-radius: 25px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: 0 4px 15px rgba(255, 105, 180, 0.3);
        }
        
        .load-more-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(255, 105, 180, 0.4);
        }
        
        .load-more-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .btn-icon {
          font-size: 1rem;
        }
        
        .end-message {
          text-align: center;
          padding: 2rem;
          color: #999;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        
        .end-icon {
          font-size: 1rem;
          animation: pulse 2s infinite;
        }
        
        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          background: rgba(255, 255, 255, 0.8);
          border-radius: 20px;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 182, 193, 0.3);
          margin: 2rem 0;
        }
        
        .empty-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
          animation: float 3s ease-in-out infinite;
        }
        
        .empty-title {
          font-size: 1.5rem;
          color: #333;
          margin-bottom: 0.5rem;
        }
        
        .empty-desc {
          color: #666;
          margin-bottom: 2rem;
        }
        
        .empty-btn {
          background: linear-gradient(135deg, #ff69b4, #d63384);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 20px;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: 0 4px 15px rgba(255, 105, 180, 0.3);
        }
        
        .empty-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(255, 105, 180, 0.4);
        }
        
        .category-sidebar {
          position: sticky;
          top: 2rem;
          height: fit-content;
          align-self: flex-start;
        }
        
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
          60% {
            transform: translateY(-5px);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        
        /* 响应式设计 */
        @media (max-width: 768px) {
          .home-container {
            grid-template-columns: 1fr;
            gap: 1.5rem;
            padding: 1rem;
          }
          
          .category-sidebar {
            position: static;
            order: -1;
            max-width: 100%;
          }
          
          .welcome-banner {
            padding: 1.5rem;
            margin-bottom: 1.5rem;
          }
          
          .banner-title {
            font-size: 1.5rem;
            flex-wrap: wrap;
          }
          
          .banner-subtitle {
            font-size: 0.875rem;
          }
          
          .posts-grid {
            gap: 1rem;
          }
        }
        
        @media (max-width: 480px) {
          .welcome-banner {
            padding: 1rem;
          }
          
          .banner-title {
            font-size: 1.25rem;
          }
          
          .load-more-btn {
            padding: 0.625rem 1.5rem;
            font-size: 0.875rem;
          }
          
          .empty-state {
            padding: 3rem 1rem;
          }
          
          .empty-icon {
            font-size: 3rem;
          }
          
          .empty-title {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </div>
  );
}