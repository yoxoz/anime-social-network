/**
 * API权限中间件
 * 用于在API路由中应用权限控制
 * 支持基于路由组的权限验证
 */

import { NextRequest } from 'next/server';
import { 
  ApiPermissions, 
  createUnauthorizedResponse, 
  createForbiddenResponse,
  PERMISSION_LEVELS,
  USER_IDENTITIES,
  ROUTE_GROUPS,
  CustomRouteRule
} from '@/lib/api-permissions';

/**
 * 权限中间件配置接口
 */
export interface MiddlewareConfig {
  // 是否需要认证
  requireAuth?: boolean;
  // 自定义权限检查函数
  customCheck?: (authResult: any, request: NextRequest) => boolean;
  // 路由组权限验证 - 指定当前路由所属的路由组
  routeGroup?: string;
  // 自定义路由规则
  customRouteRules?: CustomRouteRule[];
  // 是否自动从请求路径中提取路由组
  autoDetectRouteGroup?: boolean;
}

/**
 * 应用权限中间件
 * @param request Next.js请求对象
 * @param config 中间件配置
 * @returns 如果权限检查失败，返回错误响应；否则返回null
 */
export async function applyPermissionMiddleware(
  request: NextRequest, 
  config: MiddlewareConfig = {}
) {
  let routePath = request.nextUrl.pathname;
  const authResult = await ApiPermissions.validateRequest(request);
  // 如果启用了自动检测路由组，检查用户是否有权限访问当前路由
  if (config.autoDetectRouteGroup) {
    if (!ApiPermissions.canAccessRoute(authResult, routePath, config.customRouteRules)) {
      return createForbiddenResponse('您没有权限访问此路由');
    }
  }
  // 如果需要认证，验证用户身份
  if (config.requireAuth === true) {
   
    
    if (!authResult.isValid) {
      return createUnauthorizedResponse(authResult.error || '请先登录');
    }
    
    // 路由组权限验证
    if (config.routeGroup || config.autoDetectRouteGroup) {
      // 如果指定了路由组，检查用户是否有权限访问该路由组
      if (config.routeGroup) {
        const allowedGroups = ApiPermissions.getUserAccessibleRouteGroups(authResult);
        if (!allowedGroups.includes(config.routeGroup)) {
          return createForbiddenResponse('您没有权限访问此路由组');
        }
      }
    }
    
    // 执行自定义权限检查
    if (config.customCheck && !config.customCheck(authResult, request)) {
      return createForbiddenResponse('您没有权限执行此操作');
    }
    
    // 将认证结果附加到请求对象上，供后续处理使用
    (request as any).authResult = authResult;
  }
  
  // 权限检查通过，返回null
  return null;
}
/**
 * 常用权限配置预设
 */
export const PermissionPresets = {
  // 需要登录
  requireAuth: { requireAuth: true } as MiddlewareConfig,
  // 公开访问（不需要登录）
  public: { requireAuth: false } as MiddlewareConfig,
  // 路由组权限预设
  routeGroups: {
    // 公开路由组
    public: { routeGroup: ROUTE_GROUPS.PUBLIC, requireAuth: false } as MiddlewareConfig,
    // 认证路由组
    authenticated: { routeGroup: ROUTE_GROUPS.AUTHENTICATED, requireAuth: true } as MiddlewareConfig,
    // 帖子路由组
    post: { routeGroup: ROUTE_GROUPS.POST, requireAuth: true } as MiddlewareConfig,
    // 黑名单路由组
    blacklist: { routeGroup: ROUTE_GROUPS.BLACKLIST, requireAuth: true } as MiddlewareConfig,
    // 管理员路由组
    admin: { routeGroup: ROUTE_GROUPS.ADMIN, requireAuth: true } as MiddlewareConfig
  },
  
  // 自动路由检测预设
  autoDetect: {
    // 基本自动检测
    basic: { autoDetectRouteGroup: true } as MiddlewareConfig,
    // 带自定义规则的自动检测
    withCustomRules: (customRules: CustomRouteRule[]) => ({
      autoDetectRouteGroup: true,
      customRouteRules: customRules
    }) as MiddlewareConfig
  }
};