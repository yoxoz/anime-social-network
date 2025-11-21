/**
 * 认证状态管理Hook
 * 功能：管理用户认证状态，提供登录、注册、登出等功能
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { API_ENDPOINTS } from '@/utils/constants';
import { AuthService } from '@/lib/auth';

interface User {
  id: string;
  uu: string;
  qq: string;
  nickname: string;
  avatar: string;
  level: number;
  identity: string;
  created_at: string;
  updated_at: string;
  last_login_at?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface LoginData {
  uu: string;
  password: string;
}

interface RegisterData {
  qq: string;
  password: string;
  nickname: string;
  inviteUu?: string; // 邀请人UU号（可选）
}

interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true
  });

  // 检查本地存储中的认证状态
  const checkAuthStatus = useCallback(async () => {
    try {
      // 使用AuthService获取token
      const token = AuthService.getAccessToken();
      
      if (token) {
        // 验证token有效性
        const response = await fetch(API_ENDPOINTS.USER_PROFILE, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const userData = await response.json();
          setAuthState({
            user: userData.user,
            isAuthenticated: true,
            isLoading: false
          });
        } else {
          // Token无效，清除本地存储
          AuthService.removeAccessToken();
          AuthService.removeUserInfo();
          setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false
          });
        }
      } else {
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false
        });
      }
    } catch (error) {
      console.error('认证状态检查失败:', error);
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false
      });
    }
  }, []);

  // 用户登录
  const login = useCallback(async (loginData: LoginData): Promise<AuthResult> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      if (response.ok) {
        const data = await response.json();
        
        // 使用AuthService存储token和用户信息
        AuthService.setAccessToken(data.token);
        AuthService.setUserInfo(data.user);
        
        setAuthState({
          user: data.user,
          isAuthenticated: true,
          isLoading: false
        });
        
        return { success: true, user: data.user };
      } else {
        const errorData = await response.json();
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      console.error('[trace-id] Login error:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: error instanceof Error ? error.message : '网络连接失败' };
    }
  }, []);

  // 用户注册
  const register = useCallback(async (registerData: RegisterData): Promise<AuthResult> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const response = await fetch(API_ENDPOINTS.REGISTER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registerData),
      });

      if (response.ok) {
        const data = await response.json();
        
        // 注册成功后自动登录
        AuthService.setAccessToken(data.token);
        AuthService.setUserInfo(data.user);
        
        setAuthState({
          user: data.user,
          isAuthenticated: true,
          isLoading: false
        });
        
        return { success: true, user: data.user };
      } else {
        const errorData = await response.json();
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: '网络错误' };
    }
  }, []);

  // 用户登出
  const logout = useCallback(async () => {
    try {
      await fetch(API_ENDPOINTS.LOGOUT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error('登出请求失败:', error);
    } finally {
      // 使用AuthService清除本地存储
      AuthService.logout();
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false
      });
    }
  }, []);

  // 组件挂载时检查认证状态
  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  return {
    ...authState,
    login,
    register,
    logout,
    checkAuthStatus
  };
}