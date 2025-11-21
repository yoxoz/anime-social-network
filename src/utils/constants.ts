/**
 * 应用常量定义
 * 包含存储键名、API端点、配置常量等
 */

export const STORAGE_KEYS = {
  USER_INFO: 'uu_user_info',
  ACCESS_TOKEN: 'uu_access_token',
  THEME_MODE: 'uu_theme_mode',
} as const;

export const API_ENDPOINTS = {
  // 认证相关
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  REFRESH_TOKEN: '/api/auth/refresh',
  
  // 用户相关
  USER_PROFILE: '/api/auth/me',
  UPDATE_PROFILE: '/api/user/update',
  
  // 帖子相关
  POSTS: '/api/posts',
  CREATE_POST: '/api/posts/create',
  LIKE_POST: '/api/posts/like',
  UNLIKE_POST: '/api/posts/unlike',
  FAVORITE_POST: '/api/posts/favorite',
  UNFAVORITE_POST: '/api/posts/unfavorite',
  
  // 交互相关
  INTERACTIONS: '/api/interactions',
  
  // 文件上传
  UPLOAD_IMAGE: '/api/upload/image',
} as const;

export const APP_CONFIG = {
  // 分页配置
  PAGE_SIZE: 10,
  INFINITE_SCROLL_THRESHOLD: 200,
  
  // 上传配置
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  MAX_IMAGES_PER_POST: 9,
  
  // 动画配置
  ANIMATION_DURATION: 300,
  TRANSITION_DURATION: 200,
  
  // 响应式断点
  BREAKPOINTS: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  },
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  UNAUTHORIZED: '请先登录',
  FORBIDDEN: '没有权限执行此操作',
  NOT_FOUND: '资源不存在',
  SERVER_ERROR: '服务器内部错误',
  VALIDATION_ERROR: '输入数据验证失败',
  
  // 认证相关
  MISSING_REQUIRED_FIELDS: '缺少必填字段',
  INVALID_CREDENTIALS: '用户名或密码错误',
  USER_EXISTS: '用户已存在',
  PASSWORD_TOO_WEAK: '密码强度不足',
  INVALID_EMAIL: '邮箱格式不正确',
  USERNAME_EXISTS: '用户名已存在',
  EMAIL_EXISTS: '邮箱已存在',
  WEAK_PASSWORD: '密码长度至少6位',
  USER_NOT_FOUND: '用户不存在',
  ACCOUNT_DISABLED: '账户已被禁用',
  INVALID_TOKEN: '无效的令牌',
  SESSION_EXPIRED: '会话已过期',
  USER_CREATION_FAILED: '用户创建失败',
  INTERNAL_SERVER_ERROR: '服务器内部错误，请稍后重试',
  INVALID_INVITER: '邀请人UU号不存在',
  SELF_INVITATION_NOT_ALLOWED: '不能邀请自己哦~',
  
  // 上传相关
  FILE_TOO_LARGE: '文件大小超过限制',
  INVALID_FILE_TYPE: '不支持的文件类型',
  UPLOAD_FAILED: '文件上传失败',
} as const;

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: '登录成功',
  REGISTER_SUCCESS: '注册成功',
  LOGOUT_SUCCESS: '已退出登录',
  POST_CREATED: '帖子发布成功',
  POST_UPDATED: '帖子更新成功',
  POST_DELETED: '帖子删除成功',
  PROFILE_UPDATED: '个人信息更新成功',
  USER_INFO_RETRIEVED: '用户信息获取成功',
} as const;

// 日志消息常量
export const LOG_MESSAGES = {
  // API错误日志
  API_ERROR: {
    USER_INFO: '获取用户信息API错误:',
    REGISTER: '注册API错误:',
    LOGIN: '登录API错误:',
    LOGOUT: '登出API错误:',
    POST_CREATE: '创建帖子API错误:',
    POST_UPDATE: '更新帖子API错误:',
    POST_DELETE: '删除帖子API错误:',
    UPLOAD: '文件上传API错误:',
  },
  // 认证相关日志
  AUTH_ERROR: {
    TOKEN_EXPIRED: '令牌已过期:',
    TOKEN_INVALID: '无效令牌:',
    SESSION_EXPIRED: '会话已过期:',
  },
  // 数据库相关日志
  DATABASE_ERROR: {
    CONNECTION: '数据库连接错误:',
    QUERY: '数据库查询错误:',
    INSERT: '数据库插入错误:',
    UPDATE: '数据库更新错误:',
    DELETE: '数据库删除错误:',
  },
} as const;