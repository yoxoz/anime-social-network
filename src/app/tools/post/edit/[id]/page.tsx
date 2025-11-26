'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Post } from '@/types/post';
import { useAuth } from '@/hooks/useAuth';
import { AuthService } from '@/lib/auth';
import { ThumbnailWithModal } from '@/components/modals/ThumbnailWithModal';
import { POST_CATEGORIES } from '@/utils/constants';

// 图片信息类型定义
interface ImageInfo {
  url?: string;
  img?: string;
  filePath?: string;
  repo?: string;
  sha?: string;
}


/**
 * 编辑作品记录页面组件
 * 提供表单界面用于修改现有的作品记录
 * 基于黑名单编辑页面的设计模式，提供简洁的UI和完整的图片管理功能
 */
export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const postId = params.id as string;

  const [formData, setFormData] = useState({
    uu: '',
    title: '',
    content: '',
    images: [] as (string | ImageInfo)[],
    class: '',
    value: ''
  });
  
  const [error, setError] = useState<string | null>(null);
  const [recordLoading, setRecordLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [post, setPost] = useState<Post | null>(null);
  const [saving, setSaving] = useState(false);

  /**
   * 加载作品数据
   */
  useEffect(() => {
    const loadPostData = async () => {
      try {
        const response = await fetch(`/api/posts/${postId}`);
        const result = await response.json();

        if (result.success && result.data) {
          const postData = result.data;
          
          // 保存完整的帖子对象
          setPost(postData);
          
          // 处理images字段：如果是字符串则解析为数组，否则直接使用
          let imagesArray: (string | ImageInfo)[] = [];
          if (postData.images) {
            if (typeof postData.images === 'string') {
              try {
                imagesArray = JSON.parse(postData.images);
              } catch (e) {
                console.warn('[post-edit] 图片数据解析失败:', e);
                imagesArray = [];
              }
            } else if (Array.isArray(postData.images)) {
              imagesArray = postData.images;
            }
          }

          setFormData({
            uu: postData.uu || '',
            title: postData.title || '',
            content: postData.content || '',
            images: imagesArray,
            class: postData.class || '',
            value: postData.value || ''
          });
        } else {
          throw new Error(result.message || '加载失败');
        }
      } catch (error) {
        console.error('[post-edit] 加载作品数据失败:', error);
        setError('加载作品数据失败，请稍后重试');
      } finally {
        setRecordLoading(false);
      }
    };

    if (postId) {
      loadPostData();
    }
  }, [postId]);



  /**
   * 处理表单输入变化
   * @param e 输入事件
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const [uploading, setUploading] = useState(false);

  /**
   * 处理图片上传
   * @param e 文件输入事件
   */
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const token = AuthService.getAccessToken();
    if (!token || !user) {
      alert('请先登录后再上传图片');
      return;
    }

    setUploading(true);

    try {
      const fileArray = Array.from(files);
      const uploadPromises = fileArray.map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('fileName', file.name);

        const response = await fetch('/api/upload/github', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || '上传失败');
        }

        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.message || '上传失败');
        }

        return {
          url: result.data.url,
          img: result.data.url,
          filePath: result.data.filePath,
          repo: result.data.repo,
          sha: result.data.sha
        };
      });

      const uploadedImages = await Promise.all(uploadPromises);
      
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedImages]
      }));

    } catch (error) {
      console.error('[post-edit] 图片上传失败:', error);
      alert(`上传失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setUploading(false);
    }
  };

  /**
   * 移除图片
   * @param index 图片索引
   */
  const handleRemoveImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  /**
   * 提交表单更新作品
   * @param e 表单提交事件
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const token = AuthService.getAccessToken();
    if (!token || !user) {
      alert('请先登录后再编辑作品');
      return;
    }
    
    if (!formData.uu.trim() || !formData.title.trim() || !formData.content.trim()) {
      alert('请填写UU号、标题和内容');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          uu: formData.uu.trim(),
          images: formData.images.length > 0 ? 
            JSON.stringify(formData.images) : null
        })
      });

      const result = await response.json();

      if (result.success) {
        alert('作品更新成功');
        router.push('/tools/post');
      } else {
        alert('更新失败: ' + result.message);
      }
    } catch (error) {
      console.error('[post-edit] 更新失败:', error);
      alert('更新失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  /**
   * 删除作品
   */
  const handleDelete = async () => {
    if (!confirm('确定要删除这个作品吗？此操作不可恢复。')) {
      return;
    }

    const token = AuthService.getAccessToken();
    if (!token || !user) {
      alert('请先登录');
      return;
    }

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (result.success) {
        alert('作品删除成功');
        router.push('/tools/post');
      } else {
        alert('删除失败: ' + result.message);
      }
    } catch (error) {
      console.error('[post-edit] 删除失败:', error);
      alert('删除失败，请稍后重试');
    }
  };

  if (recordLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">加载失败</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/tools/post')}
            className="bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600 transition-colors"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            ✏️ 编辑作品
          </h1>
          <p className="text-gray-600">修改作品信息</p>
          <div className="text-sm text-gray-500 mt-1">
            创建时间: {post ? new Date(post.created_at).toLocaleString('zh-CN') : '加载中...'}
          </div>
        </div>

        {/* 表单 */}
        <div className="bg-white rounded-xl shadow-sm p-6 backdrop-blur-sm bg-white/80">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 基本信息 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  UU号 *
                </label>
                <input
                  type="text"
                  name="uu"
                  value={formData.uu}
                  onChange={handleInputChange}
                  placeholder="请输入作者UU号"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  分类
                </label>
                <select
                  name="class"
                  value={formData.class}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  <option value="">请选择分类</option>
                  {POST_CATEGORIES.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 标题 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标题 *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="请输入作品标题"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>

            {/* 内容描述 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                内容描述 *
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                placeholder="请详细描述作品内容"
                rows={4}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 resize-vertical"
              />
            </div>

            {/* 价值 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                价值
              </label>
              <input
                type="text"
                name="value"
                value={formData.value}
                onChange={handleInputChange}
                placeholder="请输入作品价值（如：免费、付费、价格等）"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>

            {/* 图片上传 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📸 作品图片（可选）
              </label>
              
              {/* 上传状态显示 */}
              {uploading && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-700">
                      上传中...
                    </span>
                    <span className="text-sm text-blue-600">处理中</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: '100%' }}
                    ></div>
                  </div>
                </div>
              )}

              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                支持 JPEG、PNG、GIF、WebP 格式，单文件最大10MB
              </p>        
              {/* 图片预览区域 */}
              {formData.images.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-lg font-semibold mb-2">已上传图片 ({formData.images.length})</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {formData.images.map((imageInfo, index) => (
                      <div key={index} className="relative group">
                        {/* 图片预览 - 只使用URL */}
                        {typeof imageInfo === 'string' ? (
                          <ThumbnailWithModal
                            imageUrl={imageInfo}
                            alt="图片"
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200 hover:border-pink-300 transition-colors cursor-pointer"
                            thumbnailClassName="w-full h-32 object-cover rounded-lg"
                          />
                        ) : imageInfo.url ? (
                          <ThumbnailWithModal
                            imageUrl={imageInfo.url}
                            alt="图片"
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200 hover:border-pink-300 transition-colors cursor-pointer"
                            thumbnailClassName="w-full h-32 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-full h-32 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
                            <span className="text-gray-500">上传中...</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          title="删除图片"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="flex-1 bg-red-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-600 transition-colors"
              >
                删除作品
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50"
              >
                {saving ? '保存中...' : '保存修改'}
              </button>
            </div>
          </form>
        </div>
      </div>
      

    </div>
  );
}