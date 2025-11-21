/**
 * 帖子创建表单组件
 * 功能：发布新帖子的表单，支持文字和多图上传，并保存图片存储信息到数据库
 */

'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface ImageInfo {
  url: string;           // CDN URL
  githubUrl: string;     // GitHub原始URL
  fileName: string;      // 文件名
  filePath: string;      // 文件路径
  repo: string;          // 存储仓库
  sha: string;           // 文件SHA值
}

interface PostFormData {
  title: string;
  content: string;
  images: ImageInfo[];   // 存储完整的图片信息
}

interface UploadStatus {
  uploading: boolean;
  progress: number;
  message: string;
}

export default function PostForm() {
  const { user } = useAuth();
  const [formData, setFormData] = useState<PostFormData>({
    title: '',
    content: '',
    images: []
  });
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({
    uploading: false,
    progress: 0,
    message: ''
  });
  const [loading, setLoading] = useState(false);

  /**
   * 处理图片上传到GitHub图床
   * 上传成功后保存完整的存储信息
   */
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadStatus({ uploading: true, progress: 0, message: '开始上传图片...' });

    try {
      const uploadPromises = Array.from(files).map(async (file, index) => {
        const formData = new FormData();
        formData.append('file', file);
        
        // 使用帖子ID作为文件夹路径（如果已存在）
        const folderPath = 'posts';
        formData.append('path', folderPath);

        setUploadStatus({ 
          uploading: true, 
          progress: Math.round((index / files.length) * 100),
          message: `上传图片 ${index + 1}/${files.length}...`
        });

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

        // 返回完整的图片存储信息
        return {
          url: result.data.url,           // jsDelivr CDN URL
          githubUrl: result.data.githubUrl, // GitHub原始URL
          fileName: result.data.fileName,  // 文件名
          filePath: result.data.filePath,  // 文件路径
          repo: result.data.repo,         // 存储仓库
          sha: result.data.sha            // 文件SHA值
        };
      });

      const uploadedImages = await Promise.all(uploadPromises);
      
      // 更新表单数据，保存完整的图片存储信息
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedImages]
      }));

      setUploadStatus({ 
        uploading: false, 
        progress: 100, 
        message: `成功上传 ${uploadedImages.length} 张图片`
      });

      // 3秒后清除上传状态
      setTimeout(() => {
        setUploadStatus({ uploading: false, progress: 0, message: '' });
      }, 3000);

    } catch (error) {
      console.error('图片上传失败:', error);
      setUploadStatus({ 
        uploading: false, 
        progress: 0, 
        message: `上传失败: ${error instanceof Error ? error.message : '未知错误'}`
      });

      // 5秒后清除错误信息
      setTimeout(() => {
        setUploadStatus({ uploading: false, progress: 0, message: '' });
      }, 5000);
    }
  };

  /**
   * 移除已添加的图片
   * 同时从GitHub删除图片
   */
  const handleRemoveImage = async (index: number) => {
    const imageInfo = formData.images[index];
    
    if (imageInfo) {
      try {
        // 使用存储信息直接删除图片，无需遍历仓库
        const response = await fetch(`/api/upload/github?path=${encodeURIComponent(imageInfo.filePath)}&repo=${imageInfo.repo}&sha=${imageInfo.sha}`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          console.warn('从GitHub删除图片失败，但继续移除本地引用');
        }
      } catch (error) {
        console.warn('删除GitHub图片时出错:', error);
      }
    }

    // 从本地状态中移除图片
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  /**
   * 提交表单创建帖子
   * 将完整的图片存储信息保存到数据库
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      alert('请填写标题和内容');
      return;
    }

    setLoading(true);
    try {
      // 准备帖子数据，包含完整的图片存储信息
      const postData = {
        title: formData.title,
        content: formData.content,
        images: formData.images.map(img => ({
          url: img.url,
          githubUrl: img.githubUrl,
          fileName: img.fileName,
          filePath: img.filePath,
          repo: img.repo,
          sha: img.sha,
          uploadedAt: new Date().toISOString()
        }))
      };

      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData)
      });

      const result = await response.json();

      if (response.ok) {
        alert('帖子创建成功');
        // 重置表单
        setFormData({
          title: '',
          content: '',
          images: []
        });
      } else {
        alert('创建失败: ' + result.error);
      }
    } catch (error) {
      console.error('创建帖子失败:', error);
      alert('创建失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">发布新帖子</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 标题 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            标题 *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="请输入帖子标题"
            required
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
          />
        </div>

        {/* 内容 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            内容 *
          </label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            placeholder="请输入帖子内容"
            rows={6}
            required
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
          />
        </div>

        {/* 图片上传 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            图片上传（最多9张）
          </label>
          
          {/* 上传状态显示 */}
          {uploadStatus.uploading && (
            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-blue-700 font-medium">{uploadStatus.message}</span>
                <span className="text-blue-700">{uploadStatus.progress}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadStatus.progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {uploadStatus.message && !uploadStatus.uploading && (
            <div className={`mb-4 p-3 rounded-lg ${
              uploadStatus.message.includes('成功') 
                ? 'bg-green-50 text-green-700' 
                : 'bg-red-50 text-red-700'
            }`}>
              {uploadStatus.message}
            </div>
          )}

          {/* 上传按钮 */}
          <div className="mb-4">
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageUpload}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg cursor-pointer hover:shadow-lg transition-all duration-200"
            >
              <span className="mr-2">📷</span>
              选择图片
            </label>
            <span className="ml-4 text-sm text-gray-500">
              支持 JPEG、PNG、WebP、GIF 格式，单张最大10MB
            </span>
          </div>

          {/* 已上传图片预览 */}
          {formData.images.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {formData.images.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image.url}
                    alt={image.fileName}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"
                  >
                    ×
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate">
                    {image.fileName}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 提交按钮 */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg hover:shadow-lg disabled:opacity-50 transition-all duration-200"
          >
            {loading ? '发布中...' : '发布帖子'}
          </button>
        </div>
      </form>
    </div>
  );
}