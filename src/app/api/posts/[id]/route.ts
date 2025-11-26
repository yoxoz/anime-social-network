/**
 * 单个帖子API路由
 * 路径：/api/posts/[id]
 * 功能：处理单个帖子的获取、更新、删除操作
 */

import { NextRequest, NextResponse } from 'next/server';
import { PostRepository } from '@/lib/database-new';
import { verifyToken } from '@/lib/auth';
import { Post, UpdatePostRequest } from '@/types/post';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
  
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;
    
    if (!id) {
      return NextResponse.json({ error: '帖子ID不能为空' }, { status: 400 });
    }
    
    // 获取帖子详情（支持UUID字符串格式）
    const post = await PostRepository.getPostById(id);
    
    if (!post) {
      return NextResponse.json({ 
        success: false, 
        message: '帖子不存在' 
      }, { status: 404 });
    }
    
    return NextResponse.json({ 
      success: true, 
      data: post 
    });
  } catch (error) {
    console.error('[Posts API] Get post error:', error);
    return NextResponse.json({ error: '获取帖子详情失败' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
  
  try {
    // 从中间件获取认证结果
    const authResult = (request as any).authResult;
    const isAuthenticated = authResult?.isValid || false;
    
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }
    
    // 从 authResult 获取用户信息
    const user = authResult?.user;

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body: UpdatePostRequest = await request.json();
    
    if (!id) {
      return NextResponse.json({ error: '帖子ID不能为空' }, { status: 400 });
    }
    
    // 检查帖子是否存在（支持UUID字符串格式）
    const existingPost = await PostRepository.getPostById(id);
    
    if (!existingPost) {
      return NextResponse.json({ error: '帖子不存在' }, { status: 404 });
    }
    
    // 构建更新字段
    const updateData: any = {};
    
    if (body.title !== undefined) {
      updateData.title = body.title;
    }
    
    if (body.content !== undefined) {
      updateData.content = body.content;
    }
    
    if (body.class !== undefined) {
      updateData.class = body.class;
    }
    
    if (body.value !== undefined) {
      updateData.value = body.value;
    }
    
    // 处理图片更新（前端已经通过GitHub上传API完成上传）
    if (body.images !== undefined) {
      // 前端已经上传图片到GitHub，这里直接使用上传后的图片信息
      updateData.images = JSON.stringify(body.images);
    }
    
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: '没有需要更新的字段' }, { status: 400 });
    }
    
    // 更新帖子（支持UUID字符串格式）
    const updatedPost = await PostRepository.update(id, updateData);
    
    if (!updatedPost) {
      throw new Error('帖子更新失败');
    }
    
    return NextResponse.json({ 
      success: true,
      message: '帖子更新成功',
      post: updatedPost
    });
  } catch (error) {
    console.error('[Posts API] Update post error:', error);
    return NextResponse.json({ error: '更新帖子失败' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
  
  try {
    // 从中间件获取认证结果
    const authResult = (request as any).authResult;
    const isAuthenticated = authResult?.isValid || false;
    
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, message: '请先登录' },
        { status: 401 }
      );
    }
    
    // 从 authResult 获取用户信息
    const user = authResult?.user;

    const resolvedParams = await params;
    const { id } = resolvedParams;
    
    if (!id) {
      return NextResponse.json({ error: '帖子ID不能为空' }, { status: 400 });
    }
    
    // 检查帖子是否存在（支持UUID字符串格式）
    const existingPost = await PostRepository.getPostById(id);
    
    if (!existingPost) {
      return NextResponse.json({ error: '帖子不存在' }, { status: 404 });
    }
    
    // 删除帖子（支持UUID字符串格式）
    const success = await PostRepository.delete(id);
    
    if (success) {
      return NextResponse.json({ 
        success: true,
        message: '帖子删除成功'
      });
    } else {
      throw new Error('帖子删除失败');
    }
  } catch (error) {
    console.error('[Posts API] Delete post error:', error);
    return NextResponse.json({ error: '删除帖子失败' }, { status: 500 });
  }
}