/**
 * Supabase直接数据库连接配置
 * 使用6543端口连接字符串进行直接数据库操作
 * 适用于需要直接SQL查询的场景
 */

import { Pool } from 'pg';

/**
 * Supabase数据库配置接口
 * 定义直接数据库连接所需的参数类型
 */
interface SupabaseDatabaseConfig {
  connectionString: string;
  maxConnections: number;
  idleTimeout: number;
  connectionTimeout: number;
}

/**
 * 获取Supabase数据库配置
 * 从环境变量中读取配置信息
 * @returns {SupabaseDatabaseConfig} Supabase数据库配置对象
 */
function getSupabaseDatabaseConfig(): SupabaseDatabaseConfig {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('Supabase数据库配置缺失：请设置DATABASE_URL环境变量');
  }

  return {
    connectionString,
    maxConnections: parseInt(process.env.DATABASE_MAX_CONNECTIONS || '10'),
    idleTimeout: parseInt(process.env.DATABASE_IDLE_TIMEOUT || '30000'),
    connectionTimeout: parseInt(process.env.DATABASE_CONNECTION_TIMEOUT || '60000'),
  };
}

/**
 * 获取PostgreSQL连接池
 * 使用延迟初始化，避免模块加载时立即创建连接池
 * @returns {Pool} PostgreSQL连接池实例
 */
let poolInstance: Pool | null = null;

function getPool(): Pool {
  if (!poolInstance) {
    const config = getSupabaseDatabaseConfig();
    poolInstance = new Pool({
      connectionString: config.connectionString,
      max: config.maxConnections,
      idleTimeoutMillis: config.idleTimeout,
      connectionTimeoutMillis: config.connectionTimeout,
      // SSL配置（Supabase要求SSL连接）
      ssl: {
        rejectUnauthorized: false
      },
      // 连接参数
      application_name: 'uu-social-app',
    });
  }
  return poolInstance;
}

/**
 * 执行SQL查询
 * 封装通用的查询方法，支持参数化查询防止SQL注入
 * @param {string} sql - SQL查询语句
 * @param {any[]} params - 查询参数数组
 * @returns {Promise<any>} 查询结果
 */
async function query(sql: string, params: any[] = []): Promise<any> {
  const pool = getPool();
  const client = await pool.connect();
  
  try {
    console.log(`[Supabase Database] 执行查询: ${sql}`, params);
    const result = await client.query(sql, params);
    return result.rows;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('[Supabase Database] 查询错误:', errorMessage);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * 执行事务
 * 支持多个SQL操作在同一个事务中执行，保证数据一致性
 * @param {Function} callback - 事务回调函数，接收client参数
 * @returns {Promise<any>} 事务执行结果
 */
async function transaction(callback: (client: any) => Promise<any>): Promise<any> {
  const pool = getPool();
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('[Supabase Database] 事务执行失败:', errorMessage);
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
    const pool = getPool();
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    return true;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('[Supabase Database] 连接检查失败:', errorMessage);
    return false;
  }
}

/**
 * 关闭数据库连接池
 * 在应用关闭时调用，释放数据库连接资源
 */
async function closeConnectionPool(): Promise<void> {
  try {
    const pool = getPool();
    await pool.end();
    poolInstance = null; // 重置实例
    console.log('[Supabase Database] 连接池已关闭');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('[Supabase Database] 关闭连接池失败:', errorMessage);
  }
}

/**
 * 获取数据库连接池统计信息
 * 用于监控连接池状态
 * @returns {object} 连接池统计信息
 */
function getPoolStats(): object {
  const pool = getPool();
  return {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
  };
}

/**
 * 创建表结构（如果不存在）
 * 用于初始化数据库表结构
 * @returns {Promise<void>}
 */
async function createTablesIfNotExists(): Promise<void> {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) UNIQUE NOT NULL,
      nickname VARCHAR(100) NOT NULL,
      avatar_url TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  const createPostsTable = `
    CREATE TABLE IF NOT EXISTS posts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      images JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  try {
    await query(createUsersTable);
    await query(createPostsTable);
    console.log('[Supabase Database] 表结构初始化完成');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('[Supabase Database] 表结构初始化失败:', errorMessage);
    throw error;
  }
}

export {
  getPool,
  query,
  transaction,
  checkConnection,
  closeConnectionPool,
  getPoolStats,
  createTablesIfNotExists,
};

export type { SupabaseDatabaseConfig };