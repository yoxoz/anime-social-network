'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ImageViewerModal } from '@/components/modals/ImageViewerModal';
import { useImageViewer } from '@/hooks/useImageViewer';

// 图片信息类型定义
interface ImageInfo {
  url?: string;
  img?: string;
  filePath?: string;
  repo?: string;
  sha?: string;
}

// 黑名单记录类型定义
interface BlacklistRecord {
  id: string;
  uu: string | null;
  qq: string | null;
  title: string;
  reason: string;
  evidence_images: (string | ImageInfo)[] | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

/**
 * 编辑黑名单记录页面组件
 * 提供表单界面用于修改现有的黑名单记录
 */
export default function EditBlacklistRecordPage() {
  const router = useRouter();
  const params = useParams();
  const recordId = params.id as string;

  const [formData, setFormData] = useState({
    uu: '',
    qq: '',
    title: '',
    reason: '',
    evidence_images: [] as (string | ImageInfo)[]
  });
  
  // 使用图片查看器hook管理状态
  const { isOpen: imageViewerOpen, currentImageUrl, openImageViewer, closeImageViewer } = useImageViewer();
  const [loading, setLoading] = useState(false);
  const [recordLoading, setRecordLoading] = useState(true);

  /**
   * 加载黑名单记录详情
   * 包含ID验证、超时控制和健壮的错误处理
   */
  const loadRecord = async () => {
    try {
      // 验证recordId是否有效
      if (!recordId || typeof recordId !== 'string' || recordId.trim() === '') {
        console.error('无效的记录ID:', recordId);
        alert('无效的记录ID');
        router.push('/tools/blacklist');
        return;
      }
      
      setRecordLoading(true);
      
      // 添加超时控制，避免请求长时间挂起
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时
      
      const response = await fetch(`/api/blacklist/${recordId}`, {
        signal: controller.signal // 添加信号支持取消
      });
      
      clearTimeout(timeoutId); // 清除超时定时器
      
      // 检查响应状态
      if (!response.ok) {
        throw new Error(`HTTP错误! 状态: ${response.status}`);
      }
      
      // 尝试解析JSON响应
      let result;
      try {
        result = await response.json();
      } catch (jsonError) {
        throw new Error('无效的JSON响应');
      }

      if (result && result.success) {
        const record = result.data;
        if (record) {
          setFormData({
            uu: record.uu || '',
            qq: record.qq || '',
            title: record.title || '',
            reason: record.reason || '',
            evidence_images: record.evidence_images || []
          });
        } else {
          throw new Error('记录数据不存在');
        }
      } else {
        const errorMessage = result?.message || '未知错误';
        console.error('加载记录失败:', errorMessage);
        alert(`加载记录失败: ${errorMessage}`);
        router.push('/tools/blacklist');
      }
    } catch (error) {
      console.error('加载记录失败:', error);
      // 根据错误类型显示不同的提示
      let errorMessage = '加载记录失败';
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = '加载超时，请检查网络连接后重试';
        } else {
          errorMessage = `加载记录失败: ${error.message}`;
        }
      }
      
      alert(errorMessage);
      router.push('/tools/blacklist');
    } finally {
      setRecordLoading(false);
    }
  };

  /**
   * 处理表单输入变化
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * 处理图片上传 - 上传到GitHub并保存完整存储信息
   */
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      // 上传每张图片到GitHub
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('path', `blacklist/${Date.now()}_${file.name}`);

        const response = await fetch('/api/upload/github', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`上传失败: ${response.statusText}`);
        }

        const result = await response.json();
        
        // 返回完整的图片存储信息对象
        return {
          url: result.url,
          githubUrl: result.githubUrl,
          fileName: result.fileName,
          filePath: result.filePath,
          repo: result.repo,
          sha: result.sha
        };
      });

      const uploadedImages = await Promise.all(uploadPromises);
      
      // 更新表单数据，保存完整的图片信息
      setFormData(prev => ({
        ...prev,
        evidence_images: [...prev.evidence_images, ...uploadedImages]
      }));

      alert(`成功上传 ${uploadedImages.length} 张图片`);
    } catch (error) {
      console.error('图片上传失败:', error);
      alert('图片上传失败，请重试');
    }
  };

  /**
   * 移除已添加的图片 - 支持新存储信息格式的直接删除
   * 即使GitHub API调用失败也能继续移除本地记录，确保用户体验
   */
  const handleRemoveImage = async (index: number) => {
    const imageInfo = formData.evidence_images[index];
    
    // 从表单数据中移除图片 - 先执行本地移除以提供即时反馈
    setFormData(prev => ({
      ...prev,
      evidence_images: prev.evidence_images.filter((_, i) => i !== index)
    }));
  };

  /**
   * 提交表单更新黑名单记录
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.reason.trim()) {
      alert('请填写标题和原因描述');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/blacklist/${recordId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          uu: formData.uu.trim() || null,
          qq: formData.qq.trim() || null,
          evidence_images: formData.evidence_images.length > 0 ? formData.evidence_images : null
        })
      });

      const result = await response.json();

      if (result.success) {
        alert('黑名单记录更新成功');
        router.push('/tools/blacklist');
      } else {
        alert('更新失败: ' + result.message);
      }
    } catch (error) {
      console.error('更新记录失败:', error);
      alert('更新失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时加载记录数据
  useEffect(() => {
    if (recordId) {
      loadRecord();
    }
  }, [recordId]);

  if (recordLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
          <p className="text-gray-600 mt-4">加载记录中...</p>
        </div>
      </div>
    );
  }

  // 使用通用的图片查看器组件

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 p-4">
      {/* 通用图片预览模态框 */}
      <ImageViewerModal
        isOpen={imageViewerOpen}
        imageUrl={currentImageUrl}
        onClose={closeImageViewer}
      />
      <div className="max-w-4xl mx-auto">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            ✏️ 编辑黑名单记录
          </h1>
          <p className="text-gray-600">修改黑名单记录信息</p>
        </div>

        {/* 表单 */}
        <div className="bg-white rounded-xl shadow-sm p-6 backdrop-blur-sm bg-white/80">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 基本信息 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  UU号（可选）
                </label>
                <input
                  type="text"
                  name="uu"
                  value={formData.uu}
                  onChange={handleInputChange}
                  placeholder="请输入被拉黑用户的UU号"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QQ号（可选）
                </label>
                <input
                  type="text"
                  name="qq"
                  value={formData.qq}
                  onChange={handleInputChange}
                  placeholder="请输入被拉黑用户的QQ号"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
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
                placeholder="请输入黑名单标题"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>

            {/* 原因描述 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                上黑原因描述 *
              </label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                placeholder="请详细描述上黑原因"
                rows={4}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 resize-vertical"
              />
            </div>

            {/* 图片证据 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                图片证据（可选）
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
              
              {/* 图片预览 */}
              {formData.evidence_images.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">已上传图片：</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {formData.evidence_images.map((image, index) => {
                      // 兼容新旧格式：新格式为对象包含url字段，旧格式为字符串URL
                      const imageUrl = typeof image === 'string' ? image : image.url || image.img;
                      return (
                        <div key={index} className="relative group">
                          <img
                            src={imageUrl}
                            alt={`证据图片 ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => openImageViewer(imageUrl)}
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => router.push('/tools/blacklist')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50"
              >
                {loading ? '更新中...' : '更新黑名单记录'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}