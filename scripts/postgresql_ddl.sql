-- PostgreSQL DDL脚本
-- 基于MySQL数据库结构生成
-- 生成时间: 2024-12-19

-- 创建表: users
CREATE TABLE IF NOT EXISTS users (
  id varchar(36) NOT NULL DEFAULT gen_random_uuid(),
  uu varchar(20) NOT NULL,
  qq varchar(20) NOT NULL,
  password_hash varchar(255) NOT NULL,
  nickname varchar(50) NOT NULL,
  avatar varchar(500) NULL DEFAULT '/default-avatar.png',
  level integer NULL DEFAULT 0,
  identity varchar(20) NULL DEFAULT '普通用户',
  created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at timestamp NULL,
  PRIMARY KEY (id)
);

-- 为表 users 创建索引
-- 为表 users 的 uu 字段创建唯一索引
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_uu_unique ON users(uu);
-- 为表 users 的 qq 字段创建唯一索引
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_qq_unique ON users(qq);
-- 为表 users 的 nickname 字段创建索引
CREATE INDEX IF NOT EXISTS idx_users_nickname ON users(nickname);
-- 为表 users 的 created_at 字段创建索引
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- 创建表: posts
CREATE TABLE IF NOT EXISTS posts (
  id varchar(36) NOT NULL DEFAULT gen_random_uuid(),
  user_id varchar(36) NOT NULL,
  uu varchar(20) NOT NULL,
  title varchar(200) NULL,
  content text NOT NULL,
  images jsonb NULL,
  class varchar(20) NULL DEFAULT 'general',
  value integer NULL DEFAULT 0,
  comments_count integer NULL DEFAULT 0,
  favorites_count integer NULL DEFAULT 0,
  created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  owner_count integer NULL DEFAULT 0,
  PRIMARY KEY (id)
);

-- 为表 posts 创建索引
-- 为表 posts 的 user_id 字段创建索引
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
-- 为表 posts 的 uu 字段创建索引
CREATE INDEX IF NOT EXISTS idx_posts_uu ON posts(uu);
-- 为表 posts 的 class 字段创建索引
CREATE INDEX IF NOT EXISTS idx_posts_class ON posts(class);
-- 为表 posts 的 created_at 字段创建索引
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at);

-- 创建表: comments
CREATE TABLE IF NOT EXISTS comments (
  id varchar(36) NOT NULL DEFAULT gen_random_uuid(),
  user_id varchar(36) NOT NULL,
  uu varchar(20) NOT NULL,
  post_id varchar(36) NOT NULL,
  content text NOT NULL,
  images jsonb NULL,
  likes_count integer NULL DEFAULT 0,
  created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- 为表 comments 创建索引
-- 为表 comments 的 user_id 字段创建索引
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
-- 为表 comments 的 uu 字段创建索引
CREATE INDEX IF NOT EXISTS idx_comments_uu ON comments(uu);
-- 为表 comments 的 post_id 字段创建索引
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
-- 为表 comments 的 created_at 字段创建索引
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at);

-- 创建表: favorites
CREATE TABLE IF NOT EXISTS favorites (
  id varchar(36) NOT NULL DEFAULT gen_random_uuid(),
  user_id varchar(36) NOT NULL,
  uu varchar(20) NOT NULL,
  post_id varchar(36) NOT NULL,
  created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- 为表 favorites 创建索引
-- 为表 favorites 的 user_id 字段创建索引
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
-- 为表 favorites 的 uu 字段创建索引
CREATE INDEX IF NOT EXISTS idx_favorites_uu ON favorites(uu);
-- 为表 favorites 的 post_id 字段创建索引
CREATE INDEX IF NOT EXISTS idx_favorites_post_id ON favorites(post_id);
-- 为表 favorites 的 created_at 字段创建索引
CREATE INDEX IF NOT EXISTS idx_favorites_created_at ON favorites(created_at);

-- 创建表: follows
CREATE TABLE IF NOT EXISTS follows (
  id varchar(36) NOT NULL DEFAULT gen_random_uuid(),
  follower_id varchar(36) NOT NULL,
  follower_uu varchar(20) NOT NULL,
  following_id varchar(36) NOT NULL,
  following_uu varchar(20) NOT NULL,
  created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- 为表 follows 创建索引
-- 为表 follows 的 follower_id 字段创建索引
CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON follows(follower_id);
-- 为表 follows 的 follower_uu 字段创建索引
CREATE INDEX IF NOT EXISTS idx_follows_follower_uu ON follows(follower_uu);
-- 为表 follows 的 following_id 字段创建索引
CREATE INDEX IF NOT EXISTS idx_follows_following_id ON follows(following_id);
-- 为表 follows 的 following_uu 字段创建索引
CREATE INDEX IF NOT EXISTS idx_follows_following_uu ON follows(following_uu);
-- 为表 follows 的 created_at 字段创建索引
CREATE INDEX IF NOT EXISTS idx_follows_created_at ON follows(created_at);

-- 创建表: user_sessions
CREATE TABLE IF NOT EXISTS user_sessions (
  id varchar(36) NOT NULL DEFAULT gen_random_uuid(),
  user_id varchar(36) NOT NULL,
  uu varchar(20) NOT NULL,
  token_hash text NOT NULL,
  expires_at timestamp NOT NULL,
  created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- 为表 user_sessions 创建索引
-- 为表 user_sessions 的 user_id 字段创建索引
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
-- 为表 user_sessions 的 uu 字段创建索引
CREATE INDEX IF NOT EXISTS idx_user_sessions_uu ON user_sessions(uu);
-- 为表 user_sessions 的 expires_at 字段创建索引
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions(expires_at);

-- 创建表: blacklist_records
CREATE TABLE IF NOT EXISTS blacklist_records (
  id varchar(36) NOT NULL DEFAULT gen_random_uuid(),
  uu varchar(20) NULL,
  qq varchar(20) NULL,
  title varchar(200) NOT NULL,
  reason text NOT NULL,
  evidence_images jsonb NULL,
  created_by varchar(36) NOT NULL,
  created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- 为表 blacklist_records 创建索引
-- 为表 blacklist_records 的 uu 字段创建索引
CREATE INDEX IF NOT EXISTS idx_blacklist_records_uu ON blacklist_records(uu);
-- 为表 blacklist_records 的 qq 字段创建索引
CREATE INDEX IF NOT EXISTS idx_blacklist_records_qq ON blacklist_records(qq);
-- 为表 blacklist_records 的 created_by 字段创建索引
CREATE INDEX IF NOT EXISTS idx_blacklist_records_created_by ON blacklist_records(created_by);
-- 为表 blacklist_records 的 created_at 字段创建索引
CREATE INDEX IF NOT EXISTS idx_blacklist_records_created_at ON blacklist_records(created_at);

-- 添加外键约束（可选）
-- ALTER TABLE posts ADD CONSTRAINT fk_posts_user_id FOREIGN KEY (user_id) REFERENCES users(id);
-- ALTER TABLE comments ADD CONSTRAINT fk_comments_user_id FOREIGN KEY (user_id) REFERENCES users(id);
-- ALTER TABLE comments ADD CONSTRAINT fk_comments_post_id FOREIGN KEY (post_id) REFERENCES posts(id);
-- ALTER TABLE favorites ADD CONSTRAINT fk_favorites_user_id FOREIGN KEY (user_id) REFERENCES users(id);
-- ALTER TABLE favorites ADD CONSTRAINT fk_favorites_post_id FOREIGN KEY (post_id) REFERENCES posts(id);
-- ALTER TABLE follows ADD CONSTRAINT fk_follows_follower_id FOREIGN KEY (follower_id) REFERENCES users(id);
-- ALTER TABLE follows ADD CONSTRAINT fk_follows_following_id FOREIGN KEY (following_id) REFERENCES users(id);
-- ALTER TABLE user_sessions ADD CONSTRAINT fk_user_sessions_user_id FOREIGN KEY (user_id) REFERENCES users(id);
-- ALTER TABLE blacklist_records ADD CONSTRAINT fk_blacklist_records_created_by FOREIGN KEY (created_by) REFERENCES users(id);

-- 创建表: test_table
CREATE TABLE IF NOT EXISTS test_table (
  id varchar(36) NOT NULL DEFAULT gen_random_uuid(),
  PRIMARY KEY (id)
);