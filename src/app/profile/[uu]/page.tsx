/**
 * 用户主页 - 查看他人页面
 * 路径：/profile/[username]
 * 功能：显示用户个人信息、发布的帖子、收藏等内容，支持查看自己和他人的差异化展示
 */

'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface UserProfilePageProps {
  params: Promise<{
    uu: string;
  }>;
}

interface UserData {
  id: string;
  uu: string;           // UU号，唯一标识
  qq: string;           // QQ号
  nickname: string;     // 昵称
  username?: string;    // 用户名
  avatar: string;       // 头像URL
  level: number;        // 用户等级
  identity: string;     // 用户身份
  created_at: string;   // 创建时间
  updated_at: string;   // 更新时间
  last_login_at?: string; // 最后登录时间
  isFollowing?: boolean; // 当前用户是否关注此用户
  followers?: any[];    // 粉丝列表
  following?: any[];    // 关注列表
  postsCount?: number;  // 帖子数量
}

interface Post {
  id: string;
  user_id: string;      // 用户ID
  uu: string;           // 用户UU号
  title?: string;       // 帖子标题
  content: string;      // 帖子内容
  images: string[];     // 图片URL数组
  class: string;        // 帖子分类
  value: number;       // 帖子价值
  comments_count: number; // 评论数
  favorites_count: number; // 收藏数
  owner_count: number;  // 拥有者数量统计
  created_at: string;   // 创建时间
  isLiked?: boolean;    // 当前用户是否点赞
  likes?: number;       // 点赞数
}

export default function UserProfilePage({ params }: UserProfilePageProps) {
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState<UserData | null>({ id: '', uu: '', qq: '', nickname: '', avatar: '', level: 0, identity: '', created_at: '', updated_at: '', postsCount: 0 });
  const [posts, setPosts] = useState<Post[]>([]);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'favorites' | 'followers' | 'following'>('posts');
  const [loading, setLoading] = useState(true);

  // 解析参数并检查是否是自己
  useEffect(() => {
    const resolveParams = async () => {
      try {
        setLoading(true);
        const { uu } = await params;
        const ownProfile = currentUser?.uu === uu;
        setIsOwnProfile(ownProfile);
        
        // 模拟获取用户数据 - 与数据库users表结构一致
        const mockUserData: UserData = {
          id: '1',
          uu: ownProfile ? '10001' : `1000${Math.floor(Math.random() * 9) + 1}`,
          qq: ownProfile ? '123456789' : `${Math.floor(Math.random() * 900000000) + 100000000}`,
          nickname: username,
          avatar: '/default-avatar.svg',
          level: ownProfile ? 10 : Math.floor(Math.random() * 10) + 1,
          identity: ownProfile ? 'admin' : 'user',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-15T10:30:25Z',
          last_login_at: '2024-01-15T10:30:25Z',
          followers: ownProfile ? 156 : 123,
          following: ownProfile ? 89 : 45,
          postsCount: ownProfile ? 34 : 67,
          isFollowing: !ownProfile && Math.random() > 0.5 // 随机模拟关注状态
        };
        
        // 模拟获取帖子数据 - 与数据库posts表结构一致
        const mockPosts: Post[] = Array.from({ length: ownProfile ? 6 : 4 }, (_, i) => ({
          id: (i + 1).toString(),
          user_id: '1',
          uu: mockUserData.uu,
          title: ownProfile ? `我的第${i + 1}篇帖子` : `${mockUserData.nickname || '用户'}的第${i + 1}篇分享`,
          content: ownProfile 
            ? `这是我的第${i + 1}篇帖子，只有我自己能看到完整的编辑选项哦~ 💖`
            : `这是${mockUserData.nickname || '用户'}分享的第${i + 1}篇内容，欢迎大家点赞评论！ 🌸`,
          images: [`/posts/post-${i + 1}-1.jpg`, `/posts/post-${i + 1}-2.jpg`],
          class: ['general', 'travel', 'study', 'food'][i % 4],
          value: Math.floor(Math.random() * 20) + 5,
          comments_count: Math.floor(Math.random() * 20),
          favorites_count: Math.floor(Math.random() * 100),
          owner_count: Math.floor(Math.random() * 20) + 1,
          created_at: new Date(Date.now() - i * 86400000).toISOString(),
          isLiked: Math.random() > 0.7,
          likes: Math.floor(Math.random() * 100) + 1
        }));
        
        setProfileUser({
          ...mockUserData,
          postsCount: mockPosts.length
        });
        setPosts(mockPosts);
      } catch (error) {
        console.error('加载用户数据失败:', error);
      } finally {
        setLoading(false);
      }
    };
    
    resolveParams();
  }, [params, currentUser]);

  // 处理关注/取消关注
  const handleFollow = async () => {
    if (!profileUser) return;
    
    // 模拟关注操作
    setProfileUser(prev => prev ? { ...prev, isFollowing: !prev.isFollowing } : null);
    
    // 在实际应用中这里应该调用API
    console.log(profileUser.isFollowing ? '取消关注' : '关注', profileUser.username);
  };

  // 处理点赞
  const handleLike = (postId: string) => {
    setPosts(prevPosts => 
      prevPosts.map(post => 
        post.id === postId 
          ? { ...post, likes: post.isLiked ? post.likes - 1 : post.likes + 1, isLiked: !post.isLiked }
          : post
      )
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-pink-600 font-medium">加载中... 🌸</p>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">用户不存在</h2>
          <p className="text-gray-600 mb-4">这个用户可能已经离开了...</p>
          <Link href="/feed" className="px-6 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 p-4">
      {/* 用户信息卡片 */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-pink-200">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="relative">
            <img 
              src={profileUser.avatar} 
              alt={profileUser.nickname}
              className="w-24 h-24 rounded-full border-4 border-pink-300 shadow-lg"
            />
            <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-pink-400 to-purple-500 text-white text-xs px-2 py-1 rounded-full">
              Lv.{profileUser.level}
            </div>
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              {profileUser.nickname}
              {isOwnProfile && (
                <span className="ml-2 text-sm bg-gradient-to-r from-pink-400 to-purple-500 text-white px-2 py-1 rounded-full">
                  我的主页
                </span>
              )}
            </h1>
            
            <p className="text-gray-600 mb-2">UU号: {profileUser.uu}</p>
            <p className="text-gray-600 mb-2">身份: {profileUser.identity === 'admin' ? '管理员' : profileUser.identity === 'vip' ? 'VIP用户' : '普通用户'}</p>
            <p className="text-gray-600 mb-4">注册时间: {new Date(profileUser.created_at).toLocaleDateString('zh-CN')}</p>
            
            <div className="flex justify-center md:justify-start gap-6 text-sm text-gray-500">
              <div className="text-center">
                <div className="font-bold text-gray-800">{profileUser.postsCount}</div>
                <div>帖子</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-gray-800">{profileUser.followers}</div>
                <div>粉丝</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-gray-800">{profileUser.following}</div>
                <div>关注</div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            {isOwnProfile ? (
              <button className="bg-gradient-to-r from-pink-400 to-purple-500 text-white px-6 py-2 rounded-full hover:from-pink-500 hover:to-purple-600 transition-all shadow-lg">
                编辑资料
              </button>
            ) : (
              <>
                <button 
                  className={`px-6 py-2 rounded-full transition-all shadow-lg ${
                    profileUser.isFollowing 
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                      : 'bg-gradient-to-r from-pink-400 to-purple-500 text-white hover:from-pink-500 hover:to-purple-600'
                  }`}
                  onClick={handleFollow}
                >
                  {profileUser.isFollowing ? '已关注' : '关注'}
                </button>
                <button className="bg-white border border-pink-300 text-pink-500 px-6 py-2 rounded-full hover:bg-pink-50 transition-all shadow-lg">
                  私信
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-4 mb-4 border border-white/50">
        <nav className="flex flex-wrap justify-center gap-2">
          {[
            { key: 'posts', label: '帖子', icon: '📝' },
            { key: 'favorites', label: '收藏', icon: '❤️' },
            { key: 'followers', label: '粉丝', icon: '👥' },
            { key: 'following', label: '关注', icon: '👀' }
          ].map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 min-w-[80px] ${
                activeTab === key 
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg' 
                  : 'text-gray-600 hover:bg-pink-50'
              }`}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* 内容区域 - 根据是否是自己显示不同内容 */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/50">
        {isOwnProfile ? (
          // 自己页面的专属内容
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-pink-600 flex items-center">
              <span className="mr-2">🌟</span>我的专属功能
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg border border-pink-100">
                <h4 className="font-medium text-pink-700 flex items-center">
                  <span className="mr-2">📝</span>草稿箱
                </h4>
                <p className="text-sm text-gray-600 mt-1">您有 3 篇草稿待发布</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg border border-pink-100">
                <h4 className="font-medium text-pink-700 flex items-center">
                  <span className="mr-2">🔒</span>隐私设置
                </h4>
                <p className="text-sm text-gray-600 mt-1">管理您的隐私选项</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg border border-pink-100">
                <h4 className="font-medium text-pink-700 flex items-center">
                  <span className="mr-2">📊</span>数据统计
                </h4>
                <p className="text-sm text-gray-600 mt-1">查看您的互动数据</p>
              </div>
            </div>
          </div>
        ) : (
          // 他人页面的公开内容提示
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center text-yellow-700">
              <span className="text-lg mr-2">👀</span>
              <p className="text-sm">您正在查看 {profileUser.username} 的公开页面</p>
            </div>
          </div>
        )}
        
        {/* 公共内容区域 */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
            <span className="mr-2">
              {activeTab === 'posts' ? '📝' :
               activeTab === 'favorites' ? '❤️' :
               activeTab === 'followers' ? '👥' : '👀'}
            </span>
            {activeTab === 'posts' ? '最新帖子' : 
             activeTab === 'favorites' ? '收藏内容' :
             activeTab === 'followers' ? '粉丝列表' : '关注列表'}
            <span className="ml-2 text-pink-500 text-sm bg-pink-100 px-2 py-1 rounded-full">
              {activeTab === 'posts' ? posts.length : 
               activeTab === 'favorites' ? '12' :
               activeTab === 'followers' ? profileUser.followers : profileUser.following}
            </span>
          </h3>
          
          {/* 帖子列表 */}
          {activeTab === 'posts' && (
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="p-4 bg-white/50 rounded-lg border border-gray-100 hover:border-pink-200 transition-colors">
                  <div className="flex items-start space-x-3">
                    <img 
                      src={profileUser.avatar} 
                      alt={profileUser.username}
                      className="w-10 h-10 rounded-full border-2 border-pink-200"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-medium text-gray-800">{profileUser.username}</span>
                        <span className="text-gray-400 text-sm">•</span>
                        <span className="text-gray-500 text-sm">
                          {new Date(post.created_at).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-3">{post.content}</p>
                      <div className="flex items-center space-x-4 text-gray-500">
                        <button 
                          onClick={() => handleLike(post.id)}
                          className={`flex items-center space-x-1 transition-colors ${
                            post.isLiked ? 'text-pink-500' : 'hover:text-pink-500'
                          }`}
                        >
                          <span>{post.isLiked ? '❤️' : '🤍'}</span>
                          <span>{post.favorites_count}</span>
                        </button>
                        <button className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                          <span>💬</span>
                          <span>{post.comments_count}</span>
                        </button>
                        <div className="flex items-center space-x-1">
                          <span>💰</span>
                          <span>{post.value}</span>
                        </div>
                        {isOwnProfile && (
                          <div className="flex gap-2">
                            <button className="text-gray-400 hover:text-pink-500 transition-colors">
                              编辑
                            </button>
                            <button className="text-gray-400 hover:text-red-500 transition-colors">
                              删除
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* 其他标签页的占位内容 */}
          {activeTab !== 'posts' && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-4">
                {activeTab === 'favorites' ? '❤️' :
                 activeTab === 'followers' ? '👥' : '👀'}
              </div>
              <p>这里将显示{activeTab === 'favorites' ? '收藏内容' :
                          activeTab === 'followers' ? '粉丝列表' : '关注列表'}</p>
              <p className="text-sm mt-2">功能开发中...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}