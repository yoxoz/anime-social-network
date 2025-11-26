/**
 * 应用常量定义
 * 包含存储键名、API端点、配置常量等
 */

export const STORAGE_KEYS = {
  USER_INFO: 'uu_user_info',
  ACCESS_TOKEN: 'uu_access_token',
  THEME_MODE: 'uu_theme_mode',
} as const;

// 帖子分类配置
export const POST_CATEGORIES = [
  { value: "original", label: "原创", color: "#ff6b6b" },
  { value: "customization", label: "定制", color: "#4ecdc4" },
  { value: "label_mark", label: "水印", color: "#45b7d1" },
  { value: "material", label: "素材", color: "#96ceb4" },
  { value: "adorable_mark", label: "懒宝宝", color: "#feca57" },
  { value: "other", label: "其他", color: "#ff9ff3" }
];

// 获取分类标签颜色
export const getCategoryColor = (category: string) => {
  const found = POST_CATEGORIES.find(cat => cat.value === category);
  return found ? found.color : "#6c757d";
};

// 获取分类显示标签
export const getCategoryLabel = (category: string) => {
  const found = POST_CATEGORIES.find(cat => cat.value === category);
  return found ? found.label : "未知分类";
};
export const USER_IDENTITY = {
  GUEST: '游客',
  USER: 'UU的宝宝',
  COP: '小警官',
  AGENT: '代理',
  ADMIN: '委员'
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