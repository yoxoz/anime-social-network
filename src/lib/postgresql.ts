/**
 * PostgreSQL直接连接配置
 * 使用pg库直接连接Supabase PostgreSQL数据库
 * 替代原有的MySQL和Supabase客户端连接
 */

import { Pool } from 'pg';
import dotenv from 'dotenv';

// 加载环境变量配置
dotenv.config({ path: '.env.local' });

/**
 * PostgreSQL连接配置接口
 * 定义PostgreSQL连接所需的参数类型
 */
interface PostgreSQLConfig {
  connectionString: string;
  max: number;
  min: number;
  keepAlive: boolean;
  idleTimeoutMillis: number;
  connectionTimeoutMillis: number;
  ssl: {
    rejectUnauthorized: boolean;
    requestCert: boolean;
    ca: string | undefined;
  };
}

/**
 * 获取PostgreSQL配置
 * 从环境变量中读取DATABASE_URL配置信息，针对远程Supabase优化配置
 * @returns {PostgreSQLConfig} PostgreSQL配置对象
 */
function getPostgreSQLConfig(): PostgreSQLConfig {
  const connectionString = process.env.DATABASE_URL;
  
  if (!connectionString) {
    throw new Error('PostgreSQL配置缺失：请设置DATABASE_URL环境变量');
  }

  return {
    connectionString,
    max: 20, // 最大连接数
    min: 2, // 最小连接数，保持基础连接可用
    idleTimeoutMillis: 60000, // 空闲连接超时时间（1分钟）
    connectionTimeoutMillis: 30000, // 连接超时时间（30秒）
    // 添加keepAlive选项以保持长连接活跃
    keepAlive: true,
    // 额外的SSL配置选项
    ssl: {
      rejectUnauthorized: false, // 允许自签名证书
      requestCert: true,
      ca: undefined // 使用系统CA
    }
  };
}

/**
 * PostgreSQL连接池实例
 * 使用单例模式管理连接池
 */
let postgresPool: Pool | null = null;

/**
 * 获取PostgreSQL连接池（单例模式）
 * 避免重复创建连接池，提高性能
 * @returns {Pool} PostgreSQL连接池对象
 */
function getPostgresPool(): Pool {
  if (!postgresPool) {
    const config = getPostgreSQLConfig();
    postgresPool = new Pool(config);
    
    // 连接池事件监听
    postgresPool.on('connect', () => {
      console.log('✅ PostgreSQL连接池连接成功');
    });
    
    postgresPool.on('error', (err) => {
      console.error('❌ PostgreSQL连接池错误:', err);
    });
  }
  
  return postgresPool;
}

/**
 * 执行SQL查询
 * 封装通用的查询方法，支持参数化查询防止SQL注入和多次重试
 * @param {string} sql - SQL查询语句
 * @param {any[]} params - 查询参数数组
 * @param {number} retryCount - 重试次数（默认2次）
 * @param {number} retryDelay - 重试延迟毫秒数（默认1000ms）
 * @returns {Promise<any>} 查询结果
 */
async function query(
  sql: string, 
  params: any[] = [], 
  retryCount: number = 2, 
  retryDelay: number = 1000
): Promise<any> {
  const traceId = `[${Date.now()}-${Math.random().toString(36).substring(2, 9)}]`;
  console.log(`${traceId} 开始执行查询: ${sql.substring(0, 50)}...`);
  
  const pool = getPostgresPool();
  
  try {
    const result = await pool.query(sql, params);
    console.log(`${traceId} 查询执行成功，返回 ${result.rows.length} 条记录`);
    return result.rows;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error(`${traceId} PostgreSQL查询错误:`, errorMessage);
    
    // 检查是否是连接相关错误（超时、断开等）
    const isConnectionError = 
      errorMessage.includes('timeout') || 
      errorMessage.includes('terminated') || 
      errorMessage.includes('disconnected');
    
    if (isConnectionError && retryCount > 0) {
      console.log(`${traceId} ⚠️ 检测到连接错误，剩余重试次数: ${retryCount}`);
      
      // 强制重建连接池
      if (postgresPool) {
        try {
          console.log(`${traceId} 正在关闭并重建连接池...`);
          await postgresPool.end();
        } catch (e) {
          console.error(`${traceId} 关闭连接池时出错:`, e);
        }
        postgresPool = null;
      }
      
      // 延迟重试
      console.log(`${traceId} 等待 ${retryDelay}ms 后重试...`);
      await new Promise(resolve => setTimeout(resolve, retryDelay));
      
      try {
        // 获取新连接池并重试
        const newPool = getPostgresPool();
        console.log(`${traceId} 使用新连接池重试查询`);
        // 递归调用并减少重试次数
        return await query(sql, params, retryCount - 1, retryDelay * 1.5); // 指数退避
      } catch (retryError) {
        const retryErrorMsg = retryError instanceof Error ? retryError.message : '重试失败';
        console.error(`${traceId} 重试查询失败:`, retryErrorMsg);
        throw new Error(`${traceId} 数据库连接错误，重试失败: ${retryErrorMsg}`);
      }
    }
    
    throw error;
  }
}

/**
 * 执行事务
 * 支持多个SQL操作在同一个事务中执行，保证数据一致性
 * @param {Function} callback - 事务回调函数，接收client参数
 * @returns {Promise<any>} 事务执行结果
 */
async function transaction(callback: (client: any) => Promise<any>): Promise<any> {
  const pool = getPostgresPool();
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('PostgreSQL事务执行失败:', errorMessage);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * 检查数据库连接状态
 * 用于健康检查或监控数据库连接状态
 * @returns {Promise<boolean>} 连接是否正常
 */
async function checkConnection(): Promise<boolean> {
  try {
    const pool = getPostgresPool();
    const result = await pool.query('SELECT 1 as test');
    return result.rows[0].test === 1;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('PostgreSQL连接检查失败:', errorMessage);
    return false;
  }
}

/**
 * 关闭数据库连接池
 * 在应用关闭时调用，释放数据库连接资源
 */
async function closeConnectionPool(): Promise<void> {
  if (postgresPool) {
    await postgresPool.end();
    postgresPool = null;
    console.log('PostgreSQL连接池已关闭');
  }
}

/**
 * 获取连接池统计信息
 * 用于监控连接池状态
 * @returns {object} 连接池统计信息
 */
function getPoolStats(): object {
  const pool = getPostgresPool();
  return {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
  };
}

export {
  getPostgresPool,
  query,
  transaction,
  checkConnection,
  closeConnectionPool,
  getPoolStats,
  getPostgreSQLConfig,
};

export type { PostgreSQLConfig };