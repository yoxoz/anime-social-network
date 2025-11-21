import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';
import { verifyToken } from '@/lib/auth';
import { 
  ERROR_MESSAGES, 
  SUCCESS_MESSAGES,
  LOG_MESSAGES 
} from '@/utils/constants';

/**
 * 用户登出API接口
 * POST /api/auth/logout
 * 使当前用户的JWT令牌失效
 */
export async function POST(request: NextRequest) {
  try {
    // 从请求头获取Authorization令牌
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.UNAUTHORIZED },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7); // 去掉'Bearer '前缀

    // 验证令牌
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.INVALID_TOKEN },
        { status: 401 }
      );
    }

    // 删除用户会话记录
    await query(
      'DELETE FROM user_sessions WHERE token_hash = ?',
      [token]
    );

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