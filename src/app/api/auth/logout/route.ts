import { NextRequest, NextResponse } from 'next/server';
import { UserSessionRepository } from '@/lib/database-new';
import { ERROR_MESSAGES, LOG_MESSAGES, SUCCESS_MESSAGES } from '@/utils/constants';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

/**
 * 用户登出API接口
 * POST /api/auth/logout
 * 处理用户登出请求，删除会话记录
 */
export async function POST(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      // 从request.authResult获取已验证的令牌信息
      const authResult = (request as any).authResult;
      
      if (!authResult || !authResult.token) {
        return NextResponse.json(
          { error: ERROR_MESSAGES.INVALID_TOKEN },
          { status: 401 }
        );
      }

      // 删除用户会话记录
      await UserSessionRepository.deleteByTokenHash(authResult.token);

      // 返回成功响应
      return NextResponse.json({
        message: SUCCESS_MESSAGES.LOGOUT_SUCCESS
      });

    } catch (error) {
      console.error(LOG_MESSAGES.API_ERROR.LOGOUT, error);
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
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}