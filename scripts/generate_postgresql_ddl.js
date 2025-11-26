/**
 * 生成PostgreSQL DDL语句脚本
 * 基于MySQL表结构生成PostgreSQL的CREATE TABLE和索引语句
 * 
 * 使用说明：
 * 1. 运行: node scripts/generate_postgresql_ddl.js
 * 2. 将生成的SQL语句复制到Supabase SQL编辑器中执行
 */

const mysql = require('mysql2/promise');

// MySQL数据库配置
const mysqlConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'your_mysql_password', // 请替换为实际密码
  database: 'uu'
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
    let defaultValue = '';
    
    if (col.Default && col.Default !== 'None') {
      if (col.Default === 'CURRENT_TIMESTAMP') {
        defaultValue = 'DEFAULT CURRENT_TIMESTAMP';
      } else if (col.Default === 'uuid()') {
        defaultValue = 'DEFAULT gen_random_uuid()'; // PostgreSQL的UUID生成函数
      } else {
        defaultValue = `DEFAULT '${col.Default}'`;
      }
    }
    
    return `  ${col.Field} ${convertDataType(col.Type)} ${nullable} ${defaultValue}`.trim();
  });
  
  // 添加主键约束
  const primaryKeys = columns.filter(col => col.Key === 'PRI').map(col => col.Field);
  if (primaryKeys.length > 0) {
    columnDefs.push(`  PRIMARY KEY (${primaryKeys.join(', ')})`);
  }
  
  return `-- 创建表: ${tableName}\nCREATE TABLE IF NOT EXISTS ${tableName} (\n${columnDefs.join(',\n')}\n);\n`;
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
    indexes.push(`-- 为表 ${tableName} 的 ${col.Field} 字段创建唯一索引\nCREATE UNIQUE INDEX IF NOT EXISTS idx_${tableName}_${col.Field}_unique ON ${tableName}(${col.Field});`);
  });
  
  // 为普通索引创建索引
  const indexColumns = columns.filter(col => col.Key === 'MUL');
  indexColumns.forEach(col => {
    indexes.push(`-- 为表 ${tableName} 的 ${col.Field} 字段创建索引\nCREATE INDEX IF NOT EXISTS idx_${tableName}_${col.Field} ON ${tableName}(${col.Field});`);
  });
  
  return indexes;
}

/**
 * 生成PostgreSQL DDL语句
 */
async function generatePostgreSQLDDL() {
  let mysqlConnection;
  
  try {
    console.log('🚀 开始生成PostgreSQL DDL语句...');
    
    // 连接MySQL数据库
    console.log('📊 连接MySQL数据库...');
    mysqlConnection = await mysql.createConnection(mysqlConfig);
    
    // 获取MySQL中的所有表
    console.log('📋 获取MySQL表结构...');
    const [tables] = await mysqlConnection.execute('SHOW TABLES');
    const tableNames = tables.map(row => Object.values(row)[0]);
    
    console.log(`发现 ${tableNames.length} 个表: ${tableNames.join(', ')}`);
    
    let ddlScript = `-- PostgreSQL DDL脚本\n-- 基于MySQL数据库结构生成\n-- 生成时间: ${new Date().toISOString()}\n\n`;
    
    // 为每个表生成DDL语句
    for (const tableName of tableNames) {
      console.log(`🔄 处理表: ${tableName}`);
      
      // 获取表结构
      const [columns] = await mysqlConnection.execute(`DESCRIBE ${tableName}`);
      
      // 生成CREATE TABLE语句
      const createTableSQL = generateCreateTableSQL(tableName, columns);
      ddlScript += createTableSQL + '\n';
      
      // 生成索引语句
      const indexSQLs = generateIndexSQL(tableName, columns);
      if (indexSQLs.length > 0) {
        ddlScript += `-- 为表 ${tableName} 创建索引\n`;
        ddlScript += indexSQLs.join('\n') + '\n';
      }
      
      ddlScript += '\n';
    }
    
    // 输出完整的DDL脚本
    console.log('\n📄 生成的PostgreSQL DDL脚本:');
    console.log('='.repeat(80));
    console.log(ddlScript);
    console.log('='.repeat(80));
    
    // 将DDL脚本保存到文件
    const fs = require('fs');
    fs.writeFileSync('postgresql_ddl.sql', ddlScript);
    console.log('💾 DDL脚本已保存到: postgresql_ddl.sql');
    
    console.log('\n🎉 DDL生成完成！');
    console.log('📋 使用说明:');
    console.log('1. 将生成的SQL语句复制到Supabase SQL编辑器中');
    console.log('2. 依次执行每个CREATE TABLE语句');
    console.log('3. 执行索引创建语句');
    
    return ddlScript;
    
  } catch (error) {
    console.error('❌ 生成过程中发生错误:', error);
  } finally {
    if (mysqlConnection) {
      await mysqlConnection.end();
      console.log('🔌 MySQL连接已关闭');
    }
  }
}

// 执行生成
if (require.main === module) {
  generatePostgreSQLDDL()
    .catch(error => {
      console.error('生成失败:', error);
      process.exit(1);
    });
}

module.exports = {
  generatePostgreSQLDDL,
  convertDataType,
  generateCreateTableSQL
};