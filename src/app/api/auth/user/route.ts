/**
 * 用户认证状态验证API接口
 * GET /api/auth/user
 * 用于验证JWT令牌并返回用户信息
 * 支持前端useAuth钩子验证用户登录状态
 */

import { NextRequest, NextResponse } from 'next/server';
import { UserRepository } from '@/lib/database-new';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

/**
 * 处理GET请求，验证用户令牌并返回用户信息
 * 用于前端useAuth钩子验证用户登录状态
 */
export async function GET(request: NextRequest) {
  // 使用认证路由组进行权限验证，确保authResult被附加到请求对象
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.routeGroups.authenticated);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
  
  try {
    // 从request.authResult获取已验证的令牌信息
    const authResult = (request as any).authResult;
    
    if (!authResult || !authResult.userId) {
      return NextResponse.json(
        { error: '无效的令牌' },
        { status: 401 }
      );
    }

    // 获取用户信息
    const user = await UserRepository.findById(authResult.userId);

    if (!user) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      );
    }

    // 返回用户信息，确保格式与前端预期一致
    return NextResponse.json({
      message: '用户信息检索成功',
      user: {
        id: user.id,
        uu: user.uu,
        qq: user.qq,
        nickname: user.nickname,
        avatar: user.avatar,
        level: user.level,
        identity: user.identity,
        created_at: user.created_at,
        updated_at: user.updated_at,
        last_login_at: user.last_login_at
      }
    });

  } catch (error) {
    console.error('获取用户信息失败:', error);
    return NextResponse.json(
      { error: '内部服务器错误' },
      { status: 500 }
    );
  }
}

/**
 * 处理OPTIONS请求（CORS预检）
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}