# GitHub + jsDelivr 图床集成使用指南

## 概述

本项目已集成 GitHub + jsDelivr 图床方案，用于存储黑名单记录中的证据图片。该方案提供：
- 🆓 **完全免费**：GitHub仓库存储 + jsDelivr CDN加速
- 🌍 **全球加速**：jsDelivr提供全球CDN网络
- 🔒 **永久存储**：GitHub仓库提供版本控制和永久存储
- ⚡ **高性能**：CDN加速确保快速访问

## 配置步骤

### 1. 创建GitHub仓库

1. 登录 GitHub，创建一个新的公开仓库
2. 仓库名称建议：`your-username-images`（例如：`zhangsan-images`）
3. 仓库描述："图片存储仓库"
4. 选择公开仓库（Public）
5. 不勾选 "Initialize this repository with a README"

### 2. 生成个人访问令牌

1. 进入 GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 点击 "Generate new token" → "Generate new token (classic)"
3. 设置令牌信息：
   - **Note**: "UU项目图片上传"
   - **Expiration**: 建议选择 "No expiration"（无期限）
   - **Scopes**: 勾选 `repo`（完全控制仓库）
4. 点击 "Generate token"，复制生成的令牌（只会显示一次）

### 3. 配置环境变量

1. 复制 `.env.local.example` 文件为 `.env.local`
2. 编辑 `.env.local` 文件，填写实际配置：

```env
# GitHub图床配置
GITHUB_TOKEN=ghp_your_actual_token_here
GITHUB_OWNER=your_github_username
GITHUB_REPO=your_image_repository_name

# 可选配置（使用默认值可省略）
GITHUB_BRANCH=main
GITHUB_FOLDER=images
```

### 4. 验证配置

重启开发服务器后，访问黑名单添加页面，尝试上传图片验证配置是否成功。

## 技术原理

### 上传流程

```mermaid
graph LR
    A[用户选择图片] --> B[前端上传到API]
    B --> C[GitHub上传服务]
    C --> D[上传到GitHub仓库]
    D --> E[生成jsDelivr CDN URL]
    E --> F[返回给前端显示]
```

### URL生成规则

- **GitHub原始URL**: `https://github.com/owner/repo/blob/branch/images/filename.jpg`
- **jsDelivr CDN URL**: `https://cdn.jsdelivr.net/gh/owner/repo@branch/images/filename.jpg`

## 功能特性

### 1. 智能文件管理
- **自动命名**: 使用时间戳+随机字符串确保文件名唯一
- **分类存储**: 按黑名单ID自动分类存储图片
- **格式验证**: 支持 JPEG、PNG、GIF、WebP 格式
- **大小限制**: 单文件最大10MB

### 2. 上传状态显示
- **实时进度**: 显示上传进度百分比
- **状态提示**: 成功/失败状态提示
- **多文件支持**: 支持批量上传

### 3. 图片管理
- **预览功能**: 缩略图预览
- **删除功能**: 支持删除图片（同时从GitHub删除）
- **悬停效果**: 鼠标悬停显示操作提示

## API接口

### 上传图片
```http
POST /api/upload/github
Content-Type: multipart/form-data

file: [图片文件]
path: [可选]自定义存储路径
```

**响应示例**:
```json
{
  "success": true,
  "message": "图片上传成功",
  "data": {
    "url": "https://cdn.jsdelivr.net/gh/owner/repo@main/images/filename.jpg",
    "githubUrl": "https://github.com/owner/repo/blob/main/images/filename.jpg",
    "fileName": "filename.jpg"
  }
}
```

### 删除图片
```http
DELETE /api/upload/github?path=images/filename.jpg
```

## 故障排除

### 常见问题

1. **上传失败 "GitHub配置缺失"**
   - 检查 `.env.local` 文件是否存在且配置正确
   - 确认环境变量名称拼写正确

2. **上传失败 "权限不足"**
   - 检查 GitHub 令牌是否具有 `repo` 权限
   - 确认令牌未过期

3. **图片无法显示**
   - 检查 GitHub 仓库是否为公开仓库
   - 确认图片路径正确

4. **上传速度慢**
   - 这是正常现象，GitHub API有速率限制
   - 大文件上传需要较长时间

### 调试方法

1. 打开浏览器开发者工具，查看 Network 标签
2. 上传图片时观察 `/api/upload/github` 请求
3. 查看响应状态码和错误信息

## 最佳实践

### 1. 仓库管理
- 定期清理不需要的图片
- 使用分支管理不同环境的图片
- 为仓库添加合适的 README 说明

### 2. 图片优化
- 上传前压缩图片减少文件大小
- 使用合适的图片格式（WebP优先）
- 控制图片尺寸避免过大

### 3. 安全考虑
- GitHub令牌妥善保管，不要提交到代码仓库
- 定期轮换访问令牌
- 监控仓库的访问日志

## 扩展功能

### 未来可添加的功能
- [ ] 图片压缩处理
- [ ] 图片格式自动转换
- [ ] 批量下载功能
- [ ] 图片水印添加
- [ ] 图片信息统计

## 技术支持

如遇到问题，请检查：
1. GitHub仓库配置是否正确
2. 环境变量是否设置
3. 网络连接是否正常
4. 浏览器控制台错误信息

如需进一步帮助，请提供具体的错误信息和操作步骤。