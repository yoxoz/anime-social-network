# 项目需求
请基于 Next.js 14（App Router）开发一个二次元可爱风格的社交网站，需满足：
1. **核心功能**  
   - 用户注册/登录（JWT + 本地存储）  
   - 帖子发布（文字 + 多图上传）  
   - 首页动态流（分页加载）  
   - 点赞/收藏交互（实时更新）  
2. **设计风格**  
   - 主色调：粉色系（`#ff69b4` 樱花粉 + `#d63384` 玫红渐变）[1](@ref)  
   - 可灵活变通,页面美观即可,无需严格遵守设计规范
   - 也可适当使用孟菲斯色系（`#ffc0cb` 粉红色等其他颜色）[1](@ref) 
   - 背景要足够有特色,不能过于单调,要符合用户审美,要有一定的视觉冲击力,尽量不要使用纯色背景
   - 动态效果：樱花飘落动画、悬浮爱心粒子特效[1](@ref)[3](@ref)  
   - UI元素：玻璃拟态卡片（`backdrop-filter: blur(10px)`）[1](@ref)、圆角按钮  
3. **技术栈**  
   - 前端：Next.js + Tailwind CSS + Framer Motion（动画）  
   - 数据库：现调整为supabase的postgreSQL的transaction Pooler进行连接(原本地MySQL),连接6543端口
   - 数据库URL:postgresql://postgres.gcisqfxyufqzzadtoart:[Sefjil2390.]@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres
   host:
aws-1-ap-southeast-1.pooler.supabase.com

port:
6543

database:
postgres

user:
postgres.gcisqfxyufqzzadtoart

pool_mode:
transaction


 包含用户表、帖子表、评论表、点赞表、收藏表等。
   - 部署：腾讯云 EdgeOne Pages（静态导出 + 边缘函数）[9](@ref)[11](@ref)  
4. **适配性**  
   - 移动端优先（响应式断点：`sm:`, `md:`）  
   - 旧浏览器降级方案（不支持 CSS 滤镜时替换为纯色背景）[1](@ref)  
   ### 项目概述
开发一个 Next.js 14 前端项目，需要完美适配移动端和桌面端，提供一致、流畅的用户体验。本项目主要面向 [说明用户群体，例如：普通消费者/内部管理员]，采用移动优先的设计策略。

### 核心功能需求
- **响应式布局**：页面布局应能根据屏幕尺寸自动调整，例如：
    - 移动端：单列布局，导航栏为抽屉式。
    - 平板端：可考虑双列弹性布局[10](@ref)。
    - 桌面端：多列布局（如三栏布局[10](@ref)）。
- **组件适配**：关键组件（如导航栏、表格、表单、图片）需针对不同设备优化交互和显示。
- **触摸友好**：在移动设备上，按钮和链接等交互元素应有足够大的触摸目标[4](@ref)[6](@ref)。

### 非功能需求
- **性能**：考虑移动端网络状况，对图片等资源进行优化[9](@ref)。
- **可访问性**：遵循 WCAG 标准，确保色弱、视力不佳用户也可顺畅使用[6](@ref)。
- **浏览器兼容**：需兼容主流移动浏览器（如 Chrome Mobile, Safari）和桌面浏览器。

### 技术栈与规范
- **框架**: Next.js 14 (使用 App Router模式)。
- **样式方案**: 使用 Tailwind CSS 实现响应式设计[2](@ref)[4](@ref)。（*或者指定其他方案，如 CSS Modules with Sass*）
- **交互增强**: 考虑使用 `framer-motion` 为移动端添加轻量级手势动画[4](@ref)。
- **代码规范**: 使用 TypeScript 和 ESLint 保证代码质量。