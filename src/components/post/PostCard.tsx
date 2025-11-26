/**
 * 帖子卡片组件
 * 显示用户发布的帖子内容，支持文字、图片展示和互动功能
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Post } from '@/types/post';
import { ThumbnailWithModal } from '@/components/modals/ThumbnailWithModal';
import LikeButton from '@/components/interactions/LikeButton';
import { getCategoryColor, getCategoryLabel } from '@/utils/constants';

interface PostCardProps {
  post: Post;
  onLike?: (postId: string, liked: boolean) => void;
}

/**
 * 帖子卡片组件
 * @param post - 帖子数据
 * @param onLike - 点赞回调函数
 */
export default function PostCard({ post, onLike }: PostCardProps) {
  // 格式化时间显示
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return '刚刚';
    if (diffInMinutes < 60) return `${diffInMinutes}分钟前`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}小时前`;
    if (diffInMinutes < 43200) return `${Math.floor(diffInMinutes / 1440)}天前`;
    
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="post-card glass-morphism relative overflow-hidden rounded-2xl mb-4 transition-all duration-300 hover:scale-[1.01] anime-font">
      {/* 头部：用户信息 */}
      <div className="post-header p-3 flex items-center gap-3 border-b border-pink-50">
        <div className="user-avatar w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 to-rose-300 flex items-center justify-center text-white font-bold">
          {post.uu?.substring(0, 2) || 'UU'}
        </div>
        <div className="flex-1">
          <Link href={`/profile/${post.uu}`} className="block text-sm font-medium text-gray-800 hover:text-pink-600">
            UU号：{post.uu}
          </Link>
          <span className="text-xs text-gray-500">{formatDate(post.created_at)}</span>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="post-content p-4">
        {/* 标题（可选） */}
        {post.title && (
          <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2">{post.title}</h3>
        )}
        
        {/* 文本内容 */}
        <p className="text-gray-700 text-sm mb-3 leading-relaxed whitespace-pre-line line-clamp-5">
          {post.content}
        </p>
        
        {/* 图片内容 */}
        {post.images && post.images.length > 0 && (
          <div className="post-images mb-3">
            {post.images.length === 1 ? (
              <div className="single-image-container">
                <ThumbnailWithModal 
                  imageUrl={post.images[0]} 
                  alt={post.title || '帖子图片'} 
                  className="w-full rounded-xl"
                  thumbnailClassName="w-full h-auto max-h-64 object-cover rounded-xl"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {post.images.slice(0, 4).map((image, index) => (
                  <div key={index} className="relative group">
                    <ThumbnailWithModal 
                      imageUrl={image} 
                      alt={`图片 ${index + 1}`} 
                      className="w-full h-32"
                      thumbnailClassName="w-full h-full object-cover rounded-lg"
                    />
                    {post.images.length > 4 && index === 3 && (
                      <div className="absolute inset-0 bg-black/60 rounded-lg flex items-center justify-center text-white font-medium">
                        +{post.images.length - 4}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* 分类和价值信息（可选） */}
        {(post.class || post.value !== undefined) && (
          <div className="post-meta flex flex-wrap gap-2 mb-3">
            {post.class && (
              <span 
            className="px-2 py-1 text-xs rounded-full animate-pulse"
            style={{ 
              backgroundColor: `${getCategoryColor(post.class || '')}20`, 
              color: getCategoryColor(post.class || '')
            }}
          >
            {getCategoryLabel(post.class || '')}
          </span>
            )}
            {post.value !== undefined && (
              <span className="px-2 py-1 bg-purple-100 text-purple-600 text-xs rounded-full">
                估值：{post.value}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 互动区域 */}
      <div className="post-actions p-3 flex items-center justify-between border-t border-white/20 bg-white/30">
        <div className="left-actions flex items-center gap-4">
          <LikeButton 
            postId={post.id} 
            initialLiked={false} 
            initialCount={post.favorites_count || 0} 
            onLike={onLike}
          />
          <Link 
            href={`/post/${post.id}`} 
            className="flex items-center gap-1 text-gray-600 hover:text-pink-600 transition-colors"
          >
            <span className="text-lg">💬</span>
            <span className="text-sm">{post.comments_count || 0}</span>
          </Link>
        </div>
        
        <div className="right-actions">
          <Link 
            href={`/post/${post.id}`} 
            className="text-xs text-pink-500 hover:text-pink-700 transition-colors"
          >
            查看详情 →
          </Link>
        </div>
      </div>

      {/* 樱花装饰元素 */}
      <div className="absolute top-0 right-0 opacity-30 pointer-events-none">
        <span className="text-xl transform rotate-45">🌸</span>
      </div>

      <style jsx>{`
        /* 响应式设计 */
        @media (min-width: 768px) {
          .post-card {
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
          }
        }
        
        /* 图片悬停效果 */
        .post-images img:hover {
          filter: brightness(1.05);
          transform: scale(1.02);
          transition: all 0.3s ease;
        }
        
        /* 增强的文本内容样式 */
        .post-content p {
          font-size: 0.9rem;
        }
        
        /* 响应式图片网格调整 */
        @media (min-width: 640px) {
          .grid-cols-2 {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        
        @media (max-width: 639px) {
          .grid-cols-2 {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}