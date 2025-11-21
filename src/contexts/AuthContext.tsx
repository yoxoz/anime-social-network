'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { STORAGE_KEYS, API_ENDPOINTS } from '@/utils/constants';

// 用户信息接口
export interface User {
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

// 认证上下文接口
interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (uu: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

// 注册数据接口
export interface RegisterData {
  qq: string;
  password: string;
  nickname: string;
  inviteUu?: string; // 邀请人UU号（可选）
}

// 创建认证上下文
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * 认证上下文提供者组件
 * 管理用户认证状态和提供认证相关功能
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 初始化认证状态
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // 从本地存储获取访问令牌
        const storedToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        if (storedToken) {
          setToken(storedToken);
          
          // 验证令牌并获取用户信息
          const response = await fetch(API_ENDPOINTS.USER_PROFILE, {
            headers: {
              'Authorization': `Bearer ${storedToken}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
          } else {
            // 令牌无效，清除本地存储
            localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
            setToken(null);
          }
        }
      } catch (error) {
        console.error('初始化认证失败:', error);
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * 用户登录函数
   * @param uu UU号
   * @param password 密码
   * @returns 登录是否成功
   */
  const login = async (uu: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uu, password }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // 保存访问令牌到本地存储
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.token);
        setToken(data.token);
        setUser(data.user);
        
        return true;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || '登录失败');
      }
    } catch (error) {
      console.error('登录失败:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 用户注册函数
   * @param userData 注册数据
   * @returns 注册是否成功
   */
  const register = async (userData: RegisterData): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const response = await fetch(API_ENDPOINTS.REGISTER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const data = await response.json();
        
        // 保存访问令牌到本地存储
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.token);
        setToken(data.token);
        setUser(data.user);
        
        return true;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || '注册失败');
      }
    } catch (error) {
      console.error('注册失败:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 用户登出函数
   */
  const logout = async () => {
    try {
      if (token) {
        // 调用登出API
        await fetch(API_ENDPOINTS.LOGOUT, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error('登出失败:', error);
    } finally {
      // 清除本地状态
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      setToken(null);
      setUser(null);
    }
  };

  /**
   * 更新用户信息函数
   * @param userData 要更新的用户数据
   */
  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * 使用认证上下文的钩子
 * @returns 认证上下文值
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth必须在AuthProvider内部使用');
  }
  return context;
}