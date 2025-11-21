/**
 * 帖子API路由
 * 路径：/api/posts
 * 功能：处理帖子的创建、获取、更新、删除等操作
 */

import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/database';
import { verifyToken } from '@/lib/auth';
import { CreatePostRequest, PostListResponse } from '@/types/post';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('limit') || '10');

    const search = searchParams.get('search');
    const id = searchParams.get('id');
    
    const connection = await connectToDatabase();
    
    // 构建查询条件
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
 
    if (id) {
      // ID精确搜索：直接匹配ID
      whereClause += ' AND id = ?';
      params.push(id);
    } else if (search) {
      // 关键词搜索：模糊匹配标题和内容
      whereClause += ' AND (title LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    // 获取总数
    const [totalResult] = await connection.execute(
      `SELECT COUNT(*) as total FROM posts ${whereClause}`,
      params
    );
    const total = (totalResult as any)[0].total;
    
    // 获取帖子列表
    const offset = (page - 1) * pageSize;
    
    // 创建新的参数数组，确保所有参数都是字符串类型
    const queryParams = [...params.map(p => String(p))];
    queryParams.push(String(pageSize), String(offset));
    
    const [rows] = await connection.execute(
      `SELECT * FROM posts ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      queryParams
    );
    
    const posts = (rows as any[]).map(row => ({
      id: row.id,
      user_id: row.user_id,
      uu: row.uu,
      title: row.title,
      content: row.content,
      images: row.images ? JSON.parse(row.images) : [],
      class: row.class,
      value: row.value,
      comments_count: row.comments_count,
      favorites_count: row.favorites_count,
      created_at: row.created_at,
      owner_count: row.owner_count
    }));
    
    await connection.end();
    
    const response: PostListResponse = {
      posts,
      total,
      page,
      pageSize,
      hasMore: offset + posts.length < total
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('[Posts API] Get posts error:', error);
    return NextResponse.json({ error: '获取帖子失败' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // 验证用户认证
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7); // 去掉'Bearer '前缀
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { error: '登录已过期，请重新登录' },
        { status: 401 }
      );
    }

    const body: CreatePostRequest = await request.json();
    
    // 验证必填字段
    if (!body.content || body.content.trim() === '') {
      return NextResponse.json({ error: '帖子内容不能为空' }, { status: 400 });
    }
    
    const connection = await connectToDatabase();
    
    // 处理图片上传（前端已经通过GitHub上传API完成上传）
    let imageUrls: any[] = [];
    if (body.images && body.images.length > 0) {
      // 前端已经上传图片到GitHub，这里直接使用上传后的图片信息
      imageUrls = body.images;
    }

    // 从JWT token中获取真实用户信息
    const user_id = decoded.userId || decoded.uu || 'unknown-user';
    const uu = decoded.uu || 'unknown-uu';
    
    // 创建新帖子
    const [result] = await connection.execute(
      `INSERT INTO posts (user_id, uu, title, content, images, class, value, comments_count, favorites_count, owner_count) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id, // 从认证信息获取
        uu,      // 从认证信息获取
        body.title || '',
        body.content,
        imageUrls.length > 0 ? JSON.stringify(imageUrls) : null,
        body.class || 'general',
        body.value || 0,
        0, // comments_count
        0, // favorites_count
        0  // owner_count
      ]
    );
    
    const postId = (result as any).insertId;
    
    // 获取刚创建的帖子
    const [rows] = await connection.execute(
      'SELECT * FROM posts WHERE id = ?',
      [postId]
    );
    
    await connection.end();
    
    const post = (rows as any[])[0];
    
    return NextResponse.json({ 
      success: true,
      message: '帖子创建成功',
      post: {
        id: post.id,
        user_id: post.user_id,
        uu: post.uu,
        title: post.title,
        content: post.content,
        images: post.images ? JSON.parse(post.images) : [],
        class: post.class,
        value: post.value,
        comments_count: post.comments_count,
        favorites_count: post.favorites_count,
        created_at: post.created_at,
        owner_count: post.owner_count
      }
    });
  } catch (error) {
    console.error('[Posts API] Create post error:', error);
    return NextResponse.json({ error: '创建帖子失败' }, { status: 500 });
  }
}