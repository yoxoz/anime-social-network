import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/database';
import { generateToken } from '@/lib/auth';
import { 
  ERROR_MESSAGES, 
  LOG_MESSAGES, 
  SUCCESS_MESSAGES 
} from '@/utils/constants';

/**
 * 用户登录API接口
 * POST /api/auth/login
 * 处理用户登录请求，使用UU号验证凭据并返回JWT令牌
 */
export async function POST(request: Request) {
  console.log('Login API called at:', new Date().toISOString());
  
  try {
    const body = await request.json();
    console.log('Login request body received:', { hasUu: !!body.uu, hasPassword: !!body.password });
    
    const { uu, password } = body; // 使用UU号登录

    // 验证必填字段
    if (!uu || !password) {
      console.warn('Login validation failed: missing required fields', { uu: !!uu, password: !!password });
      return NextResponse.json(
        { error: ERROR_MESSAGES.MISSING_REQUIRED_FIELDS },
        { status: 400 }
      );
    }

    // 验证UU号格式（5-12位数字）
    const uuRegex = /^\d{5,12}$/;
    if (!uuRegex.test(uu)) {
      return NextResponse.json(
        { error: 'UU号格式不正确，请输入5-12位数字' },
        { status: 400 }
      );
    }

    // 根据UU号查找用户
    let users;
    try {
      users = await query(
        `SELECT id, uu, qq, password_hash, nickname, avatar, level, identity, created_at, last_login_at
         FROM users 
         WHERE uu = ?`,
        [uu]
      );
    } catch (dbError) {
      console.error('Database query error in login:', dbError);
      throw new Error(`Database query failed: ${dbError instanceof Error ? dbError.message : String(dbError)}`);
    }

    // 验证用户是否存在
    if (users.length === 0) {
      console.warn('Login failed: user not found', { uu });
      return NextResponse.json(
        { error: ERROR_MESSAGES.USER_NOT_FOUND },
        { status: 401 }
      );
    }

    const user = users[0];

    // 验证密码
    let isPasswordValid = false;
    try {
      isPasswordValid = await bcrypt.compare(password, user.password_hash);
    } catch (bcryptError) {
      console.error('Password comparison error:', bcryptError);
      throw new Error(`Password validation failed: ${bcryptError instanceof Error ? bcryptError.message : String(bcryptError)}`);
    }
    
    if (!isPasswordValid) {
      console.warn('Login failed: invalid password', { uu });
      return NextResponse.json(
        { error: ERROR_MESSAGES.INVALID_CREDENTIALS },
        { status: 401 }
      );
    }

    // 更新最后登录时间
    await query(
      'UPDATE users SET last_login_at = NOW() WHERE id = ?',
      [user.id]
    );

    // 生成JWT令牌
    let token;
    try {
      token = generateToken({
        userId: user.id,
        uu: user.uu,
        qq: user.qq,
        userLevel: user.level || 0,
        userIdentity: user.identity || '普通用户'
      });
    } catch (tokenError) {
      console.error('Token generation error:', tokenError);
      throw new Error(`Token generation failed: ${tokenError instanceof Error ? tokenError.message : String(tokenError)}`);
    }

    // 创建用户会话记录（90天过期时间）
    try {
      await query(
        'INSERT INTO user_sessions (user_id, uu, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 90 DAY))',
        [user.id, user.uu, token]
      );
    } catch (sessionError) {
      console.error('Session creation error:', sessionError);
      throw new Error(`Session creation failed: ${sessionError instanceof Error ? sessionError.message : String(sessionError)}`);
    }

    // 清理过期的会话记录
    try {
      await query('DELETE FROM user_sessions WHERE expires_at < NOW()');
    } catch (cleanupError) {
      console.warn('Failed to cleanup expired sessions:', cleanupError);
      // 非关键错误，继续执行
    }

    // 返回成功响应
    console.log('Login successful:', { uu: user.uu, userId: user.id });
    return NextResponse.json({
      message: SUCCESS_MESSAGES.LOGIN_SUCCESS,
      user: {
        id: user.id,
        uu: user.uu,
        qq: user.qq,
        nickname: user.nickname,
        avatar: user.avatar,
        level: user.level || 0,
        identity: user.identity || '普通用户',
        created_at: user.created_at,
        last_login_at: user.last_login_at
      },
      token
    });

  } catch (error) {
    console.error(LOG_MESSAGES.API_ERROR.LOGIN, error);
    // 记录详细的错误信息用于调试
    console.error('Login error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : 'No stack trace',
      timestamp: new Date().toISOString()
    });
    
    // 根据错误类型返回更具体的错误信息
    let errorMessage: string = ERROR_MESSAGES.INTERNAL_SERVER_ERROR;
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        errorMessage = '数据库连接失败，请联系管理员';
      } else if (error.message.includes('ER_NO_SUCH_TABLE')) {
        errorMessage = '数据库表不存在，请联系管理员';
      } else if (error.message.includes('ER_ACCESS_DENIED_ERROR')) {
        errorMessage = '数据库访问被拒绝，请联系管理员';
      }
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}