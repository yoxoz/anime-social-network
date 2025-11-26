/**
 * 新的数据库操作文件
 * 使用PostgreSQL直接连接替代原有的MySQL和Supabase客户端
 * 提供统一的数据库操作接口
 */

import { query, transaction, checkConnection } from './postgresql';

/**
 * 用户相关数据库操作
 */
export class UserRepository {
  /**
   * 创建新用户
   * @param {object} userData - 用户数据
   * @returns {Promise<any>} 创建的用户信息
   */
  static async createUser(userData: {
    username: string;
    email: string;
    passwordHash: string;
    displayName?: string;
    avatarUrl?: string;
    bio?: string;
  }): Promise<any> {
    const sql = `
      INSERT INTO users (username, email, password_hash, display_name, avatar_url, bio)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, username, email, display_name, avatar_url, bio, created_at
    `;
    
    const params = [
      userData.username,
      userData.email,
      userData.passwordHash,
      userData.displayName || null,
      userData.avatarUrl || null,
      userData.bio || null
    ];
    
    const result = await query(sql, params);
    return result[0];
  }

  /**
   * 根据用户名查找用户
   * @param {string} username - 用户名
   * @returns {Promise<any>} 用户信息
   */
  static async findByUsername(username: string): Promise<any> {
    const sql = 'SELECT * FROM users WHERE username = $1';
    const result = await query(sql, [username]);
    return result[0] || null;
  }

  /**
   * 根据邮箱查找用户
   * @param {string} email - 邮箱地址
   * @returns {Promise<any>} 用户信息
   */
  static async findByEmail(email: string): Promise<any> {
    const sql = 'SELECT * FROM users WHERE email = $1';
    const result = await query(sql, [email]);
    return result[0] || null;
  }

  /**
   * 根据ID查找用户
   * @param {string} userId - 用户ID
   * @returns {Promise<any>} 用户信息
   */
  static async findById(userId: string): Promise<any> {
    const sql = 'SELECT * FROM users WHERE id = $1';
    const result = await query(sql, [userId]);
    return result[0] || null;
  }

  /**
   * 根据UU号查找用户
   * @param {string} uu - UU号
   * @returns {Promise<any>} 用户信息
   */
  static async findByUU(uu: string): Promise<any> {
    const sql = 'SELECT * FROM users WHERE uu = $1';
    const result = await query(sql, [uu]);
    return result[0] || null;
  }

  /**
   * 根据QQ号查找用户
   * @param {string} qq - QQ号
   * @returns {Promise<any>} 用户信息
   */
  static async findByQQ(qq: string): Promise<any> {
    const sql = 'SELECT * FROM users WHERE qq = $1';
    const result = await query(sql, [qq]);
    return result[0] || null;
  }

  /**
   * 创建新用户（兼容注册路由调用）
   * @param {object} userData - 用户数据
   * @returns {Promise<any>} 创建的用户信息
   */
  static async create(userData: {
    uu: string;
    qq: string;
    password_hash: string;
    nickname: string;
    avatar?: string;
    identity?: string;
    level?: number;
    created_at: string;
    updated_at: string;
    last_login_at: string;
  }): Promise<any> {
    const sql = `
      INSERT INTO users (uu, qq, password_hash, nickname, avatar, identity, level, created_at, updated_at, last_login_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, uu, qq, nickname, avatar, identity, level, created_at
    `;
    
    const params = [
      userData.uu,
      userData.qq,
      userData.password_hash,
      userData.nickname,
      userData.avatar || '/default-avatar.svg',
      userData.identity || '普通用户',
      userData.level || 1,
      userData.created_at,
      userData.updated_at,
      userData.last_login_at
    ];
    
    const result = await query(sql, params);
    return result[0];
  }

  /**
   * 更新用户信息
   * @param {string} userId - 用户ID
   * @param {object} updateData - 更新数据
   * @returns {Promise<any>} 更新后的用户信息
   */
  static async update(userId: string, updateData: Record<string, any>): Promise<any> {
    const fields = Object.keys(updateData);
    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    const sql = `UPDATE users SET ${setClause} WHERE id = $1 RETURNING *`;
    
    const params = [userId, ...fields.map(field => updateData[field])];
    const result = await query(sql, params);
    return result[0] || null;
  }

  /**
   * 更新用户最后登录时间
   * @param {string} userId - 用户ID
   * @returns {Promise<void>}
   */
  static async updateLastLogin(userId: string): Promise<void> {
    const sql = 'UPDATE users SET last_login_at = NOW() WHERE id = $1';
    await query(sql, [userId]);
  }
}

/**
 * 帖子相关数据库操作
 */
export class PostRepository {
  /**
   * 创建新帖子
   * @param {object} postData - 帖子数据
   * @returns {Promise<any>} 创建的帖子信息
   */
  static async createPost(postData: {
    userId: string;
    content: string;
    imageUrls?: string[];
  }): Promise<any> {
    const sql = `
      INSERT INTO posts (user_id, content, image_urls)
      VALUES ($1, $2, $3)
      RETURNING id, user_id, content, image_urls, created_at, like_count, comment_count
    `;
    
    const params = [
      postData.userId,
      postData.content,
      postData.imageUrls || []
    ];
    
    const result = await query(sql, params);
    return result[0];
  }

  /**
   * 获取帖子列表（分页）
   * @param {number} page - 页码
   * @param {number} limit - 每页数量
   * @returns {Promise<any[]>} 帖子列表
   */
  static async getPosts(page: number = 1, limit: number = 20): Promise<any[]> {
    const offset = (page - 1) * limit;
    const sql = `
      SELECT 
        p.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2
    `;
    
    return await query(sql, [limit, offset]);
  }

  /**
   * 根据ID获取帖子详情
   * @param {string} postId - 帖子ID
   * @returns {Promise<any>} 帖子详情
   */
  static async getPostById(postId: string): Promise<any> {
    const sql = `
      SELECT 
        p.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = $1
    `;
    
    const result = await query(sql, [postId]);
    return result[0] || null;
  }

  /**
   * 根据ID获取帖子详情（别名方法，与findById保持一致）
   * @param {number} postId - 帖子ID
   * @returns {Promise<any>} 帖子详情
   */
  static async findById(postId: number): Promise<any> {
    return await this.getPostById(postId.toString());
  }

  /**
   * 获取用户发布的帖子
   * @param {string} userId - 用户ID
   * @param {number} page - 页码
   * @param {number} limit - 每页数量
   * @returns {Promise<any[]>} 用户帖子列表
   */
  static async getPostsByUser(userId: string, page: number = 1, limit: number = 20): Promise<any[]> {
    const offset = (page - 1) * limit;
    const sql = `
      SELECT * FROM posts 
      WHERE user_id = $1 
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    return await query(sql, [userId, limit, offset]);
  }

  /**
   * 更新帖子点赞数
   * @param {string} postId - 帖子ID
   * @param {number} increment - 增量（1或-1）
   * @returns {Promise<void>}
   */
  static async updateLikeCount(postId: string, increment: number): Promise<void> {
    const sql = 'UPDATE posts SET like_count = like_count + $1 WHERE id = $2';
    await query(sql, [increment, postId]);
  }

  /**
   * 更新帖子评论数
   * @param {string} postId - 帖子ID
   * @param {number} increment - 增量（1或-1）
   * @returns {Promise<void>}
   */
  static async updateCommentCount(postId: string, increment: number): Promise<void> {
    const sql = 'UPDATE posts SET comment_count = comment_count + $1 WHERE id = $2';
    await query(sql, [increment, postId]);
  }

  /**
   * 更新帖子信息
   * @param {string} postId - 帖子ID（支持UUID字符串格式）
   * @param {Record<string, any>} updateData - 更新数据
   * @returns {Promise<any>} 更新后的帖子信息
   */
  static async update(postId: string, updateData: Record<string, any>): Promise<any> {
    const fields = Object.keys(updateData);
    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    const sql = `UPDATE posts SET ${setClause} WHERE id = $1 RETURNING *`;
    
    const params = [postId, ...fields.map(field => updateData[field])];
    const result = await query(sql, params);
    return result[0] || null;
  }

  /**
   * 删除帖子
   * @param {string} postId - 帖子ID（支持UUID字符串格式）
   * @returns {Promise<boolean>} 删除是否成功
   */
  static async delete(postId: string): Promise<boolean> {
    const sql = 'DELETE FROM posts WHERE id = $1';
    const result = await query(sql, [postId]);
    return result.rowCount > 0;
  }

  /**
   * 创建新帖子（兼容createPost方法）
   * @param {object} postData - 帖子数据
   * @returns {Promise<any>} 创建的帖子信息
   */
  static async create(postData: {
    user_id: string;
    uu: string;
    title: string;
    content: string;
    images: string | null;
    class: string;
    value: number;
    comments_count: number;
    favorites_count: number;
    owner_count: number;
  }): Promise<any> {
    const sql = `
      INSERT INTO posts (user_id, uu, title, content, images, class, value, comments_count, favorites_count, owner_count)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;
    
    const params = [
      postData.user_id,
      postData.uu,
      postData.title,
      postData.content,
      postData.images,
      postData.class,
      postData.value,
      postData.comments_count,
      postData.favorites_count,
      postData.owner_count
    ];
    
    const result = await query(sql, params);
    return result[0];
  }

  /**
   * 搜索帖子
   * @param {string} keyword - 搜索关键词
   * @param {number} page - 页码
   * @param {number} limit - 每页数量
   * @returns {Promise<{posts: any[], total: number}>} 搜索结果
   */
  static async search(keyword: string, page: number = 1, limit: number = 10): Promise<{posts: any[], total: number}> {
    const offset = (page - 1) * limit;
    const searchPattern = `%${keyword}%`;
    
    // 获取总数
    const countSql = `
      SELECT COUNT(*) as total
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.title ILIKE $1 OR p.content ILIKE $1
    `;
    
    const countResult = await query(countSql, [searchPattern]);
    const total = parseInt(countResult[0].total);
    
    // 获取帖子列表
    const sql = `
      SELECT 
        p.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.title ILIKE $1 OR p.content ILIKE $1
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const posts = await query(sql, [searchPattern, limit, offset]);
    
    return { posts, total };
  }

  /**
   * 获取所有帖子（分页）
   * @param {number} page - 页码
   * @param {number} limit - 每页数量
   * @returns {Promise<{posts: any[], total: number}>} 帖子列表和总数
   */
  static async findAll(page: number = 1, limit: number = 10): Promise<{posts: any[], total: number}> {
    const offset = (page - 1) * limit;
    
    // 获取总数
    const countSql = 'SELECT COUNT(*) as total FROM posts';
    const countResult = await query(countSql);
    const total = parseInt(countResult[0].total);
    
    // 获取帖子列表
    const sql = `
      SELECT 
        p.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2
    `;
    
    const posts = await query(sql, [limit, offset]);
    
    return { posts, total };
  }
}

/**
 * 点赞相关数据库操作
 */
export class LikeRepository {
  /**
   * 添加点赞
   * @param {string} userId - 用户ID
   * @param {string} postId - 帖子ID
   * @returns {Promise<any>} 点赞信息
   */
  static async addLike(userId: string, postId: string): Promise<any> {
    const sql = `
      INSERT INTO likes (user_id, post_id)
      VALUES ($1, $2)
      RETURNING id, user_id, post_id, created_at
    `;
    
    const result = await query(sql, [userId, postId]);
    return result[0];
  }

  /**
   * 取消点赞
   * @param {string} userId - 用户ID
   * @param {string} postId - 帖子ID
   * @returns {Promise<void>}
   */
  static async removeLike(userId: string, postId: string): Promise<void> {
    const sql = 'DELETE FROM likes WHERE user_id = $1 AND post_id = $2';
    await query(sql, [userId, postId]);
  }

  /**
   * 检查用户是否已点赞
   * @param {string} userId - 用户ID
   * @param {string} postId - 帖子ID
   * @returns {Promise<boolean>} 是否已点赞
   */
  static async hasLiked(userId: string, postId: string): Promise<boolean> {
    const sql = 'SELECT 1 FROM likes WHERE user_id = $1 AND post_id = $2';
    const result = await query(sql, [userId, postId]);
    return result.length > 0;
  }

  /**
   * 获取帖子的点赞列表
   * @param {string} postId - 帖子ID
   * @returns {Promise<any[]>} 点赞列表
   */
  static async getLikesByPost(postId: string): Promise<any[]> {
    const sql = `
      SELECT 
        l.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM likes l
      JOIN users u ON l.user_id = u.id
      WHERE l.post_id = $1
      ORDER BY l.created_at DESC
    `;
    
    return await query(sql, [postId]);
  }
}

/**
 * 收藏相关数据库操作
 */
export class FavoriteRepository {
  /**
   * 添加收藏
   * @param {string} userId - 用户ID
   * @param {string} postId - 帖子ID
   * @returns {Promise<any>} 收藏信息
   */
  static async addFavorite(userId: string, postId: string): Promise<any> {
    const sql = `
      INSERT INTO favorites (user_id, post_id)
      VALUES ($1, $2)
      RETURNING id, user_id, post_id, created_at
    `;
    
    const result = await query(sql, [userId, postId]);
    return result[0];
  }

  /**
   * 取消收藏
   * @param {string} userId - 用户ID
   * @param {string} postId - 帖子ID
   * @returns {Promise<void>}
   */
  static async removeFavorite(userId: string, postId: string): Promise<void> {
    const sql = 'DELETE FROM favorites WHERE user_id = $1 AND post_id = $2';
    await query(sql, [userId, postId]);
  }

  /**
   * 检查用户是否已收藏
   * @param {string} userId - 用户ID
   * @param {string} postId - 帖子ID
   * @returns {Promise<boolean>} 是否已收藏
   */
  static async hasFavorited(userId: string, postId: string): Promise<boolean> {
    const sql = 'SELECT 1 FROM favorites WHERE user_id = $1 AND post_id = $2';
    const result = await query(sql, [userId, postId]);
    return result.length > 0;
  }

  /**
   * 获取用户的收藏列表
   * @param {string} userId - 用户ID
   * @param {number} page - 页码
   * @param {number} limit - 每页数量
   * @returns {Promise<any[]>} 收藏列表
   */
  static async getFavoritesByUser(userId: string, page: number = 1, limit: number = 20): Promise<any[]> {
    const offset = (page - 1) * limit;
    const sql = `
      SELECT 
        f.*,
        p.content,
        p.image_urls,
        p.created_at as post_created_at,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM favorites f
      JOIN posts p ON f.post_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE f.user_id = $1
      ORDER BY f.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    return await query(sql, [userId, limit, offset]);
  }
}

/**
 * 评论相关数据库操作
 */
export class CommentRepository {
  /**
   * 添加评论
   * @param {object} commentData - 评论数据
   * @returns {Promise<any>} 评论信息
   */
  static async addComment(commentData: {
    userId: string;
    postId: string;
    content: string;
    parentId?: string;
  }): Promise<any> {
    const sql = `
      INSERT INTO comments (user_id, post_id, parent_id, content)
      VALUES ($1, $2, $3, $4)
      RETURNING id, user_id, post_id, parent_id, content, created_at
    `;
    
    const params = [
      commentData.userId,
      commentData.postId,
      commentData.parentId || null,
      commentData.content
    ];
    
    const result = await query(sql, params);
    return result[0];
  }

  /**
   * 获取帖子的评论列表
   * @param {string} postId - 帖子ID
   * @returns {Promise<any[]>} 评论列表
   */
  static async getCommentsByPost(postId: string): Promise<any[]> {
    const sql = `
      SELECT 
        c.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = $1
      ORDER BY c.created_at ASC
    `;
    
    return await query(sql, [postId]);
  }

  /**
   * 获取评论的回复列表
   * @param {string} commentId - 评论ID
   * @returns {Promise<any[]>} 回复列表
   */
  static async getRepliesByComment(commentId: string): Promise<any[]> {
    const sql = `
      SELECT 
        c.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.parent_id = $1
      ORDER BY c.created_at ASC
    `;
    
    return await query(sql, [commentId]);
  }
}

/**
 * 关注相关数据库操作
 */
export class FollowRepository {
  /**
   * 添加关注
   * @param {string} followerId - 关注者ID
   * @param {string} followingId - 被关注者ID
   * @returns {Promise<any>} 关注信息
   */
  static async addFollow(followerId: string, followingId: string): Promise<any> {
    const sql = `
      INSERT INTO follows (follower_id, following_id)
      VALUES ($1, $2)
      RETURNING id, follower_id, following_id, created_at
    `;
    
    const result = await query(sql, [followerId, followingId]);
    return result[0];
  }

  /**
   * 取消关注
   * @param {string} followerId - 关注者ID
   * @param {string} followingId - 被关注者ID
   * @returns {Promise<void>}
   */
  static async removeFollow(followerId: string, followingId: string): Promise<void> {
    const sql = 'DELETE FROM follows WHERE follower_id = $1 AND following_id = $2';
    await query(sql, [followerId, followingId]);
  }

  /**
   * 检查是否已关注
   * @param {string} followerId - 关注者ID
   * @param {string} followingId - 被关注者ID
   * @returns {Promise<boolean>} 是否已关注
   */
  static async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const sql = 'SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2';
    const result = await query(sql, [followerId, followingId]);
    return result.length > 0;
  }

  /**
   * 获取用户的关注列表
   * @param {string} userId - 用户ID
   * @returns {Promise<any[]>} 关注列表
   */
  static async getFollowingList(userId: string): Promise<any[]> {
    const sql = `
      SELECT 
        f.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM follows f
      JOIN users u ON f.following_id = u.id
      WHERE f.follower_id = $1
      ORDER BY f.created_at DESC
    `;
    
    return await query(sql, [userId]);
  }

  /**
   * 获取用户的粉丝列表
   * @param {string} userId - 用户ID
   * @returns {Promise<any[]>} 粉丝列表
   */
  static async getFollowersList(userId: string): Promise<any[]> {
    const sql = `
      SELECT 
        f.*,
        u.uu as username,
        u.nickname as display_name,
        u.avatar as avatar_url
      FROM follows f
      JOIN users u ON f.follower_id = u.id
      WHERE f.following_id = $1
      ORDER BY f.created_at DESC
    `;
    
    return await query(sql, [userId]);
  }
}

/**
 * 数据库健康检查
 * @returns {Promise<boolean>} 数据库连接状态
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  return await checkConnection();
}

// 导出从postgresql模块导入的checkConnection函数
export { checkConnection };

/**
 * 黑名单记录相关数据库操作
 */
export class BlacklistRepository {
  /**
   * 创建黑名单记录
   * @param {object} recordData - 黑名单记录数据
   * @returns {Promise<any>} 创建的黑名单记录
   */
  static async create(recordData: {
    uu?: string | null;
    qq?: string | null;
    title: string;
    reason: string;
    evidence_images?: string | null;
    created_by: string;
  }): Promise<any> {
    const sql = `
      INSERT INTO blacklist_records (uu, qq, title, reason, evidence_images, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, uu, qq, title, reason, evidence_images, created_by, created_at, updated_at
    `;
    
    const params = [
      recordData.uu || null,
      recordData.qq || null,
      recordData.title,
      recordData.reason,
      recordData.evidence_images || null,
      recordData.created_by
    ];
    
    const result = await query(sql, params);
    return result[0];
  }

  /**
   * 根据ID查找黑名单记录
   * @param {string} id - 记录ID
   * @returns {Promise<any>} 黑名单记录
   */
  static async findById(id: string): Promise<any> {
    const sql = 'SELECT * FROM blacklist_records WHERE id = $1';
    const result = await query(sql, [id]);
    return result[0] || null;
  }

  /**
   * 更新黑名单记录
   * @param {string} id - 记录ID
   * @param {object} updateData - 更新数据
   * @returns {Promise<any>} 更新后的记录
   */
  static async update(id: string, updateData: any): Promise<any> {
    const fields = Object.keys(updateData);
    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    const sql = `
      UPDATE blacklist_records 
      SET ${setClause}
      WHERE id = $1
      RETURNING id, uu, qq, title, reason, evidence_images, created_by, created_at, updated_at
    `;
    
    const params = [id, ...fields.map(field => updateData[field])];
    const result = await query(sql, params);
    return result[0] || null;
  }

  /**
   * 删除黑名单记录
   * @param {string} id - 记录ID
   * @returns {Promise<boolean>} 是否删除成功
   */
  static async delete(id: string): Promise<boolean> {
    const sql = 'DELETE FROM blacklist_records WHERE id = $1';
    // 由于query函数返回的是rows数组，我们需要检查受影响的行数
    // 这里需要直接使用pg库的rowCount属性
    const pool = await import('./postgresql');
    const client = await pool.getPostgresPool().connect();
    try {
      const deleteResult = await client.query(sql, [id]);
      return (deleteResult.rowCount ?? 0) > 0;
    } finally {
      client.release();
    }
  }

  /**
   * 查找黑名单记录列表
   * @param {object} options - 查询选项
   * @returns {Promise<any>} 查询结果
   */
  static async findAll(options: {
    filter?: string;
    page?: number;
    limit?: number;
    orderBy?: string;
    order?: 'ASC' | 'DESC';
  } = {}): Promise<{ records: any[]; total: number }> {
    const {
      filter = '',
      page = 1,
      limit = 20,
      orderBy = 'created_at',
      order = 'DESC'
    } = options;
    
    const offset = (page - 1) * limit;
    
    // 构建WHERE条件
    let whereClause = '';
    let params: any[] = [];
    
    if (filter) {
      whereClause = `WHERE uu ILIKE $1 OR qq ILIKE $1 OR title ILIKE $1 OR reason ILIKE $1`;
      params = [`%${filter}%`];
    }
    
    // 查询记录
    const sql = `
      SELECT * FROM blacklist_records 
      ${whereClause}
      ORDER BY ${orderBy} ${order}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    
    const records = await query(sql, [...params, limit, offset]);
    
    // 查询总数
    const countSql = `
      SELECT COUNT(*) as total FROM blacklist_records 
      ${whereClause}
    `;
    
    const countResult = await query(countSql, params);
    const total = parseInt(countResult[0].total);
    
    return { records, total };
  }
}

/**
 * 用户会话相关数据库操作
 */
export class UserSessionRepository {
  /**
   * 创建用户会话
   * @param {object} sessionData - 会话数据
   * @returns {Promise<any>} 创建的会话记录
   */
  static async create(sessionData: {
    user_id: string;
    uu: string;
    token_hash: string;
    expires_at: string;
  }): Promise<any> {
    const sql = `
      INSERT INTO user_sessions (user_id, uu, token_hash, expires_at)
      VALUES ($1, $2, $3, $4)
      RETURNING id, user_id, uu, token_hash, expires_at, created_at
    `;
    
    const params = [
      sessionData.user_id,
      sessionData.uu,
      sessionData.token_hash,
      sessionData.expires_at
    ];
    
    const result = await query(sql, params);
    return result[0];
  }

  /**
   * 根据令牌哈希查找会话
   * @param {string} tokenHash - 令牌哈希值
   * @returns {Promise<any>} 会话记录
   */
  static async findByTokenHash(tokenHash: string): Promise<any> {
    const sql = 'SELECT * FROM user_sessions WHERE token_hash = $1 AND expires_at > NOW()';
    const result = await query(sql, [tokenHash]);
    return result[0] || null;
  }

  /**
   * 根据用户ID查找会话
   * @param {string} userId - 用户ID
   * @returns {Promise<any[]>} 用户会话列表
   */
  static async findByUserId(userId: string): Promise<any[]> {
    const sql = 'SELECT * FROM user_sessions WHERE user_id = $1 AND expires_at > NOW() ORDER BY created_at DESC';
    return await query(sql, [userId]);
  }

  /**
   * 删除会话记录
   * @param {string} tokenHash - 令牌哈希值
   * @returns {Promise<boolean>} 是否删除成功
   */
  static async deleteByTokenHash(tokenHash: string): Promise<boolean> {
    const sql = 'DELETE FROM user_sessions WHERE token_hash = $1';
    const result = await query(sql, [tokenHash]);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * 删除用户的所有会话
   * @param {string} userId - 用户ID
   * @returns {Promise<boolean>} 是否删除成功
   */
  static async deleteByUserId(userId: string): Promise<boolean> {
    const sql = 'DELETE FROM user_sessions WHERE user_id = $1';
    const result = await query(sql, [userId]);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * 清理过期的会话
   * @returns {Promise<number>} 删除的会话数量
   */
  static async cleanupExpiredSessions(): Promise<number> {
    const sql = 'DELETE FROM user_sessions WHERE expires_at <= NOW()';
    const result = await query(sql);
    return result.rowCount ?? 0;
  }
}