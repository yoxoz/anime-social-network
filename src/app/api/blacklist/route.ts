import { NextRequest } from 'next/server';
import { BlacklistRepository } from '@/lib/database-new';
import { 
  createSuccessResponse,
  createErrorResponse
} from '@/lib/api-permissions';
import { applyPermissionMiddleware, PermissionPresets } from '@/lib/permission-middleware';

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
 * 需要管理员权限
 */
export async function GET(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      const { searchParams } = new URL(request.url);
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const search = searchParams.get('search') || '';

      // 构建查询条件
      let filter = '';
      if (search) {
        // 模糊查询：多字段模糊匹配
        filter = search;
      }
      // 查询黑名单记录
      const result = await BlacklistRepository.findAll({
        filter,
        page,
        limit,
        orderBy: 'created_at',
        order: 'DESC'
      });

      return createSuccessResponse({
        data: result.records,
        pagination: {
          page,
          limit,
          total: result.total,
          pages: Math.ceil(result.total / limit)
        }
      });
    } catch (error) {
      console.error('[Blacklist API] Get records error:', error);
      return createErrorResponse('获取黑名单记录失败');
    }
  }


/**
 * 创建新的黑名单记录
 * 需要验证用户权限和输入数据
 * 支持新的图片存储信息格式
 * 需要管理员权限
 */
export async function POST(request: NextRequest) {
  // 使用自动路由检测进行权限验证
  const middlewareResult = await applyPermissionMiddleware(request, PermissionPresets.autoDetect.basic);
  
  // 如果权限检查失败，返回错误响应
  if (middlewareResult) {
    return middlewareResult;
  }
    try {
      const authResult = (request as any).authResult;
      const body: Partial<BlacklistRecord> = await request.json();
      const { uu, qq, title, reason, evidence_images } = body;

      // 验证必填字段
      if (!title || !reason) {
        return createErrorResponse('标题和原因描述为必填项', 400);
      }

      // 从认证结果中获取用户信息
      const created_by = authResult.user?.id || authResult.user?.uu || 'unknown-user';

      // 创建新记录
      const newRecord = await BlacklistRepository.create({
        uu: uu || null,
        qq: qq || null,
        title,
        reason,
        evidence_images: evidence_images ? evidence_images : null,
        created_by
      });

      return createSuccessResponse({
        message: '黑名单记录创建成功',
        data: { id: newRecord.id }
      });
    } catch (error) {
      console.error('[Blacklist API] Create record error:', error);
      return createErrorResponse('创建黑名单记录失败');
    }
  }
