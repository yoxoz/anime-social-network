/**
 * 帖子API路由
 * 路径：/api/posts
 * 功能：处理帖子的创建、获取、更新、删除等操作
 */

import { NextRequest, NextResponse } from 'next/server';
import { PostRepository } from '@/lib/database-new';
import { 
  createSuccessResponse,
  createErrorResponse
} from '@/lib/api-permissions';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';
import { CreatePostRequest, PostListResponse } from '@/types/post';

export async function GET(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      // 获取认证结果
      const authResult = (request as any).authResult;
      const isAuthenticated = authResult?.isValid || false;
      
      const { searchParams } = new URL(request.url);
      const page = parseInt(searchParams.get('page') || '1');
      const pageSize = parseInt(searchParams.get('limit') || '10');

      const search = searchParams.get('search');
      const id = searchParams.get('id');
      
      // 使用新的PostgreSQL操作获取帖子列表
      let posts;
      let total;
      
      if (id) {
        // ID精确搜索：直接匹配ID（支持UUID字符串格式）
        const post = await PostRepository.getPostById(id);
        
        posts = post ? [post] : [];
        total = posts.length;
      } else if (search) {
        // 关键词搜索：模糊匹配标题和内容
        const result = await PostRepository.search(search, page, pageSize);
        posts = result.posts;
        total = result.total;
      } else {
        // 获取所有帖子
        const result = await PostRepository.findAll(page, pageSize);
        posts = result.posts;
        total = result.total;
      }
      
      // 处理images字段：将JSON字符串解析为数组
      const processedPosts = posts.map(post => ({
        ...post,
        images: post.images ? JSON.parse(post.images) : [],
        // 如果用户已登录，检查是否可以编辑/删除该帖子
        canEdit: isAuthenticated && (authResult?.user?.id === post.user_id || authResult?.user?.identity === 'ADMIN'),
        canDelete: isAuthenticated && (authResult?.user?.id === post.user_id || authResult?.user?.identity === 'ADMIN')
      }));
      
      const response: PostListResponse = {
        posts: processedPosts,
        total,
        page,
        pageSize,
        hasMore: (page - 1) * pageSize + posts.length < total
      };
      
      return NextResponse.json(response);
    } catch (error) {
      console.error('[Posts API] Get posts error:', error);
      return createErrorResponse('获取帖子失败');
    }
  }


export async function POST(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      // 获取认证结果
      const authResult = (request as any).authResult;
      console.log('authResult:', authResult);
      
      const body: CreatePostRequest = await request.json();
      
      // 验证必填字段
      if (!body.content || body.content.trim() === '') {
        return createErrorResponse('帖子内容不能为空', 400);
      }
      
      // 处理图片上传（前端已经通过GitHub上传API完成上传）
      let imageUrls: any[] = [];
      if (body.images && body.images.length > 0) {
        // 前端已经上传图片到GitHub，这里直接使用上传后的图片信息
        imageUrls = body.images;
      }

      // 从认证结果中获取用户信息
      const user_id = authResult.user?.id || 'unknown-user';
      const uu = authResult.user?.uu || 'unknown-uu';
      
      // 创建新帖子
      const newPost = await PostRepository.create({
        user_id,
        uu,
        title: body.title || '',
        content: body.content,
        images: imageUrls.length > 0 ? JSON.stringify(imageUrls) : null,
        class: body.class || 'general',
        value: body.value || 0,
        comments_count: 0,
        favorites_count: 0,
        owner_count: 0
      });
      
      if (!newPost) {
        throw new Error('帖子创建失败');
      }
      
      return createSuccessResponse({
        message: '帖子创建成功',
        post: newPost
      });
    } catch (error) {
      console.error('[Posts API] Create post error:', error);
      return createErrorResponse('创建帖子失败');
    }
  }
