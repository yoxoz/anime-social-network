# 本地MySQL数据库配置指南

## 概述

本文档详细说明如何在Windows系统上安装和配置本地MySQL数据库，用于Next.js项目开发环境。

## 本地MySQL安装方法

### 方法1：使用MySQL Installer（推荐）

1. **下载MySQL Installer**
   - 访问 [MySQL官网下载页面](https://dev.mysql.com/downloads/installer/)
   - 下载 MySQL Installer for Windows

2. **安装MySQL**
   - 运行安装程序，选择"Developer Default"模式
   - 按照向导完成安装
   - 设置root用户密码（请记住这个密码）

3. **验证安装**
   - 打开命令提示符，输入：`mysql --version`
   - 应该显示MySQL版本信息

### 方法2：使用XAMPP（简单快捷）

1. **下载XAMPP**
   - 访问 [XAMPP官网](https://www.apachefriends.org/)
   - 下载XAMPP for Windows

2. **安装和启动**
   - 运行安装程序
   - 启动XAMPP控制面板
   - 启动Apache和MySQL服务

3. **访问phpMyAdmin**
   - 打开浏览器访问 `http://localhost/phpmyadmin`
   - 用户名：`root`，密码：空（默认无密码）

## 本地数据库配置步骤

### 1. 创建开发数据库

使用MySQL命令行或phpMyAdmin创建数据库：

```sql
-- 创建开发数据库
CREATE DATABASE xiangning_dev;

-- 查看所有数据库
SHOW DATABASES;
```

### 2. 配置项目环境变量

编辑 `.env.local` 文件，根据你的本地MySQL设置修改：

```bash
# 本地MySQL配置
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_NAME=xiangning_dev
DATABASE_USERNAME=root
DATABASE_PASSWORD=你的本地MySQL密码
```

### 3. 测试本地连接

1. 安装项目依赖：`npm install`
2. 启动开发服务器：`npm run dev`
3. 访问测试页面：`http://localhost:3000/database-test`

## 多环境配置方案

### 环境变量文件结构

建议创建不同的环境变量文件：

- `.env.local` - 本地开发环境（不提交到版本控制）
- `.env.development` - 开发环境
- `.env.production` - 生产环境

### 自动环境检测

Next.js 会自动根据 `NODE_ENV` 加载对应的环境变量：

- 开发环境 (`npm run dev`)：加载 `.env.local` 和 `.env.development`
- 生产环境 (`npm run build` + `npm run start`)：加载 `.env.production`

## 本地开发工作流程

### 1. 启动本地MySQL服务

**使用MySQL Installer：**
- 通过Windows服务启动MySQL
- 或使用MySQL Command Line Client

**使用XAMPP：**
- 启动XAMPP控制面板
- 点击MySQL的"Start"按钮

### 2. 开发测试流程

```bash
# 1. 启动MySQL服务
# 2. 安装项目依赖
npm install

# 3. 启动开发服务器
npm run dev

# 4. 访问测试页面
# 浏览器打开 http://localhost:3000/database-test
```

### 3. 数据库操作

**创建表结构：**
- 访问测试页面点击"初始化数据库"
- 或运行初始化脚本：`npx tsx scripts/init-database.ts`

**管理数据：**
- 使用测试页面的CRUD操作
- 或使用phpMyAdmin图形界面

## 常见问题解决

### 连接被拒绝

**错误信息：** `ECONNREFUSED`

**解决方案：**
1. 检查MySQL服务是否启动
2. 确认端口号是否正确（默认3306）
3. 检查防火墙设置

### 认证失败

**错误信息：** `ER_ACCESS_DENIED_ERROR`

**解决方案：**
1. 确认用户名和密码正确
2. 检查用户权限：`GRANT ALL PRIVILEGES ON xiangning_dev.* TO 'root'@'localhost';`
3. 刷新权限：`FLUSH PRIVILEGES;`

### 数据库不存在

**错误信息：** `ER_BAD_DB_ERROR`

**解决方案：**
1. 创建数据库：`CREATE DATABASE xiangning_dev;`
2. 或修改环境变量中的数据库名称

## 生产环境部署准备

### 1. 创建生产环境配置

创建 `.env.production` 文件：

```bash
# 生产环境 - 腾讯云数据库
DATABASE_HOST=your-tencent-db-host.cdb.tencentcdb.com
DATABASE_PORT=3306
DATABASE_NAME=your_production_database
DATABASE_USERNAME=your_production_username
DATABASE_PASSWORD=your_production_password
```

### 2. 数据迁移

开发完成后，需要将本地数据迁移到生产环境：

1. 导出本地数据：`mysqldump -u root -p xiangning_dev > backup.sql`
2. 导入到生产环境：`mysql -h production-host -u user -p production_db < backup.sql`

### 3. 环境切换测试

在部署前测试生产环境配置：

```bash
# 模拟生产环境
NODE_ENV=production npm run build
NODE_ENV=production npm start
```

## 最佳实践

### 安全建议

1. **不要提交敏感信息**：确保 `.env.local` 在 `.gitignore` 中
2. **使用强密码**：为本地MySQL设置强密码
3. **定期备份**：开发过程中定期备份本地数据

### 开发效率

1. **使用数据库客户端**：推荐使用 MySQL Workbench 或 TablePlus
2. **自动化脚本**：创建数据库重置脚本用于测试
3. **版本控制**：对数据库迁移脚本进行版本控制

### 团队协作

1. **共享数据库结构**：提交数据库迁移脚本
2. **环境一致性**：使用Docker确保开发环境一致
3. **文档完善**：维护数据库设计文档

## 下一步

1. 按照指南安装本地MySQL
2. 配置 `.env.local` 文件
3. 测试数据库连接
4. 开始开发功能

如有问题，请参考本文档的故障排除部分或查看项目中的详细文档。