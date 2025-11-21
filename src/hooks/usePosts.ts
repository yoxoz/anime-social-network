/**
 * 帖子数据管理Hook
 * 功能：管理帖子的获取、创建、更新、删除等操作
 */

'use client';

import { useState, useCallback } from 'react';
import { API_ENDPOINTS } from '@/utils/constants';

interface Post {
  id: string;
  title: string;
  content: string;
  images?: string[];
  author: {
    id: string;
    username: string;
    avatar: string;
  };
  likes: number;
  comments: number;
  createdAt: string;
  updatedAt: string;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface PostsState {
  posts: Post[];
  pagination: PaginationInfo;
  isLoading: boolean;
  error: string | null;
}

export function usePosts() {
  const [postsState, setPostsState] = useState<PostsState>({
    posts: [],
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      hasNext: false,
      hasPrev: false
    },
    isLoading: false,
    error: null
  });

  // 获取帖子列表
  const fetchPosts = useCallback(async (page: number = 1, limit: number = 10) => {
    try {
      setPostsState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await fetch(`${API_ENDPOINTS.POSTS}?page=${page}&limit=${limit}`);
      
      if (response.ok) {
        const data = await response.json();
        
        setPostsState({
          posts: data.posts,
          pagination: {
            page: data.pagination.page,
            limit: data.pagination.limit,
            total: data.pagination.total,
            hasNext: data.pagination.page * data.pagination.limit < data.pagination.total,
            hasPrev: data.pagination.page > 1
          },
          isLoading: false,
          error: null
        });
        
        return { success: true };
      } else {
        const errorData = await response.json();
        setPostsState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: errorData.error || '获取帖子失败' 
        }));
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      setPostsState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: '网络错误' 
      }));
      return { success: false, error: '网络错误' };
    }
  }, []);

  // 创建新帖子
  const createPost = useCallback(async (postData: {
    title: string;
    content: string;
    images?: string[];
  }) => {
    try {
      setPostsState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await fetch(API_ENDPOINTS.CREATE_POST, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      if (response.ok) {
        const data = await response.json();
        
        // 将新帖子添加到列表开头
        setPostsState(prev => ({
          ...prev,
          posts: [data.post, ...prev.posts],
          pagination: {
            ...prev.pagination,
            total: prev.pagination.total + 1
          },
          isLoading: false
        }));
        
        return { success: true, post: data.post };
      } else {
        const errorData = await response.json();
        setPostsState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: errorData.error || '创建帖子失败' 
        }));
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      setPostsState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: '网络错误' 
      }));
      return { success: false, error: '网络错误' };
    }
  }, []);

  // 更新帖子
  const updatePost = useCallback(async (postId: string, updateData: {
    title?: string;
    content?: string;
    images?: string[];
  }) => {
    try {
      setPostsState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await fetch(`${API_ENDPOINTS.POSTS}/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const data = await response.json();
        
        // 更新帖子列表中的对应帖子
        setPostsState(prev => ({
          ...prev,
          posts: prev.posts.map(post => 
            post.id === postId ? { ...post, ...data.post } : post
          ),
          isLoading: false
        }));
        
        return { success: true, post: data.post };
      } else {
        const errorData = await response.json();
        setPostsState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: errorData.error || '更新帖子失败' 
        }));
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      setPostsState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: '网络错误' 
      }));
      return { success: false, error: '网络错误' };
    }
  }, []);

  // 删除帖子
  const deletePost = useCallback(async (postId: string) => {
    try {
      setPostsState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await fetch(`${API_ENDPOINTS.POSTS}/${postId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // 从帖子列表中移除
        setPostsState(prev => ({
          ...prev,
          posts: prev.posts.filter(post => post.id !== postId),
          pagination: {
            ...prev.pagination,
            total: Math.max(0, prev.pagination.total - 1)
          },
          isLoading: false
        }));
        
        return { success: true };
      } else {
        const errorData = await response.json();
        setPostsState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: errorData.error || '删除帖子失败' 
        }));
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      setPostsState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: '网络错误' 
      }));
      return { success: false, error: '网络错误' };
    }
  }, []);

  // 清空错误信息
  const clearError = useCallback(() => {
    setPostsState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...postsState,
    fetchPosts,
    createPost,
    updatePost,
    deletePost,
    clearError
  };
}