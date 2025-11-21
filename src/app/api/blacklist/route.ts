import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';
import { verifyToken } from '@/lib/auth';

// 黑名单记录接口类型定义
interface BlacklistRecord {
  id: string;
  uu: string | null;
  qq: string | null;
  title: string;
  reason: string;
  evidence_images: string | null;  // 存储JSON字符串，与数据库json类型匹配
  created_by: string;
  created_at: string | Date;        // 支持Date对象和字符串格式
  updated_at: string | Date;
}

/**
 * 获取黑名单记录列表
 * 支持分页和搜索功能
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const uu = searchParams.get('uu') || '';
    const qq = searchParams.get('qq') || '';
    const offset = (page - 1) * limit;

    // 构建查询条件
    let whereClause = '';
    const params: any[] = [];
    
    // 精确查询优先：UU号或QQ号精确匹配
    if (uu) {
      whereClause = `WHERE uu = ?`;
      params.push(uu);
    } else if (qq) {
      whereClause = `WHERE qq = ?`;
      params.push(qq);
    } else if (search) {
      // 模糊查询：多字段模糊匹配
      whereClause = `WHERE title LIKE ? OR uu LIKE ? OR qq LIKE ? OR reason LIKE ?`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    // 查询黑名单记录 - 使用字符串插值避免参数化查询问题
    const records: BlacklistRecord[] = await query(
      `SELECT * FROM blacklist_records ${whereClause} ORDER BY created_at DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
      params
    );

    // 查询总数
    const totalResult = await query(
      `SELECT COUNT(*) as total FROM blacklist_records ${whereClause}`,
      params
    );
    const total = totalResult[0]?.total || 0;

    return NextResponse.json({
      success: true,
      data: records,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('[Blacklist API] Get records error:', error);
    return NextResponse.json(
      { success: false, message: '获取黑名单记录失败' },
      { status: 500 }
    );
  }
}

/**
 * 创建新的黑名单记录
 * 需要验证用户权限和输入数据
 * 支持新的图片存储信息格式
 */
export async function POST(request: NextRequest) {
  try {
    // 验证用户认证
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: '请先登录' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7); // 去掉'Bearer '前缀
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { success: false, message: '登录已过期，请重新登录' },
        { status: 401 }
      );
    }

    const body: Partial<BlacklistRecord> = await request.json();
    const { uu, qq, title, reason, evidence_images } = body;

    // 验证必填字段
    if (!title || !reason) {
      return NextResponse.json(
        { success: false, message: '标题和原因描述为必填项' },
        { status: 400 }
      );
    }

    // 从JWT token中获取真实用户信息
    const created_by = decoded.uu || decoded.userId || 'unknown-user';

    // 插入新记录
    const result = await query(
      `INSERT INTO blacklist_records (uu, qq, title, reason, evidence_images, created_by) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [uu || null, qq || null, title, reason, 
       evidence_images ? evidence_images : null, created_by]
    );

    return NextResponse.json({
      success: true,
      message: '黑名单记录创建成功',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('[Blacklist API] Create record error:', error);
    return NextResponse.json(
      { success: false, message: '创建黑名单记录失败' },
      { status: 500 }
    );
  }
}