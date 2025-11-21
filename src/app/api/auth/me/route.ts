import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';
import { verifyToken } from '@/lib/auth';
import { 
  LOG_MESSAGES,
  ERROR_MESSAGES, 
  SUCCESS_MESSAGES 
} from '@/utils/constants';

/**
 * 获取当前用户信息API接口
 * GET /api/auth/me
 * 验证JWT令牌并返回当前登录用户信息
 */
export async function GET(request: NextRequest) {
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

    // 检查会话是否有效
    const sessions = await query(
      'SELECT id FROM user_sessions WHERE token_hash = ? AND expires_at > NOW()',
      [token]
    );

    if (sessions.length === 0) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.SESSION_EXPIRED },
        { status: 401 }
      );
    }

    // 获取用户信息
    const users = await query(
      `SELECT id, uu, qq, nickname, avatar, level, identity, created_at, updated_at, last_login_at
       FROM users 
       WHERE id = ?`,
      [decoded.userId]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.USER_NOT_FOUND },
        { status: 404 }
      );
    }

    const user = users[0];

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