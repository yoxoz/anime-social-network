import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { UserRepository, UserSessionRepository } from '@/lib/database-new';
import { generateToken } from '@/lib/auth';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

/**
 * 用户登录API接口
 * POST /api/auth/login
 * 处理用户登录请求，使用UU号验证凭据并返回JWT令牌
 */
export async function POST(request: NextRequest) {
  // 使用公开路由预设进行权限验证，明确设置requireAuth为false
  const middlewareResult = await applyPermissionMiddleware(request, {
    autoDetectRouteGroup: true
  });
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    console.log('Login API called at:', new Date().toISOString());
    
    try {
      const body = await request.json();
      console.log('Login request body received:', { hasUu: !!body.uu, hasPassword: !!body.password });
      
      const { uu, password } = body; // 使用UU号登录

      // 验证必填字段
      if (!uu || !password) {
        console.warn('Login validation failed: missing required fields', { uu: !!uu, password: !!password });
        return NextResponse.json(
          { error: '缺少必填字段' },
          { status: 400 }
        );
      }

      // 验证UU号格式（8位数字）
      const uuRegex = /^\d{8}$/;
      if (!uuRegex.test(uu)) {
        return NextResponse.json(
          { error: 'UU号格式不正确，请输入8位数字' },
          { status: 400 }
        );
      }

      // 根据UU号查找用户
      let user;
      try {
        user = await UserRepository.findByUU(uu);
      } catch (dbError) {
        console.error('Database query error in login:', dbError);
        throw new Error(`Database query failed: ${dbError instanceof Error ? dbError.message : String(dbError)}`);
      }

      // 验证用户是否存在
      if (!user) {
        console.warn('Login failed: user not found', { uu });
        return NextResponse.json(
          { error: '用户不存在' },
          { status: 401 }
        );
      }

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
          { error: '密码错误' },
          { status: 401 }
        );
      }

      // 更新最后登录时间
      await UserRepository.update(user.id, { last_login_at: new Date().toISOString() });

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
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 90); // 90天后过期
        
        await UserSessionRepository.create({
          user_id: user.id,
          uu: user.uu,
          token_hash: token,
          expires_at: expiresAt.toISOString()
        });
      } catch (sessionError) {
        console.error('Session creation error:', sessionError);
        throw new Error(`Session creation failed: ${sessionError instanceof Error ? sessionError.message : String(sessionError)}`);
      }

      // 清理过期会话记录
      try {
        console.log('清理过期会话记录...');
        const deletedCount = await UserSessionRepository.cleanupExpiredSessions();
        console.log(`成功清理 ${deletedCount} 条过期会话记录`);
      } catch (error) {
        console.error('清理过期会话失败:', error);
        // 清理失败不影响登录流程，继续执行
      }

      // 返回成功响应
      console.log('Login successful:', { uu: user.uu, userId: user.id });
      return NextResponse.json({
        message: '登录成功',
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
      console.error('登录API错误:', error);
      // 记录详细的错误信息用于调试
      console.error('Login error details:', {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : 'No stack trace',
        timestamp: new Date().toISOString()
      });
      
      // 根据错误类型返回更具体的错误信息
      let errorMessage: string = '内部服务器错误';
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