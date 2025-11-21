/**
 * 点赞按钮组件
 * 功能：处理帖子的点赞/取消点赞操作，显示点赞状态和数量
 */

'use client';

import { useState } from 'react';
import { API_ENDPOINTS } from '@/utils/constants';

interface LikeButtonProps {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  onLike?: (postId: string, liked: boolean) => void;
}

export default function LikeButton({ 
  postId, 
  initialLiked, 
  initialCount, 
  onLike 
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);

  const handleLike = async () => {
    try {
      const newLiked = !liked;
      const newCount = newLiked ? count + 1 : count - 1;
      
      // 调用API进行点赞/取消点赞
      const response = await fetch(API_ENDPOINTS.INTERACTIONS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'like',
          targetId: postId,
          targetType: 'post'
        }),
      });

      if (response.ok) {
        setLiked(newLiked);
        setCount(newCount);
        onLike?.(postId, newLiked);
      }
    } catch (error) {
      console.error('点赞操作失败:', error);
    }
  };

  return (
    <button
      onClick={handleLike}
      className={`like-button ${liked ? 'liked' : ''}`}
      aria-label={liked ? '取消点赞' : '点赞'}
    >
      <span className="like-icon">
        {liked ? '❤️' : '🤍'}
      </span>
      <span className="like-count">{count}</span>
    </button>
  );
}