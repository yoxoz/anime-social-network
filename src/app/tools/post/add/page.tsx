'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { AuthService } from '@/lib/auth';
import { ImageViewerModal } from '@/components/modals/ImageViewerModal';
import { useImageViewer } from '@/hooks/useImageViewer';

/**
 * 图片上传状态类型定义
 */
interface UploadStatus {
  uploading: boolean;
  progress: number;
  message?: string;
}

/**
 * 图片信息接口定义
 */
interface ImageInfo {
  url: string;
  githubUrl: string;
  fileName: string;
  filePath: string;
  repo: string;
  sha: string;
  localPreview?: string; // 本地预览URL
}

/**
 * 添加作品页面组件
 * 提供表单界面用于创建新的作品记录
 * 集成GitHub + jsDelivr图床功能
 */
export default function AddPostPage() {
  const router = useRouter();
  const { user } = useAuth(); // 获取用户认证信息
  const [formItems, setFormItems] = useState({
    uu: '',
    title: '',
    content: '',
    images: [] as ImageInfo[], // 存储图片信息对象数组
    class: '',
    value: ''
  });
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({
    uploading: false,
    progress: 0
  });
  
  // 使用图片查看器hook管理状态
  const { isOpen: imageViewerOpen, currentImageUrl, openImageViewer, closeImageViewer } = useImageViewer();

  /**
   * 组件卸载时清理所有本地预览URL
   */
  useEffect(() => {
    return () => {
      // 清理所有本地预览URL，避免内存泄漏
      formItems.images.forEach(imageInfo => {
        if (imageInfo.localPreview) {
          URL.revokeObjectURL(imageInfo.localPreview);
        }
      });
    };
  }, [formItems.images]);

  /**
   * 处理表单输入变化
   * @param e 输入事件
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormItems(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * 处理图片上传到GitHub图床
   * 保存完整的存储信息，支持直接删除
   * @param e 文件输入事件
   */
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadStatus({ uploading: true, progress: 0, message: '开始上传图片...' });

    try {
      // 创建图片上传Promise数组
      const uploadPromises: Promise<ImageInfo>[] = Array.from(files).map(async (file, index): Promise<ImageInfo> => {
        // 先生成本地预览URL
        const localPreview = URL.createObjectURL(file);
        
        const formData = new FormData();
        formData.append('file', file);
        
        // 使用UU号作为文件夹路径（如果已存在）
        const folderPath = formItems.uu || 'temp';
        formData.append('path', `posts/${folderPath}`);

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

        // 返回图片URL - 注意：API返回的数据在data字段中
        return {
          url: result.data.url,           // jsDelivr CDN URL
          githubUrl: result.data.githubUrl, // GitHub原始URL
          fileName: result.data.fileName,
          filePath: result.data.filePath, // 文件路径
          repo: result.data.repo,         // 存储仓库
          sha: result.data.sha,           // 文件SHA值
          localPreview: localPreview     // 本地预览URL
        };
      });

      const uploadedImages = await Promise.all(uploadPromises);
      
      // 更新表单数据，将URL追加到images数组中
      setFormItems(prev => ({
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
        setUploadStatus({ uploading: false, progress: 0 });
      }, 3000);

    } catch (error) {
      console.error('[post-add] 图片上传失败:', error);
      setUploadStatus({ 
        uploading: false, 
        progress: 0, 
        message: `上传失败: ${error instanceof Error ? error.message : '未知错误'}`
      });

      // 5秒后清除错误信息
      setTimeout(() => {
        setUploadStatus({ uploading: false, progress: 0 });
      }, 5000);
    }
  };

  /**
   * 移除已添加的图片（无需从GitHub删除）
   * @param index 图片索引
   */
  const handleRemoveImage = async (index: number) => {
    // 清理本地预览URL，避免内存泄漏
    const imageToRemove = formItems.images[index];
    if (imageToRemove.localPreview) {
      URL.revokeObjectURL(imageToRemove.localPreview);
    }
    
    // 从本地状态中移除图片URL
    setFormItems(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  /**
   * 提交表单创建作品记录
   * @param e 表单提交事件
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 检查用户是否已登录
    const token = AuthService.getAccessToken();
    if (!token || !user) {
      alert('请先登录后再提交作品');
      router.push('/auth/login');
      return;
    }
    
    if (!formItems.uu.trim() || !formItems.title.trim() || !formItems.content.trim()) {
      alert('请填写UU号、标题和内容');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // 添加认证头
        },
        body: JSON.stringify({
          ...formItems,
          uu: formItems.uu.trim(),
          images: formItems.images.length > 0 ? 
            JSON.stringify(formItems.images) : null
        })
      });

      const result = await response.json();

      console.log('[post-add] 创建结果:', result, formItems.images);
      if (result.success) {
        alert('作品创建成功');
        router.push('/tools/post');
      } else {
        // 使用更准确的错误提示，避免矛盾信息
        alert(`创建失败: ${result.message || '未知错误'}`);
      }
    } catch (error) {
      console.error('[post-add] 创建记录失败:', error);
      alert('创建失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            ➕ 添加作品
          </h1>
          <p className="text-gray-600">填写相关信息创建新的作品记录</p>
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
                  value={formItems.uu}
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
                  value={formItems.class}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  <option value="">请选择分类</option>
                  <option value="插画">插画</option>
                  <option value="漫画">漫画</option>
                  <option value="动画">动画</option>
                  <option value="设计">设计</option>
                  <option value="摄影">摄影</option>
                  <option value="其他">其他</option>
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
                value={formItems.title}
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
                value={formItems.content}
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
                value={formItems.value}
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
              {uploadStatus.uploading && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-700">
                      {uploadStatus.message || '上传中...'}
                    </span>
                    <span className="text-sm text-blue-600">{uploadStatus.progress}%</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadStatus.progress}%` }}
                    ></div>
                  </div>
                </div>
              )}
              
              {uploadStatus.message && !uploadStatus.uploading && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${
                  uploadStatus.message.includes('成功') 
                    ? 'bg-green-50 border border-green-200 text-green-700'
                    : 'bg-red-50 border border-red-200 text-red-700'
                }`}>
                  {uploadStatus.message}
                </div>
              )}

              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploadStatus.uploading}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                支持 JPEG、PNG、GIF、WebP 格式，单文件最大10MB
              </p>        
              {/* 图片预览区域 */}
              {formItems.images.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-lg font-semibold mb-2">已上传图片 ({formItems.images.length})</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {formItems.images.map((imageInfo, index) => (
                      <div key={index} className="relative group">
                        {/* 本地预览优先显示，同时等待CDN可用 */}
                        {imageInfo.localPreview ? (
                          <img 
                            src={imageInfo.localPreview} 
                            alt="本地预览" 
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200 hover:border-pink-300 transition-colors cursor-pointer"
                            onClick={() => openImageViewer(imageInfo.localPreview || imageInfo.url)}
                          />
                        ) : imageInfo.url ? (
                          <img 
                            src={imageInfo.url} 
                            alt="CDN图片" 
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200 hover:border-pink-300 transition-colors cursor-pointer"
                            onClick={() => openImageViewer(imageInfo.url)}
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
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50"
              >
                {loading ? '创建中...' : '创建作品'}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {/* 图片查看器模态框 */}
      <ImageViewerModal
        isOpen={imageViewerOpen}
        imageUrl={currentImageUrl}
        onClose={closeImageViewer}
      />
    </div>
  );
}