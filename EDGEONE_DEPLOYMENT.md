# EdgeOne 部署指南

## 概述
本文档说明如何将项目部署到腾讯云 EdgeOne 平台，包括环境变量配置和部署步骤。

## 环境变量配置

### 必需的环境变量
在 EdgeOne 控制台中设置以下环境变量：

```bash
# 运行环境标识
NODE_ENV=production

# 生产数据库配置（腾讯云数据库）
DATABASE_HOST=你的腾讯云数据库主机地址.cdb.tencentcdb.com
DATABASE_PORT=3306
DATABASE_NAME=xiangning_prod
DATABASE_USERNAME=你的生产数据库用户名
DATABASE_PASSWORD=你的生产数据库密码

# 连接池优化配置
DATABASE_CONNECTION_LIMIT=20
DATABASE_ACQUIRE_TIMEOUT=30000
DATABASE_TIMEOUT=30000
```

### 环境变量说明

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `NODE_ENV` | 运行环境标识 | `production` |
| `DATABASE_HOST` | 腾讯云数据库主机地址 | `xxx.cdb.tencentcdb.com` |
| `DATABASE_NAME` | 生产环境数据库名 | `xiangning_prod` |
| `DATABASE_USERNAME` | 数据库用户名 | 根据腾讯云数据库设置 |
| `DATABASE_PASSWORD` | 数据库密码 | 根据腾讯云数据库设置 |

## 部署前准备

### 1. 数据库准备
- 在腾讯云控制台创建 MySQL 数据库实例
- 创建生产环境数据库 `xiangning_prod`
- 设置数据库用户和权限
- 配置安全组和网络访问规则

### 2. 项目构建
```bash
# 构建生产版本
npm run build

# 检查构建产物
ls -la .next/
```

### 3. 环境变量验证
创建临时验证脚本检查环境变量：

```javascript
// check-env.js
console.log('环境变量检查:');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('DATABASE_HOST:', process.env.DATABASE_HOST ? '已设置' : '未设置');
console.log('DATABASE_NAME:', process.env.DATABASE_NAME ? '已设置' : '未设置');
```

## EdgeOne 部署步骤

### 方式一：控制台部署
1. 登录腾讯云 EdgeOne 控制台
2. 创建新的边缘应用
3. 上传构建产物（.next 目录）
4. 在应用设置中配置环境变量
5. 设置启动命令：`npm start`
6. 部署并测试

### 方式二：CLI 部署（如果支持）
```bash
# 安装 EdgeOne CLI
npm install -g @tencent/edgeone-cli

# 登录
edgeone login

# 部署
edgeone deploy --env production
```

## 数据库迁移

### 1. 导出开发环境数据
```bash
# 从本地数据库导出结构
mysqldump -u root -p xiangning_dev --no-data > schema.sql

# 导出数据（如果需要）
mysqldump -u root -p xiangning_dev --no-create-info > data.sql
```

### 2. 导入到生产环境
```bash
# 连接到腾讯云数据库
mysql -h your-tencent-db-host -u username -p xiangning_prod < schema.sql
```

## 部署后验证

### 1. 健康检查
访问健康检查端点：
```bash
curl https://your-app.edgeone.tencent.com/api/database/connection
```

预期响应：
```json
{
  "success": true,
  "message": "数据库连接正常",
  "environment": "production"
}
```

### 2. 功能测试
- 测试用户注册/登录功能
- 验证数据读写操作
- 检查错误日志

## 监控和日志

### 1. 监控配置
- 在 EdgeOne 控制台配置监控告警
- 设置数据库连接监控
- 配置性能指标监控

### 2. 日志查看
- 访问 EdgeOne 日志中心
- 查看应用运行日志
- 监控错误和异常

## 故障排除

### 常见问题

#### 1. 数据库连接失败
```bash
# 检查网络连通性
telnet your-tencent-db-host.cdb.tencentcdb.com 3306

# 检查安全组配置
# 确保 EdgeOne 的出口 IP 在数据库白名单中
```

#### 2. 环境变量未生效
- 确认环境变量名称拼写正确
- 检查变量值是否包含特殊字符
- 重启应用使配置生效

#### 3. 内存不足
- 检查应用内存使用情况
- 优化数据库连接池配置
- 考虑升级 EdgeOne 实例规格

## 最佳实践

### 1. 安全实践
- 使用强密码
- 定期轮换数据库密码
- 启用数据库 SSL 连接
- 配置防火墙和安全组

### 2. 性能优化
- 使用连接池管理数据库连接
- 启用缓存机制
- 优化数据库查询
- 监控资源使用情况

### 3. 备份策略
- 定期备份数据库
- 配置自动备份
- 测试恢复流程

## 相关文档

- [腾讯云 EdgeOne 文档](https://cloud.tencent.com/document/product/1552)
- [Next.js 部署指南](https://nextjs.org/docs/deployment)
- [MySQL 最佳实践](https://dev.mysql.com/doc/refman/8.0/en/best-practices.html)

---

**注意**: 部署前请确保已备份重要数据，并在测试环境充分验证。