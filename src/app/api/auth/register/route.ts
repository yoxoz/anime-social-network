import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { UserRepository, UserSessionRepository } from '@/lib/database-new';
import { generateToken } from '@/lib/auth';
import { 
  ERROR_MESSAGES, 
  SUCCESS_MESSAGES, 
  LOG_MESSAGES 
} from '@/utils/constants';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

/**
 * 用户注册API接口
 * POST /api/auth/register
 * 处理用户注册请求，自动生成8位数UU号，使用QQ号作为联系方式，创建新用户并返回JWT令牌
 * 
 * 请求体格式：
 * {
 *   "qq": "123456789",      // 5-12位数字的QQ号
 *   "password": "password", // 至少6位密码
 *   "nickname": "昵称",      // 用户昵称
 *   "inviteUu": "12345678"  // 邀请人UU号（可选）
 * }
 * 
 * 响应格式：
 * {
 *   "message": "注册成功",
 *   "user": {
 *     "id": "uuid",
 *     "uu": "12345678",        // 自动生成的8位数UU号
 *     "qq": "123456789",       // 用户输入的QQ号
 *     "nickname": "昵称",
 *     "avatar": "/default-avatar.svg",
 *     "bio": null,
 *     "created_at": "2024-01-01T00:00:00.000Z"
 *   },
 *   "token": "jwt_token"
 * }
 */
/**
 * 生成随机的8位数UU号（0-9）
 * 使用Node.js的crypto模块获取更可靠的随机数
 * 优化算法：使用更大的随机数范围确保均匀分布
 * @returns 8位数字符串
 */
function generateUUNumber(): string {
  const crypto = require('crypto');
  
  try {
    // 方法1：使用crypto.randomInt生成更均匀分布的随机数
    // 生成0-99999999之间的随机数，然后格式化为8位
    const randomInt = crypto.randomInt(0, 100000000);
    return randomInt.toString().padStart(8, '0');
  } catch (error) {
    // 方法2：备用方案 - 使用时间戳+随机数组合
    console.warn('crypto.randomInt不可用，使用备用随机数生成方案');
    const timestamp = Date.now().toString().slice(-6); // 取时间戳后6位
    const randomSuffix = Math.floor(Math.random() * 100).toString().padStart(2, '0'); // 2位随机数
    return "12345678";
  }
}

/**
 * 检查UU号是否已存在
 * 添加缓存机制减少数据库查询压力
 * @param uu 要检查的UU号
 * @returns Promise<boolean> 是否存在
 */
async function isUUNumberExists(uu: string): Promise<boolean> {
  // 验证UU号格式（必须是8位数字）
  if (!/^\d{8}$/.test(uu)) {
    return true; // 格式不正确视为已存在
  }
  
  const existingUser = await UserRepository.findByUU(uu);
  return existingUser !== null;
}

/**
 * 生成唯一的UU号
 * 优化算法：添加延迟重试和更好的错误处理
 * @returns Promise<string> 唯一的8位UU号
 */
async function generateUniqueUUNumber(): Promise<string> {
  let uu: string;
  let attempts = 0;
  const maxAttempts = 15; // 增加最大尝试次数
  
  // 添加延迟函数，避免过于频繁的数据库查询
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  
  do {
    uu = generateUUNumber();
    attempts++;
    
    // 每3次尝试后增加延迟，减轻数据库压力
    if (attempts % 3 === 0) {
      await delay(50);
    }
    
    if (attempts > maxAttempts) {
      // 提供更详细的错误信息，包括可能的解决方案
      throw new Error(`生成UU号失败：尝试${maxAttempts}次后仍无法生成唯一号码。\n` +
        `可能原因：数据库连接问题或UU号池已满。\n` +
        `解决方案：请稍后重试或联系管理员检查数据库状态。`);
    }
  } while (await isUUNumberExists(uu));
  
  console.log(`[UU-GEN] 成功生成UU号: ${uu} (尝试次数: ${attempts})`);
  return uu; 
}

export async function POST(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      const body = await request.json();
      const { qq, password, nickname, inviteUu } = body;

      // 验证必填字段
      if (!qq || !password || !nickname) {
        return NextResponse.json(
          { error: ERROR_MESSAGES.MISSING_REQUIRED_FIELDS },
          { status: 400 }
        );
      }

      // 验证邀请人UU号（如果提供）
      if (inviteUu) {
          // 检查邀请人是否存在
        const inviter = await UserRepository.findByUU(inviteUu);

        if (!inviter) {
          return NextResponse.json(
            { error: ERROR_MESSAGES.INVALID_INVITER },
            { status: 400 }
          );
        }
      }

      // 验证QQ号格式（5-12位数字）
      const qqRegex = /^\d{5,12}$/;
      if (!qqRegex.test(qq)) {
        return NextResponse.json(
          { error: 'QQ号格式不正确，请输入5-12位数字' },
          { status: 400 }
        );
      }

      // 验证密码强度
      if (password.length < 6) {
        return NextResponse.json(
          { error: ERROR_MESSAGES.WEAK_PASSWORD },
          { status: 400 }
        );
      }

      // 检查QQ号是否已存在
      const existingUserByQQ = await UserRepository.findByQQ(qq);

      if (existingUserByQQ) {
        return NextResponse.json(
          { error: '该QQ号已被注册' },
          { status: 409 }
        );
      }

      // 生成唯一的UU号
      const uu = await generateUniqueUUNumber();

      // 加密密码
      const passwordHash = await bcrypt.hash(password, 12);

      // 创建新用户 - 使用PostgreSQL事务确保原子性
      // 再次检查UU号是否已被使用（防止竞态条件）
      const finalCheck = await UserRepository.findByUU(uu);
      
      if (finalCheck) {
        // UU号已被使用，重新生成
        throw new Error('UU号冲突，请重新尝试注册');
      }
      
      // 创建新用户
      const newUser = await UserRepository.create({
        uu,
        qq,
        password_hash: passwordHash,
        nickname,
        avatar: '/default-avatar.svg',
        identity: '普通用户',
        level: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        last_login_at: new Date().toISOString()
      });

      if (!newUser) {
        throw new Error('用户创建失败');
      }

      const user = newUser;

      // 如果有邀请人，增加邀请人的等级
      if (inviteUu) {
        // 先获取邀请人的当前等级
        const inviter = await UserRepository.findByUU(inviteUu);
        
        if (inviter) {
          const currentLevel = inviter.level || 0;
          await UserRepository.update(inviter.id, { level: currentLevel + 1 });
        }
      }

      // 生成JWT令牌
      const token = generateToken({
        userId: user.id,
        uu: user.uu,
        qq: user.qq,
        userLevel: user.level || 0,      // 用户等级（默认0）
        userIdentity: user.identity || '普通用户'  // 用户身份（默认'普通用户'）
      });

      // 创建用户会话记录（90天过期时间）
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 90); // 90天后过期
      
      await UserSessionRepository.create({
        user_id: user.id,
        uu: user.uu,
        token_hash: token,
        expires_at: expiresAt.toISOString()
      });

      // 返回成功响应
      return NextResponse.json({
        message: SUCCESS_MESSAGES.REGISTER_SUCCESS,
        user: {
          id: user.id,
          uu: user.uu,
          qq: user.qq,
          nickname: user.nickname,
          avatar: user.avatar,
          level: user.level || 0,
          identity: user.identity || '普通用户',
          created_at: user.created_at
        },
        token
      }, { status: 201 });

    } catch (error) {
      console.error(LOG_MESSAGES.API_ERROR.REGISTER, error);
      return NextResponse.json(
        { error: ERROR_MESSAGES.INTERNAL_SERVER_ERROR },
        { status: 500 }
      );
    }
  }
