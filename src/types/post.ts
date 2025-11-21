// Post相关类型定义

export interface Post {
  id: string;
  user_id: string;
  uu: string;
  title?: string;
  content: string;
  images?: string[];
  class?: string;
  value?: number;
  comments_count?: number;
  favorites_count?: number;
  created_at: string;
  owner_count?: number;
}

export interface CreatePostRequest {
  title?: string;
  content: string;
  images?: File[];
  class?: string;
  value?: number;
}

export interface UpdatePostRequest {
  title?: string;
  content?: string;
  images?: File[];
  class?: string;
  value?: number;
}

export interface PostListResponse {
  posts: Post[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface PostQueryParams {
  page?: number;
  pageSize?: number;
  class?: string;
  uu?: string;
  search?: string;
}

// 图片上传相关类型
export interface ImageUploadResponse {
  success: boolean;
  urls?: string[];
  error?: string;
}

// 点赞/收藏相关类型
export interface LikeRequest {
  postId: string;
}

export interface FavoriteRequest {
  postId: string;
}

export interface InteractionResponse {
  success: boolean;
  message?: string;
  likes_count?: number;
  favorites_count?: number;
}