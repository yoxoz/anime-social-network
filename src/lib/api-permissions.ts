/**
 * API权限管理系统
 * 处理API请求的权限验证和控制
 * 根据用户身份(identity)和等级(level)动态控制访问权限
 * 支持基于路由组的权限验证
 */

import { NextRequest } from 'next/server';
import { verifyToken } from './auth';
import { POST } from '@/app/api/blacklist/route';

/**
 * API认证结果接口
 */
export interface ApiAuthResult {
  isValid: boolean;
  user?: {
    id: string;
    uu: string;
    qq: string;
    nickname: string;
    identity: string;
    level: number;
  };
  error?: string;
}

/**
 * 权限等级常量
 */
export const PERMISSION_LEVELS = {
  GUEST: 0,        // 游客
  STAFF: 1,         // 普通用户
  HEAD: 5,          // VIP用户
  DIRECTOR: 10,   // 版主
  MINISTER: 50,       // 管理员
  NATION: 100 // 超级管理员
};

/**
 * 用户身份常量
 */
export const USER_IDENTITIES = {
  GUEST: '游客',
  USER: 'UU的宝宝',
  COP: '小警官',
  AGENT: '代理',
  ADMIN: '委员'
};

/**
 * 路由组常量
 * 定义不同的路由组，便于权限管理
 */
export const ROUTE_GROUPS = {
  POST: 'post',
  BLACKLIST: 'blacklist',
  // 公开路由 - 所有人都可以访问
  PUBLIC: 'public',
  // 认证路由 - 需要登录但不需要特殊权限
  AUTHENTICATED: 'authenticated',
  // 管理员路由 - 管理员可以访问
  ADMIN: 'admin',
  // 自定义路由组
  CUSTOM: 'custom'
};

/**
 * 路由模式与路由组的映射
 * 定义哪些路由模式属于哪个路由组
 * 支持通配符 * 和参数 :param
 */
export const ROUTE_PATTERNS: Record<string, string[]> = {
  [ROUTE_GROUPS.POST]: [
    '/api/posts',
    '/api/posts/*',  // 所有帖子相关路由
  ],
  [ROUTE_GROUPS.BLACKLIST]: [
    '/api/blacklist',
    '/api/blacklist/*'
  ],
  [ROUTE_GROUPS.ADMIN]: [
    '/api/posts',
    '/api/posts/*',  // 所有帖子相关路由
    '/api/admin/*',
    '/api/system/*',
    '/api/users',
    '/api/users/*',
    '/api/blacklist',
    '/api/blacklist/*'
  ],
  [ROUTE_GROUPS.PUBLIC]: [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/user',
    '/api/auth/forgot-password',
  ],
  [ROUTE_GROUPS.AUTHENTICATED]: [
    '/api/user/profile',
    '/api/user/settings',
    '/api/user/logout',
    '/api/auth/refresh',
    '/api/auth/user',
    '/api/user/*'
  ]
};


/**
 * 路由组权限映射
 * 定义每个身份可以访问的路由组
 */
export const ROUTE_GROUP_PERMISSIONS: Record<string, string[]> = {
  [USER_IDENTITIES.GUEST]: [
    ROUTE_GROUPS.PUBLIC
  ],

  [USER_IDENTITIES.USER]: [
    ROUTE_GROUPS.PUBLIC,
    ROUTE_GROUPS.AUTHENTICATED,
  ],
  [USER_IDENTITIES.COP]: [
    ROUTE_GROUPS.PUBLIC,
    ROUTE_GROUPS.AUTHENTICATED,
    ROUTE_GROUPS.BLACKLIST
  ],
  [USER_IDENTITIES.AGENT]: [
    ROUTE_GROUPS.PUBLIC,
    ROUTE_GROUPS.AUTHENTICATED,
    ROUTE_GROUPS.POST
  ],
  [USER_IDENTITIES.ADMIN]: [
    ROUTE_GROUPS.PUBLIC,
    ROUTE_GROUPS.AUTHENTICATED,
    ROUTE_GROUPS.ADMIN
  ]
};

/**
 * 自定义路由权限规则
 * 可以根据需要添加特殊的路由权限规则
 */
export interface CustomRouteRule {
  pattern: string;
  identities: string[];
  levels?: number[];
  customCheck?: (authResult: ApiAuthResult, request: NextRequest) => boolean;
}

/**
 * API权限验证类
 */
export class ApiPermissions {
  /**
   * 验证请求中的token并获取用户信息
   * @param request Next.js请求对象
   * @returns 认证结果，包含用户信息和权限状态
   */
  static async validateRequest(request: NextRequest): Promise<ApiAuthResult> {
    try {
      // 从请求头中获取token
      const authHeader = request.headers.get('Authorization');
      let token: string | null = null;
      
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
      
      // 如果请求头中没有token，尝试从cookie中获取
      if (!token) {
        token = request.cookies.get('auth_token')?.value || null;
      }
      
      // 如果没有token，返回未认证
      if (!token) {
        return {
          isValid: false,
          error: '未提供认证令牌'
        };
      }
      
      // 验证token并获取用户信息
      const decoded = verifyToken(token);
      
      if (!decoded) {
        return {
          isValid: false,
          error: '认证令牌无效或已过期'
        };
      }
      
      // 构建用户信息对象
      const user = {
        id: decoded.userId || decoded.id || '',
        uu: decoded.uu || '',
        qq: decoded.qq || '',
        nickname: decoded.nickname || '',
        identity: decoded.identity || USER_IDENTITIES.USER,
        level: decoded.level || PERMISSION_LEVELS.GUEST
      };
      
      return {
        isValid: true,
        user
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      console.error('[API Permissions] 验证请求失败:', errorMessage);
      return {
        isValid: false,
        error: '认证验证失败'
      };
    }
  }
  /**
   * 检查用户是否可以访问指定路由
   * @param authResult 认证结果
   * @param routePath 路由路径
   * @param customRules 自定义路由规则（可选）
   * @returns 是否可以访问路由
   */
  static canAccessRoute(
    authResult: ApiAuthResult, 
    routePath: string,
    customRules?: CustomRouteRule[]
  ): boolean {
    // 如果认证无效，只能访问公开路由
    if (!authResult.isValid || !authResult.user) {
      return this.isRouteInGroup(routePath, ROUTE_GROUPS.PUBLIC);
    }
    
    const userIdentity = authResult.user.identity;
    
    // 检查自定义路由规则
    if (customRules) {
      for (const rule of customRules) {
        if (this.matchRoutePattern(routePath, rule.pattern)) {
          // 检查身份是否匹配
          if (!rule.identities.includes(userIdentity)) {
            return false;
          }
          
          // 检查等级是否匹配（如果指定了等级要求）
          if (rule.levels && !rule.levels.includes(authResult.user.level)) {
            return false;
          }
          
          // 执行自定义检查（如果指定了自定义检查函数）
          if (rule.customCheck && !rule.customCheck(authResult, null as any)) {
            return false;
          }
          
          // 所有检查通过，允许访问
          return true;
        }
      }
    }
    
    // 获取用户可访问的路由组
    const allowedGroups = ROUTE_GROUP_PERMISSIONS[userIdentity] || [];
    
    // 检查路由是否属于用户可访问的任何路由组
    for (const group of allowedGroups) {
      if (this.isRouteInGroup(routePath, group)) {
        return true;
      }
    }
    
    // 默认拒绝访问
    return false;
  }
  
  /**
   * 检查路由是否属于指定的路由组
   * @param routePath 路由路径
   * @param routeGroup 路由组
   * @returns 是否属于指定路由组
   */
  static isRouteInGroup(routePath: string, routeGroup: string): boolean {
    const patterns = ROUTE_PATTERNS[routeGroup] || [];
    
    for (const pattern of patterns) {
      if (this.matchRoutePattern(routePath, pattern)) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * 匹配路由模式
   * 支持通配符 * 和参数 :param
   * @param routePath 实际路由路径
   * @param pattern 路由模式
   * @returns 是否匹配
   */
  static matchRoutePattern(routePath: string, pattern: string): boolean {
    // 将路由模式转换为正则表达式
    // 替换通配符 * 为 .*
    let regexPattern = pattern.replace(/\*/g, '.*');
    // 替换参数 :param 为 ([^/]+)
    regexPattern = regexPattern.replace(/:([^/]+)/g, '([^/]+)');
    // 确保完全匹配
    regexPattern = `^${regexPattern}$`;
    
    try {
      const regex = new RegExp(regexPattern);
      return regex.test(routePath);
    } catch (error) {
      console.error('[API Permissions] 路由模式匹配失败:', error);
      return false;
    }
  }
  
  /**
   * 获取用户可访问的路由组
   * @param authResult 认证结果
   * @returns 可访问的路由组列表
   */
  static getUserAccessibleRouteGroups(authResult: ApiAuthResult): string[] {
    if (!authResult.isValid || !authResult.user) {
      return [ROUTE_GROUPS.PUBLIC];
    }
    
    return ROUTE_GROUP_PERMISSIONS[authResult.user.identity] || [ROUTE_GROUPS.PUBLIC];
  }
}

/**
 * 创建未认证响应
 * @param message 错误消息
 * @returns NextResponse对象
 */
export function createUnauthorizedResponse(message: string = '请先登录') {
  return new Response(
    JSON.stringify({ success: false, error: message }),
    {
      status: 401,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}

/**
 * 创建权限不足响应
 * @param message 错误消息
 * @returns NextResponse对象
 */
export function createForbiddenResponse(message: string = '权限不足') {
  return new Response(
    JSON.stringify({ success: false, error: message }),
    {
      status: 403,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}

/**
 * 创建成功响应
 * @param data 响应数据
 * @returns NextResponse对象
 */
export function createSuccessResponse(data: any) {
  return new Response(
    JSON.stringify({ success: true, ...data }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}

/**
 * 创建错误响应
 * @param message 错误消息
 * @param status HTTP状态码
 * @returns NextResponse对象
 */
export function createErrorResponse(message: string, status: number = 500) {
  return new Response(
    JSON.stringify({ success: false, error: message }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}