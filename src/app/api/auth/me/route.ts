import { NextRequest, NextResponse } from 'next/server';
import { UserRepository } from '@/lib/database-new';
import { ERROR_MESSAGES, LOG_MESSAGES, SUCCESS_MESSAGES } from '@/utils/constants';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

/**
 * 获取当前用户信息API接口
 * GET /api/auth/me
 * 返回当前登录用户的详细信息
 */
export async function GET(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      // 从request.authResult获取已验证的令牌信息
      const authResult = (request as any).authResult;
      
      if (!authResult || !authResult.userId) {
        return NextResponse.json(
          { error: ERROR_MESSAGES.INVALID_TOKEN },
          { status: 401 }
        );
      }

      // 获取用户信息
      const user = await UserRepository.findById(authResult.userId);

      if (!user) {
        return NextResponse.json(
          { error: ERROR_MESSAGES.USER_NOT_FOUND },
          { status: 404 }
        );
      }

      // 返回用户信息
      return NextResponse.json({
        message: SUCCESS_MESSAGES.USER_INFO_RETRIEVED,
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
      console.error(LOG_MESSAGES.API_ERROR.USER_INFO, error);
      return NextResponse.json(
        { error: ERROR_MESSAGES.INTERNAL_SERVER_ERROR },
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