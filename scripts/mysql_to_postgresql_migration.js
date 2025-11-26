/**
 * MySQL到PostgreSQL数据库迁移脚本
 * 将本地MySQL数据库的表结构和字段迁移到PostgreSQL云数据库
 * 
 * 使用说明：
 * 1. 确保本地MySQL服务运行正常
 * 2. 确保PostgreSQL云数据库连接正常
 * 3. 运行: node scripts/mysql_to_postgresql_migration.js
 */

const mysql = require('mysql2/promise');
const { Pool } = require('pg');

// 数据库配置
const mysqlConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'your_mysql_password', // 请替换为实际密码
  database: 'uu'
};

const postgresConfig = {
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres.gcisqfxyufqzzadtoart:[Sefjil2390.]@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 20000
};

/**
 * 将MySQL数据类型转换为PostgreSQL数据类型
 * @param {string} mysqlType - MySQL数据类型
 * @returns {string} PostgreSQL数据类型
 */
function convertDataType(mysqlType) {
  const type = mysqlType.toLowerCase();
  
  if (type.includes('varchar')) {
    const match = type.match(/varchar\((\d+)\)/);
    return match ? `varchar(${match[1]})` : 'varchar';
  }
  
  if (type.includes('int')) {
    return 'integer';
  }
  
  if (type.includes('text')) {
    return 'text';
  }
  
  if (type.includes('timestamp')) {
    return 'timestamp';
  }
  
  if (type.includes('json')) {
    return 'jsonb'; // PostgreSQL推荐使用jsonb
  }
  
  return type;
}

/**
 * 生成PostgreSQL的CREATE TABLE语句
 * @param {string} tableName - 表名
 * @param {Array} columns - 列定义数组
 * @returns {string} CREATE TABLE语句
 */
function generateCreateTableSQL(tableName, columns) {
  const columnDefs = columns.map(col => {
    const nullable = col.Null === 'YES' ? 'NULL' : 'NOT NULL';
    const defaultValue = col.Default && col.Default !== 'None' 
      ? `DEFAULT ${col.Default === 'CURRENT_TIMESTAMP' ? 'CURRENT_TIMESTAMP' : `'${col.Default}'`}` 
      : '';
    
    return `  ${col.Field} ${convertDataType(col.Type)} ${nullable} ${defaultValue}`.trim();
  });
  
  // 添加主键约束
  const primaryKeys = columns.filter(col => col.Key === 'PRI').map(col => col.Field);
  if (primaryKeys.length > 0) {
    columnDefs.push(`  PRIMARY KEY (${primaryKeys.join(', ')})`);
  }
  
  return `CREATE TABLE IF NOT EXISTS ${tableName} (\n${columnDefs.join(',\n')}\n);`;
}

/**
 * 生成索引创建语句
 * @param {string} tableName - 表名
 * @param {Array} columns - 列定义数组
 * @returns {Array} 索引创建语句数组
 */
function generateIndexSQL(tableName, columns) {
  const indexes = [];
  
  // 为UNIQUE约束创建唯一索引
  const uniqueColumns = columns.filter(col => col.Key === 'UNI');
  uniqueColumns.forEach(col => {
    indexes.push(`CREATE UNIQUE INDEX IF NOT EXISTS idx_${tableName}_${col.Field}_unique ON ${tableName}(${col.Field});`);
  });
  
  // 为普通索引创建索引
  const indexColumns = columns.filter(col => col.Key === 'MUL');
  indexColumns.forEach(col => {
    indexes.push(`CREATE INDEX IF NOT EXISTS idx_${tableName}_${col.Field} ON ${tableName}(${col.Field});`);
  });
  
  return indexes;
}

/**
 * 主迁移函数
 */
async function migrateDatabase() {
  let mysqlConnection;
  let postgresPool;
  
  try {
    console.log('🚀 开始数据库迁移...');
    
    // 连接MySQL数据库
    console.log('📊 连接MySQL数据库...');
    mysqlConnection = await mysql.createConnection(mysqlConfig);
    
    // 连接PostgreSQL数据库
    console.log('📊 连接PostgreSQL数据库...');
    postgresPool = new Pool(postgresConfig);
    
    // 获取MySQL中的所有表
    console.log('📋 获取MySQL表结构...');
    const [tables] = await mysqlConnection.execute('SHOW TABLES');
    const tableNames = tables.map(row => Object.values(row)[0]);
    
    console.log(`发现 ${tableNames.length} 个表: ${tableNames.join(', ')}`);
    
    // 为每个表执行迁移
    for (const tableName of tableNames) {
      console.log(`\n🔄 迁移表: ${tableName}`);
      
      // 获取表结构
      const [columns] = await mysqlConnection.execute(`DESCRIBE ${tableName}`);
      
      // 生成PostgreSQL的CREATE TABLE语句
      const createTableSQL = generateCreateTableSQL(tableName, columns);
      console.log('生成的SQL:', createTableSQL);
      
      // 在PostgreSQL中创建表
      await postgresPool.query(createTableSQL);
      console.log('✅ 表结构创建成功');
      
      // 创建索引
      const indexSQLs = generateIndexSQL(tableName, columns);
      for (const indexSQL of indexSQLs) {
        await postgresPool.query(indexSQL);
        console.log(`✅ 索引创建: ${indexSQL}`);
      }
      
      // 迁移数据（可选）
      console.log('📊 开始数据迁移...');
      const [rows] = await mysqlConnection.execute(`SELECT * FROM ${tableName}`);
      
      if (rows.length > 0) {
        const columnNames = columns.map(col => col.Field);
        const placeholders = columnNames.map((_, index) => `$${index + 1}`).join(', ');
        const insertSQL = `INSERT INTO ${tableName} (${columnNames.join(', ')}) VALUES (${placeholders})`;
        
        for (const row of rows) {
          const values = columnNames.map(colName => row[colName]);
          await postgresPool.query(insertSQL, values);
        }
        
        console.log(`✅ 数据迁移完成: ${rows.length} 条记录`);
      } else {
        console.log('ℹ️  表为空，跳过数据迁移');
      }
    }
    
    console.log('\n🎉 数据库迁移完成！');
    
  } catch (error) {
    console.error('❌ 迁移过程中发生错误:', error);
  } finally {
    // 关闭连接
    if (mysqlConnection) {
      await mysqlConnection.end();
      console.log('🔌 MySQL连接已关闭');
    }
    if (postgresPool) {
      await postgresPool.end();
      console.log('🔌 PostgreSQL连接池已关闭');
    }
  }
}

/**
 * 验证迁移结果
 */
async function verifyMigration() {
  const postgresPool = new Pool(postgresConfig);
  
  try {
    console.log('\n🔍 验证迁移结果...');
    
    // 检查表是否存在
    const tables = ['users', 'posts', 'comments', 'favorites', 'follows', 'user_sessions', 'blacklist_records'];
    
    for (const tableName of tables) {
      const result = await postgresPool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        );
      `, [tableName]);
      
      if (result.rows[0].exists) {
        console.log(`✅ 表 ${tableName} 存在`);
        
        // 检查记录数量
        const countResult = await postgresPool.query(`SELECT COUNT(*) FROM ${tableName}`);
        console.log(`  记录数量: ${countResult.rows[0].count}`);
      } else {
        console.log(`❌ 表 ${tableName} 不存在`);
      }
    }
    
  } catch (error) {
    console.error('验证过程中发生错误:', error);
  } finally {
    await postgresPool.end();
  }
}

// 执行迁移
if (require.main === module) {
  migrateDatabase()
    .then(() => verifyMigration())
    .catch(error => {
      console.error('迁移失败:', error);
      process.exit(1);
    });
}

module.exports = {
  migrateDatabase,
  verifyMigration,
  convertDataType,
  generateCreateTableSQL
};