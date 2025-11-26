/**
 * 互动API路由
 * 路径：/api/interactions
 * 功能：处理点赞、收藏、评论等用户互动操作
 */

import { NextRequest, NextResponse } from 'next/server';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

export async function POST(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      const body = await request.json();
      const { type, targetId, targetType } = body;
      
      if (!type || !targetId || !targetType) {
        return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
      }
      
      // 支持的互动类型
      const allowedTypes = ['like', 'collect', 'comment'];
      if (!allowedTypes.includes(type)) {
        return NextResponse.json({ error: '不支持的互动类型' }, { status: 400 });
      }
      
      // 处理不同类型的互动
      switch (type) {
        case 'like':
          // 处理点赞/取消点赞
          return NextResponse.json({ 
            message: '点赞操作成功',
            liked: true,
            count: 1
          });
        case 'collect':
          // 处理收藏/取消收藏
          return NextResponse.json({ 
            message: '收藏操作成功',
            collected: true,
            count: 1
          });
        case 'comment':
          // 处理评论
          return NextResponse.json({ 
            message: '评论成功',
            comment: {
              id: 'new-comment-id',
              content: body.content,
              author: 'current-user'
            }
          });
        default:
          return NextResponse.json({ error: '未知互动类型' }, { status: 400 });
      }
    } catch (error) {
      return NextResponse.json({ error: '互动操作失败' }, { status: 500 });
    }
  }


export async function GET(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      const { searchParams } = new URL(request.url);
      const targetId = searchParams.get('targetId');
      const targetType = searchParams.get('targetType');
      
      if (!targetId || !targetType) {
        return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
      }
      
      // 获取互动统计信息
      return NextResponse.json({
        likes: 0,
        collects: 0,
        comments: 0,
        userInteraction: {
          liked: false,
          collected: false
        }
      });
    } catch (error) {
      return NextResponse.json({ error: '获取互动信息失败' }, { status: 500 });
    }
  }
