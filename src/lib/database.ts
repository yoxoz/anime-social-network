import * as mysql from 'mysql2/promise';

/**
 * 数据库连接配置接口
 * 定义数据库连接所需的参数类型
 */
interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  connectionLimit: number;
  acquireTimeout: number;
  timeout: number;
  environment: string;
}

/**
 * 获取数据库配置
 * 从环境变量中读取配置信息，支持多环境配置
 * @returns {DatabaseConfig} 数据库配置对象
 */
function getDatabaseConfig(): DatabaseConfig {
  const environment = process.env.NODE_ENV || 'development';
  
  // 根据环境设置默认值
  const defaultConfig = {
    development: {
      host: 'localhost',
      database: 'uu',
      connectionLimit: 5,
      acquireTimeout: 30000,
      timeout: 30000,
    },
    production: {
      host: 'your-tencent-db-host.cdb.tencentcdb.com',
      database: 'uu',
      connectionLimit: 10,
      acquireTimeout: 60000,
      timeout: 60000,
    },
    test: {
      host: 'localhost',
      database: 'uu_test',
      connectionLimit: 2,
      acquireTimeout: 10000,
      timeout: 10000,
    }
  };
  
  const envConfig = defaultConfig[environment as keyof typeof defaultConfig] || defaultConfig.development;
  
  return {
    host: process.env.DATABASE_HOST || envConfig.host,
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    database: process.env.DATABASE_NAME || envConfig.database,
    user: process.env.DATABASE_USERNAME || 'root',
    password: process.env.DATABASE_PASSWORD || 'MySQL.2025',
    connectionLimit: parseInt(process.env.DATABASE_CONNECTION_LIMIT || envConfig.connectionLimit.toString()),
    acquireTimeout: parseInt(process.env.DATABASE_ACQUIRE_TIMEOUT || envConfig.acquireTimeout.toString()),
    timeout: parseInt(process.env.DATABASE_TIMEOUT || envConfig.timeout.toString()),
    environment,
  };
}

// 全局连接池实例
let connectionPool: mysql.Pool | null = null;

/**
 * 获取数据库连接池（单例模式）
 * 避免重复创建连接池，提高性能
 * @returns {Promise<mysql.Pool>} MySQL连接池对象
 */
async function getConnectionPool(): Promise<mysql.Pool> {
  if (connectionPool) {
    return connectionPool;
  }
  
  const config = getDatabaseConfig();
  
  // 使用mysql2标准连接池配置格式
  const poolConfig: mysql.PoolOptions = {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    connectionLimit: config.connectionLimit,
    // 使用mysql2标准参数名 - acquireTimeout在mysql2中可能不支持，使用connectTimeout替代
    connectTimeout: config.acquireTimeout,
    // 字符集和排序规则配置（最佳实践）
    charset: 'utf8mb4',
    // 时区配置
    timezone: '+08:00', // 中国时区
    // SSL配置（生产环境）
    ssl: process.env.NODE_ENV === 'production' ? {
      rejectUnauthorized: false
    } : undefined,
    // 支持多语句查询（谨慎使用）
    multipleStatements: false,
    // 连接池调试
    debug: process.env.NODE_ENV === 'development',
    // 连接池排队配置
    waitForConnections: true,
    queueLimit: 0,
  };
  
  connectionPool = mysql.createPool(poolConfig);

  // 测试连接是否成功
  try {
    const connection = await connectionPool.getConnection();
    const environment = process.env.NODE_ENV || 'development';
    console.log(`✅ ${environment === 'production' ? '腾讯云' : '本地'}数据库连接成功`);
    connection.release();
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error(`❌ ${process.env.NODE_ENV === 'production' ? '腾讯云' : '本地'}数据库连接失败:`, errorMessage);
    connectionPool = null;
    throw error;
  }

  return connectionPool;
}

/**
 * 执行SQL查询
 * 封装通用的查询方法，支持参数化查询防止SQL注入
 * @param {string} sql - SQL查询语句
 * @param {any[]} params - 查询参数数组
 * @returns {Promise<any>} 查询结果
 */
async function query(sql: string, params: any[] = []): Promise<any> {
  const pool = await getConnectionPool();
  
  try {
    const [rows] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('数据库查询错误:', errorMessage);
    throw error;
  }
}

/**
 * 执行事务
 * 支持多个SQL操作在同一个事务中执行，保证数据一致性
 * @param {Function} callback - 事务回调函数，接收connection参数
 * @returns {Promise<any>} 事务执行结果
 */
async function transaction(callback: (connection: mysql.PoolConnection) => Promise<any>): Promise<any> {
  const pool = await getConnectionPool();
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('事务执行失败:', errorMessage);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * 检查数据库连接状态
 * 用于健康检查或监控数据库连接状态
 * @returns {Promise<boolean>} 连接是否正常
 */
async function checkConnection(): Promise<boolean> {
  try {
    const pool = await getConnectionPool();
    const connection = await pool.getConnection();
    connection.release();
    return true;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('数据库连接检查失败:', errorMessage);
    return false;
  }
}

/**
 * 获取数据库连接（直接连接，非连接池）
 * 适用于API路由等需要直接数据库连接的场景
 * @returns {Promise<mysql.Connection>} MySQL连接对象
 */
async function connectToDatabase(): Promise<mysql.Connection> {
  const config = getDatabaseConfig();
  
  const connection = await mysql.createConnection({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    charset: 'utf8mb4',
    timezone: '+08:00',
    ssl: process.env.NODE_ENV === 'production' ? {
      rejectUnauthorized: false
    } : undefined,
  });
  
  // 测试连接是否成功
  try {
    await connection.connect();
    const environment = process.env.NODE_ENV || 'development';
    console.log(`✅ ${environment === 'production' ? '腾讯云' : '本地'}数据库连接成功`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error(`❌ ${process.env.NODE_ENV === 'production' ? '腾讯云' : '本地'}数据库连接失败:`, errorMessage);
    throw error;
  }
  
  return connection;
}

/**
 * 关闭数据库连接池
 * 在应用关闭时调用，释放数据库连接资源
 */
async function closeConnectionPool(): Promise<void> {
  if (connectionPool) {
    await connectionPool.end();
    connectionPool = null;
    console.log('数据库连接池已关闭');
  }
}

export {
  getConnectionPool,
  query,
  transaction,
  checkConnection,
  closeConnectionPool,
  getDatabaseConfig,
  connectToDatabase,
};

export type { DatabaseConfig };