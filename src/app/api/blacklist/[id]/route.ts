import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';

/**
 * 图片信息接口定义
 * 用于存储图片的完整信息，包括CDN URL、GitHub原始URL、文件名、文件路径、存储仓库和文件SHA值
 */
interface ImageInfo {
  url: string;           // CDN URL
  githubUrl: string;    // GitHub原始URL
  fileName: string;     // 文件名
  filePath: string;     // 文件路径
  repo: string;         // 存储仓库
  sha: string;          // 文件SHA值
}

/**
 * 获取单个黑名单记录详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const records = await query(
      'SELECT * FROM blacklist_records WHERE id = ?',
      [id]
    );

    if (records.length === 0) {
      return NextResponse.json(
        { success: false, message: '黑名单记录不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: records[0]
    });
  } catch (error) {
    console.error('[Blacklist API] Get record error:', error);
    return NextResponse.json(
      { success: false, message: '获取黑名单记录失败' },
      { status: 500 }
    );
  }
}

/**
 * 更新黑名单记录
 * 支持新的图片存储信息格式
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { uu, qq, title, reason, evidence_images } = body;

    // 验证记录是否存在
    const existingRecords = await query(
      'SELECT id FROM blacklist_records WHERE id = ?',
      [id]
    );

    if (existingRecords.length === 0) {
      return NextResponse.json(
        { success: false, message: '黑名单记录不存在' },
        { status: 404 }
      );
    }

    // 验证必填字段
    if (!title || !reason) {
      return NextResponse.json(
        { success: false, message: '标题和原因描述为必填项' },
        { status: 400 }
      );
    }

    // 处理图片字段，确保存储完整信息
    let processedImages: ImageInfo[] = [];
    if (evidence_images && Array.isArray(evidence_images)) {
      processedImages = evidence_images.map((img: any) => {
        // 如果图片信息包含存储信息，则直接使用
        if (img && typeof img === 'object' && img.url) {
          return {
            url: img.url,           // CDN URL
            githubUrl: img.githubUrl || img.url, // GitHub URL
            fileName: img.fileName || '',
            filePath: img.filePath || '', // 文件路径
            repo: img.repo || '',         // 存储仓库
            sha: img.sha || ''             // 文件SHA值
          };
        }
        // 如果是字符串URL，则创建基础信息（兼容旧格式）
        return {
          url: img,
          githubUrl: img,
          fileName: '',
          filePath: '',
          repo: '',
          sha: ''
        };
      });
    }

    // 更新记录
    await query(
      `UPDATE blacklist_records 
       SET uu = ?, qq = ?, title = ?, reason = ?, evidence_images = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [uu || null, qq || null, title, reason, 
       processedImages.length > 0 ? JSON.stringify(processedImages) : null, id]
    );

    return NextResponse.json({
      success: true,
      message: '黑名单记录更新成功'
    });
  } catch (error) {
    console.error('[Blacklist API] Update record error:', error);
    return NextResponse.json(
      { success: false, message: '更新黑名单记录失败' },
      { status: 500 }
    );
  }
}

/**
 * 删除黑名单记录
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // 验证记录是否存在
    const existingRecords = await query(
      'SELECT id FROM blacklist_records WHERE id = ?',
      [id]
    );

    if (existingRecords.length === 0) {
      return NextResponse.json(
        { success: false, message: '黑名单记录不存在' },
        { status: 404 }
      );
    }

    // 删除记录
    await query('DELETE FROM blacklist_records WHERE id = ?', [id]);

    return NextResponse.json({
      success: true,
      message: '黑名单记录删除成功'
    });
  } catch (error) {
    console.error('[Blacklist API] Delete record error:', error);
    return NextResponse.json(
      { success: false, message: '删除黑名单记录失败' },
      { status: 500 }
    );
  }
}