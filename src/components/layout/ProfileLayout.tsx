/**
 * 个人中心页面布局组件
 * 功能：展示当前登录用户的个人信息、动态、收藏等内容
 * 特色：二次元可爱风格，与主页设计保持一致
 */

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import PostCard from '@/components/post/PostCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface UserPost {
  id: number;
  title: string;
  content: string;
  images: string[];
  category: string;
  likes: number;
  isLiked: boolean;
  isFavorited: boolean;
  createdAt: string;
  tags: string[];
}

interface UserStats {
  postsCount: number;
  likesCount: number;
  followersCount: number;
  followingCount: number;
}

// 模拟用户数据
const mockUserData = {
  username: '樱花少女',
  avatar: 'https://picsum.photos/100/100?random=avatar1',
  bio: '热爱二次元的普通少女，喜欢分享生活中的美好瞬间～',
  joinDate: '2024年1月加入',
  location: '上海',
  website: 'https://example.com'
};

// 模拟用户帖子数据
const mockUserPosts: UserPost[] = [
  {
    id: 1,
    title: '今日份的快乐源泉！',
    content: '今天的阳光超级好，和朋友们一起去公园拍照了！樱花真的超美的说～',
    images: [
      'https://picsum.photos/400/300?random=1',
      'https://picsum.photos/400/300?random=2'
    ],
    category: 'daily',
    likes: 128,
    isLiked: false,
    isFavorited: true,
    createdAt: '2小时前',
    tags: ['樱花', '日常', '拍照']
  },
  {
    id: 2,
    title: '周末的绘画时光',
    content: '周末在家画了一幅原创插画，灵感来源于春天的樱花雨～',
    images: [
      'https://picsum.photos/400/300?random=3'
    ],
    category: 'art',
    likes: 89,
    isLiked: true,
    isFavorited: false,
    createdAt: '1天前',
    tags: ['绘画', '原创', '樱花']
  },
  {
    id: 3,
    title: '新番推荐｜《间谍过家家》',
    content: '安妮亚太可爱了！约尔姐姐也超帅的！强烈推荐这部温馨搞笑的番剧～',
    images: [
      'https://picsum.photos/400/300?random=4'
    ],
    category: 'anime',
    likes: 156,
    isLiked: false,
    isFavorited: true,
    createdAt: '3天前',
    tags: ['间谍过家家', '推荐', '动漫']
  }
];

// 模拟用户统计数据
const mockUserStats: UserStats = {
  postsCount: 15,
  likesCount: 342,
  followersCount: 89,
  followingCount: 56
};

export default function ProfileLayout() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'posts' | 'favorites' | 'drafts'>('posts');
  const [posts, setPosts] = useState<UserPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(mockUserData);
  const [userStats, setUserStats] = useState(mockUserStats);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // 根据活跃标签加载不同数据
      if (activeTab === 'posts') {
        setPosts(mockUserPosts);
      } else if (activeTab === 'favorites') {
        // 模拟收藏的帖子数据
        setPosts(mockUserPosts.filter(post => post.isFavorited));
      } else {
        // 模拟草稿数据
        setPosts([]); // 草稿为空
      }
      
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setLoading(false);
    }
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

  const handleTabChange = (tab: 'posts' | 'favorites' | 'drafts') => {
    setActiveTab(tab);
    setLoading(true);
    // 模拟标签切换时的数据加载
    setTimeout(() => {
      loadUserData();
    }, 300);
  };

  return (
    <div className="profile-layout">
      {/* 用户信息头部 */}
      <motion.div
        className="profile-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="header-content">
          <div className="avatar-section">
            <motion.img
              src={userData.avatar}
              alt={userData.username}
              className="user-avatar"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            />
            <div className="avatar-decoration">
              <span className="deco-icon">🌸</span>
              <span className="deco-icon">✨</span>
            </div>
          </div>
          
          <div className="user-info">
            <h1 className="username">{userData.username}</h1>
            <p className="user-bio">{userData.bio}</p>
            <div className="user-meta">
              <span className="meta-item">📍 {userData.location}</span>
              <span className="meta-item">📅 {userData.joinDate}</span>
              {userData.website && (
                <a href={userData.website} className="meta-item link">
                  🌐 个人网站
                </a>
              )}
            </div>
          </div>
          
          <motion.button
            className="edit-profile-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="btn-icon">✏️</span>
            编辑资料
          </motion.button>
        </div>
        
        {/* 用户统计数据 */}
        <motion.div
          className="stats-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">{userStats.postsCount}</span>
              <span className="stat-label">动态</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{userStats.likesCount}</span>
              <span className="stat-label">获赞</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{userStats.followersCount}</span>
              <span className="stat-label">粉丝</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{userStats.followingCount}</span>
              <span className="stat-label">关注</span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* 内容标签页 */}
      <div className="content-tabs">
        <div className="tabs-container">
          <button
            className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => handleTabChange('posts')}
          >
            <span className="tab-icon">📝</span>
            我的动态
          </button>
          <button
            className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => handleTabChange('favorites')}
          >
            <span className="tab-icon">❤️</span>
            我的收藏
          </button>
          <button
            className={`tab-btn ${activeTab === 'drafts' ? 'active' : ''}`}
            onClick={() => handleTabChange('drafts')}
          >
            <span className="tab-icon">📄</span>
            草稿箱
          </button>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="profile-content">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="loading-container"
            >
              <LoadingSpinner size="lg" />
              <p className="loading-text">
                {activeTab === 'posts' && '正在加载动态...'}
                {activeTab === 'favorites' && '正在加载收藏...'}
                {activeTab === 'drafts' && '正在加载草稿...'}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="posts-container"
            >
              {posts.length > 0 ? (
                <div className="posts-grid">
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
                        post={{
                          ...post,
                          author: {
                            id: typeof user?.id === 'number' ? user.id : 0,
                            username: userData.username,
                            avatar: userData.avatar
                          }
                        }}
                        onLike={() => handleLike(post.id)}
                        onFavorite={() => handleFavorite(post.id)}
                        // 个人中心不显示作者信息
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div
                  className="empty-state"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="empty-icon">
                    {activeTab === 'posts' && '📝'}
                    {activeTab === 'favorites' && '❤️'}
                    {activeTab === 'drafts' && '📄'}
                  </div>
                  <h3 className="empty-title">
                    {activeTab === 'posts' && '还没有发布动态'}
                    {activeTab === 'favorites' && '还没有收藏内容'}
                    {activeTab === 'drafts' && '草稿箱空空如也'}
                  </h3>
                  <p className="empty-desc">
                    {activeTab === 'posts' && '快来分享你的第一个动态吧～'}
                    {activeTab === 'favorites' && '发现喜欢的内容记得收藏哦～'}
                    {activeTab === 'drafts' && '开始创作你的第一个作品吧～'}
                  </p>
                  <motion.button
                    className="empty-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="btn-icon">✨</span>
                    {activeTab === 'posts' && '发布动态'}
                    {activeTab === 'favorites' && '去发现'}
                    {activeTab === 'drafts' && '开始创作'}
                    <span className="btn-icon">✨</span>
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .profile-layout {
          min-height: 100vh;
          padding: 1.5rem 2rem;
          background: linear-gradient(135deg, #fff0f8 0%, #f0f8ff 100%);
          position: relative;
        }
        
        .profile-layout::before {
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
        
        .profile-header {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 240, 248, 0.9) 100%);
          border-radius: 20px;
          padding: 2rem;
          margin-bottom: 2rem;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 182, 193, 0.3);
          box-shadow: 0 8px 32px rgba(255, 105, 180, 0.1);
        }
        
        .header-content {
          display: flex;
          align-items: center;
          gap: 2rem;
          margin-bottom: 1.5rem;
        }
        
        .avatar-section {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
        }
        
        .user-avatar {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          border: 3px solid #ff69b4;
          object-fit: cover;
        }
        
        .avatar-decoration {
          display: flex;
          gap: 0.25rem;
        }
        
        .deco-icon {
          font-size: 0.8rem;
          animation: float 3s ease-in-out infinite;
        }
        
        .user-info {
          flex: 1;
        }
        
        .username {
          font-size: 1.8rem;
          font-weight: 700;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }
        
        .user-bio {
          color: #666;
          font-size: 1rem;
          margin-bottom: 1rem;
          line-height: 1.5;
        }
        
        .user-meta {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }
        
        .meta-item {
          color: #888;
          font-size: 0.9rem;
        }
        
        .meta-item.link {
          color: #ff69b4;
          text-decoration: none;
          cursor: pointer;
        }
        
        .meta-item.link:hover {
          text-decoration: underline;
        }
        
        .edit-profile-btn {
          background: linear-gradient(135deg, #ff69b4, #d63384);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 20px;
          font-size: 0.9rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: 0 4px 15px rgba(255, 105, 180, 0.3);
        }
        
        .stats-section {
          border-top: 1px solid rgba(255, 182, 193, 0.3);
          padding-top: 1.5rem;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }
        
        .stat-item {
          text-align: center;
        }
        
        .stat-number {
          display: block;
          font-size: 1.5rem;
          font-weight: 700;
          color: #ff69b4;
          margin-bottom: 0.25rem;
        }
        
        .stat-label {
          font-size: 0.9rem;
          color: #666;
        }
        
        .content-tabs {
          margin-bottom: 2rem;
        }
        
        .tabs-container {
          display: flex;
          background: rgba(255, 255, 255, 0.8);
          border-radius: 15px;
          padding: 0.5rem;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 182, 193, 0.3);
        }
        
        .tab-btn {
          flex: 1;
          background: transparent;
          border: none;
          padding: 0.75rem 1rem;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          font-size: 0.95rem;
          color: #666;
        }
        
        .tab-btn.active {
          background: linear-gradient(135deg, #ff69b4, #d63384);
          color: white;
          box-shadow: 0 2px 8px rgba(255, 105, 180, 0.3);
        }
        
        .tab-btn:hover:not(.active) {
          background: rgba(255, 105, 180, 0.1);
          color: #ff69b4;
        }
        
        .tab-icon {
          font-size: 1rem;
        }
        
        .profile-content {
          min-height: 400px;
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
        
        .posts-grid {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          background: rgba(255, 255, 255, 0.8);
          border-radius: 20px;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 182, 193, 0.3);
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
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: 0 4px 15px rgba(255, 105, 180, 0.3);
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @media (max-width: 768px) {
          .profile-layout {
            padding: 1rem;
          }
          
          .header-content {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }
          
          .user-info {
            text-align: center;
          }
          
          .user-meta {
            justify-content: center;
          }
          
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
          }
          
          .tabs-container {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
}