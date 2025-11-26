/**
 * GitHub图床上传API路由
 * 路径：/api/upload/github
 * 功能：将图片上传到GitHub仓库并通过jsDelivr CDN返回URL
 */

import { NextRequest, NextResponse } from 'next/server';
import { createGitHubManager } from '@/lib/github-image-manage';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

/**
 * POST请求处理图片上传
 */
export async function POST(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
  
  try {
    // 检查GitHub配置
    if (!process.env.GITHUB_TOKEN || !process.env.GITHUB_OWNER ) {
        return NextResponse.json(
          { 
            success: false, 
            message: 'GitHub配置缺失，请设置GITHUB_TOKEN、GITHUB_OWNER、GITHUB_REPO环境变量' 
          },
          { status: 500 }
        );
      }

      const formData = await request.formData();
      const file = formData.get('file') as File;
      const customPath = formData.get('path') as string | null;

      if (!file) {
        return NextResponse.json(
          { success: false, message: '没有上传文件' },
          { status: 400 }
        );
      }

      // 创建GitHub上传器
      const uploader = createGitHubManager();

      // 上传图片
      const result = await uploader.uploadImage(file, customPath || undefined);

      if (!result.success) {
        return NextResponse.json(
          { success: false, message: result.message },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: result.message,
        data: {
          url: result.url,           // jsDelivr CDN URL
          githubUrl: result.githubUrl, // GitHub原始URL
          fileName: result.fileName,
          filePath: result.filePath, // 文件路径
          repo: result.repo,         // 存储仓库
          sha: result.sha            // 文件SHA值
        }
      });

    } catch (error) {
      console.error('[GitHub Upload API] Error:', error);
      return NextResponse.json(
        { 
          success: false, 
          message: `上传失败: ${error instanceof Error ? error.message : '未知错误'}` 
        },
        { status: 500 }
      );
    }
  }
