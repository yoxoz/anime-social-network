# 腾讯云数据库连接配置指南

## 概述

本文档详细说明如何在 Next.js 项目中配置和连接腾讯云数据库。项目已经配置了完整的数据库连接框架，支持 MySQL 数据库。

## 环境要求

- Node.js 16.0 或更高版本
- 腾讯云数据库实例（MySQL）
- 数据库连接信息（主机、端口、用户名、密码）

## 配置步骤

### 1. 获取腾讯云数据库连接信息

登录腾讯云控制台，获取以下信息：

1. **数据库主机地址**：形如 `cdb-xxxxxxxx.cdb.tencentcdb.com`
2. **数据库端口**：通常为 `3306`
3. **数据库名称**：你创建的数据库名称
4. **用户名**：数据库用户名
5. **密码**：数据库密码

### 2. 配置环境变量

编辑 `.env.local` 文件，填入你的实际数据库信息：

```bash
# 腾讯云数据库连接配置
DATABASE_HOST=你的数据库主机地址.cdb.tencentcdb.com
DATABASE_PORT=3306
DATABASE_NAME=你的数据库名称
DATABASE_USERNAME=你的用户名
DATABASE_PASSWORD=你的密码

# 连接池配置（可选）
DATABASE_CONNECTION_LIMIT=10
DATABASE_ACQUIRE_TIMEOUT=60000
DATABASE_TIMEOUT=60000
```

### 3. 安装依赖

项目已经配置了 `mysql2` 依赖，运行以下命令安装：

```bash
npm install
```

### 4. 测试连接

1. 启动开发服务器：
   ```bash
   npm run dev
   ```

2. 访问测试页面：
   - 打开浏览器访问 `http://localhost:3000/database-test`
   - 按照页面提示测试数据库连接

## 数据库架构

### 核心文件结构

```
src/
├── lib/
│   └── database.ts          # 数据库连接核心工具
├── app/
│   ├── api/
│   │   ├── database/
│   │   │   ├── connection/route.ts    # 连接测试API
│   │   │   └── init/route.ts          # 数据库初始化API
│   │   └── users/route.ts             # 用户管理API
│   └── database-test/page.tsx         # 测试页面
├── scripts/
│   └── init-database.ts     # 数据库初始化脚本
```

### 数据库表结构

项目包含以下表结构：

#### users 表（用户表）
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### examples 表（示例表）
```sql
CREATE TABLE examples (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## API 接口说明

### 数据库连接测试

**端点**: `GET /api/database/connection`

测试数据库连接状态，返回连接信息和状态。

### 数据库初始化

**端点**: `GET /api/database/init`

创建数据库表结构和插入示例数据。

### 用户管理接口

#### 获取用户列表
**端点**: `GET /api/users`

参数：
- `page`：页码（默认1）
- `limit`：每页数量（默认10）
- `search`：搜索关键词

#### 创建用户
**端点**: `POST /api/users`

请求体：
```json
{
  "name": "用户名",
  "email": "邮箱",
  "password": "密码"
}
```

#### 更新用户
**端点**: `PUT /api/users`

请求体：
```json
{
  "id": "用户ID",
  "name": "新用户名",
  "email": "新邮箱"
}
```

## 使用示例

### 1. 在组件中使用数据库

```tsx
import { query } from '@/lib/database';

async function getUsers() {
  try {
    const users = await query('SELECT * FROM users LIMIT 10');
    return users;
  } catch (error) {
    console.error('查询失败:', error);
    return [];
  }
}
```

### 2. 使用事务

```tsx
import { transaction } from '@/lib/database';

async function createUserWithProfile(userData: any, profileData: any) {
  return await transaction(async (connection) => {
    // 插入用户
    const [userResult] = await connection.execute(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [userData.name, userData.email]
    );
    
    // 插入用户资料
    await connection.execute(
      'INSERT INTO profiles (user_id, bio) VALUES (?, ?)',
      [(userResult as any).insertId, profileData.bio]
    );
    
    return { success: true, userId: (userResult as any).insertId };
  });
}
```

## 安全注意事项

1. **保护数据库密码**：确保 `.env.local` 文件不被提交到版本控制
2. **使用参数化查询**：防止 SQL 注入攻击
3. **连接池管理**：合理配置连接池参数
4. **错误处理**：妥善处理数据库错误，避免信息泄露

## 故障排除

### 常见问题

1. **连接超时**
   - 检查网络连接
   - 确认数据库主机地址和端口正确
   - 检查防火墙设置

2. **认证失败**
   - 确认用户名和密码正确
   - 检查用户权限设置

3. **数据库不存在**
   - 确认数据库名称正确
   - 在腾讯云控制台创建数据库

### 调试方法

1. 查看控制台错误信息
2. 使用测试页面进行连接测试
3. 检查环境变量配置

## 扩展建议

1. **添加更多表**：根据业务需求扩展数据库表结构
2. **数据验证**：添加输入数据验证逻辑
3. **缓存策略**：为频繁查询添加缓存机制
4. **监控日志**：添加数据库操作日志记录

## 技术支持

如果遇到问题，请检查：
- 腾讯云数据库实例状态
- 网络连接情况
- 环境变量配置
- 数据库用户权限

如需进一步帮助，请参考腾讯云官方文档或联系技术支持。