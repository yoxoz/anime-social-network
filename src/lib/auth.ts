/**
 * 认证相关工具函数
 * 处理JWT认证、用户登录状态管理等
 */

import { User } from '@/contexts/AuthContext';
import { STORAGE_KEYS } from '@/utils/constants';

/**
 * JWT认证工具类
 */
export class AuthService {
  /**
   * 存储访问令牌
   */
  static setAccessToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    }
  }

  /**
   * 获取访问令牌
   */
  static getAccessToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    }
    return null;
  }

  /**
   * 移除访问令牌
   */
  static removeAccessToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    }
  }

  /**
   * 检查用户是否已登录
   */
  static isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  /**
   * 存储用户信息
   */
  static setUserInfo(userInfo: User): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
    }
  }

  /**
   * 获取用户信息
   */
  static getUserInfo(): any {
    if (typeof window !== 'undefined') {
      const userInfo = localStorage.getItem(STORAGE_KEYS.USER_INFO);
      return userInfo ? JSON.parse(userInfo) : null;
    }
    return null;
  }

  /**
   * 移除用户信息
   */
  static removeUserInfo(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.USER_INFO);
    }
  }

  /**
   * 用户登出
   */
  static logout(): void {
    this.removeAccessToken();
    this.removeUserInfo();
  }
}

import { sign, verify } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * 生成JWT令牌
 * 设置长时间过期时间（90天）实现长时间保持登录状态
 */
export function generateToken(payload: any): string {
  return sign(payload, JWT_SECRET, { expiresIn: '90d' });
}

/**
 * 验证JWT令牌
 */
export function verifyToken(token: string): any {
  try {
    return verify(token, JWT_SECRET);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('JWT验证失败:', errorMessage);
    return null;
  }
}

/**
 * JWT工具函数
 */
export class JWTUtils {
  /**
   * 解析JWT令牌
   */
  static parseToken(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      console.error('JWT解析失败:', errorMessage);
      return null;
    }
  }

  /**
   * 检查JWT令牌是否过期
   */
  static isTokenExpired(token: string): boolean {
    const payload = this.parseToken(token);
    if (!payload || !payload.exp) return true;
    return Date.now() >= payload.exp * 1000;
  }

  /**
   * 获取令牌剩余有效时间（毫秒）
   */
  static getTokenRemainingTime(token: string): number {
    const payload = this.parseToken(token);
    if (!payload || !payload.exp) return 0;
    return payload.exp * 1000 - Date.now();
  }
}

/**
 * 认证中间件
 */
export const authMiddleware = {
  /**
   * 保护路由，需要登录才能访问
   */
  requireAuth: (callback: () => void) => {
    if (AuthService.isAuthenticated()) {
      return callback();
    } else {
      // 重定向到登录页
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      return null;
    }
  },

  /**
   * 游客路由，已登录用户不能访问
   */
  requireGuest: (callback: () => void) => {
    if (!AuthService.isAuthenticated()) {
      return callback();
    } else {
      // 重定向到首页
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
      return null;
    }
  },
};