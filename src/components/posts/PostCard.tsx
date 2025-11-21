/**
 * 帖子卡片组件
 * 功能：显示单个帖子的预览信息，包括图片、标题、内容摘要等
 */

interface PostCardProps {
  post: {
    id: string;
    title: string;
    content: string;
    images?: string[];
    author: {
      username: string;
      avatar: string;
    };
    likes: number;
    comments: number;
    createdAt: string;
  };
  onLike?: (postId: string) => void;
  onComment?: (postId: string) => void;
}

export default function PostCard({ post, onLike, onComment }: PostCardProps) {
  return (
    <div className="post-card">
      <div className="post-header">
        <img src={post.author.avatar} alt={post.author.username} className="author-avatar" />
        <span className="author-name">{post.author.username}</span>
        <span className="post-time">{post.createdAt}</span>
      </div>
      
      {post.images && post.images.length > 0 && (
        <div className="post-images">
          <img src={post.images[0]} alt={post.title} className="post-image" />
        </div>
      )}
      
      <div className="post-content">
        <h3 className="post-title">{post.title}</h3>
        <p className="post-excerpt">{post.content.substring(0, 100)}...</p>
      </div>
      
      <div className="post-actions">
        <button onClick={() => onLike?.(post.id)} className="like-btn">
          ❤️ {post.likes}
        </button>
        <button onClick={() => onComment?.(post.id)} className="comment-btn">
          💬 {post.comments}
        </button>
      </div>
    </div>
  );
}