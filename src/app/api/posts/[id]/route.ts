/**
 * 单个帖子API路由
 * 路径：/api/posts/[id]
 * 功能：处理单个帖子的获取、更新、删除操作
 */

import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/database';
import { verifyToken } from '@/lib/auth';
import { Post, UpdatePostRequest } from '@/types/post';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json({ error: '帖子ID不能为空' }, { status: 400 });
    }
    
    const connection = await connectToDatabase();
    
    // 获取帖子详情
    const [rows] = await connection.execute(
      'SELECT * FROM posts WHERE id = ?',
      [id]
    );
    
    await connection.end();
    
    const posts = rows as any[];
    if (posts.length === 0) {
      return NextResponse.json({ error: '帖子不存在' }, { status: 404 });
    }
    
    const post = posts[0];
    const postData: Post = {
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
    };
    
    return NextResponse.json(postData);
  } catch (error) {
    console.error('[Posts API] Get post error:', error);
    return NextResponse.json({ error: '获取帖子详情失败' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { id } = params;
    const body: UpdatePostRequest = await request.json();
    
    if (!id) {
      return NextResponse.json({ error: '帖子ID不能为空' }, { status: 400 });
    }
    
    const connection = await connectToDatabase();
    
    // 检查帖子是否存在
    const [checkRows] = await connection.execute(
      'SELECT id FROM posts WHERE id = ?',
      [id]
    );
    
    if ((checkRows as any[]).length === 0) {
      await connection.end();
      return NextResponse.json({ error: '帖子不存在' }, { status: 404 });
    }
    
    // 构建更新字段
    const updateFields: string[] = [];
    const updateParams: any[] = [];
    
    if (body.title !== undefined) {
      updateFields.push('title = ?');
      updateParams.push(body.title);
    }
    
    if (body.content !== undefined) {
      updateFields.push('content = ?');
      updateParams.push(body.content);
    }
    
    if (body.class !== undefined) {
      updateFields.push('class = ?');
      updateParams.push(body.class);
    }
    
    if (body.value !== undefined) {
      updateFields.push('value = ?');
      updateParams.push(body.value);
    }
    
    // 处理图片更新（前端已经通过GitHub上传API完成上传）
    if (body.images !== undefined) {
      // 前端已经上传图片到GitHub，这里直接使用上传后的图片信息
      updateFields.push('images = ?');
      updateParams.push(JSON.stringify(body.images));
    }
    
    if (updateFields.length === 0) {
      await connection.end();
      return NextResponse.json({ error: '没有需要更新的字段' }, { status: 400 });
    }
    
    updateParams.push(id);
    
    // 更新帖子
    await connection.execute(
      `UPDATE posts SET ${updateFields.join(', ')} WHERE id = ?`,
      updateParams
    );
    
    // 获取更新后的帖子
    const [rows] = await connection.execute(
      'SELECT * FROM posts WHERE id = ?',
      [id]
    );
    
    await connection.end();
    
    const post = (rows as any[])[0];
    
    return NextResponse.json({ 
      success: true,
      message: '帖子更新成功',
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
    console.error('[Posts API] Update post error:', error);
    return NextResponse.json({ error: '更新帖子失败' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { id } = params;
    
    if (!id) {
      return NextResponse.json({ error: '帖子ID不能为空' }, { status: 400 });
    }
    
    const connection = await connectToDatabase();
    
    // 检查帖子是否存在
    const [checkRows] = await connection.execute(
      'SELECT id FROM posts WHERE id = ?',
      [id]
    );
    
    if ((checkRows as any[]).length === 0) {
      await connection.end();
      return NextResponse.json({ error: '帖子不存在' }, { status: 404 });
    }
    
    // 删除帖子
    await connection.execute(
      'DELETE FROM posts WHERE id = ?',
      [id]
    );
    
    await connection.end();
    
    return NextResponse.json({ 
      success: true,
      message: '帖子删除成功'
    });
  } catch (error) {
    console.error('[Posts API] Delete post error:', error);
    return NextResponse.json({ error: '删除帖子失败' }, { status: 500 });
  }
}