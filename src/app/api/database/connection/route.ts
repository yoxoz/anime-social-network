import { NextRequest, NextResponse } from 'next/server';
import { checkConnection, getDatabaseConfig } from '@/lib/database';

/**
 * 数据库连接测试API
 * 用于检查腾讯云数据库连接状态
 */

/**
 * GET /api/database/connection
 * 测试数据库连接状态
 * @param {NextRequest} request - Next.js请求对象
 * @returns {Promise<NextResponse>} 连接测试结果
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    // 获取数据库配置信息（不包含密码）
    const config = getDatabaseConfig();
    const safeConfig = {
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      connectionLimit: config.connectionLimit,
    };
    
    // 测试连接
    const isConnected = await checkConnection();
    
    if (isConnected) {
      return NextResponse.json({
        success: true,
        message: '数据库连接正常',
        config: safeConfig,
        timestamp: new Date().toISOString(),
      });
    } else {
      return NextResponse.json({
        success: false,
        error: '数据库连接失败',
        config: safeConfig,
        timestamp: new Date().toISOString(),
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('数据库连接测试失败:', error);
    
    return NextResponse.json({
      success: false,
      error: `连接测试失败: ${error instanceof Error ? error.message : '未知错误'}`,
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}