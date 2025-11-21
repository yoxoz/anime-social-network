'use client';

import React, { useState, useRef } from 'react';
import { createImageUploadService } from '../../lib/simplified-storage-example';

/**
 * 图片上传页面组件
 * 展示简化版仓库管理器的实际应用
 */
export default function ImageUploadPage() {
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{url: string; repo: string} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [storageStatus, setStorageStatus] = useState<any[]>([]);
  const [healthStatus, setHealthStatus] = useState<{healthy: boolean; issues: string[]} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 初始化图片上传服务
  const imageService = React.useMemo(() => {
    if (!process.env.NEXT_PUBLIC_GITHUB_TOKEN || !process.env.NEXT_PUBLIC_GITHUB_USER) {
      console.error('GitHub环境变量未配置');
      return null;
    }
    
    const service = createImageUploadService(
      process.env.NEXT_PUBLIC_GITHUB_TOKEN,
      process.env.NEXT_PUBLIC_GITHUB_USER
    );
    
    // 获取初始状态
    setStorageStatus(service.getStorageStatus());
    
    // 执行健康检查
    service.checkHealth().then(setHealthStatus);
    
    return service;
  }, []);

  /**
   * 处理文件上传
   */
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !imageService) return;

    setUploading(true);
    setError(null);
    setUploadResult(null);

    try {
      // 验证文件类型
      if (!file.type.startsWith('image/')) {
        throw new Error('请选择图片文件');
      }

      // 验证文件大小（限制为5MB）
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('图片大小不能超过5MB');
      }

      // 上传图片
      const result = await imageService.uploadImage(file);
      setUploadResult(result);
      
      // 更新仓库状态
      setStorageStatus(imageService.getStorageStatus());
      
    } catch (err) {
      setError(err instanceof Error ? err.message : '上传失败');
    } finally {
      setUploading(false);
      
      // 清空文件输入
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  /**
   * 手动触发健康检查
   */
  const handleHealthCheck = async () => {
    if (!imageService) return;
    
    setHealthStatus(null);
    const health = await imageService.checkHealth();
    setHealthStatus(health);
  };

  /**
   * 刷新仓库状态
   */
  const refreshStatus = () => {
    if (!imageService) return;
    setStorageStatus(imageService.getStorageStatus());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-pink-600 mb-2">
            🎨 图片上传
          </h1>
          <p className="text-gray-600">
            使用简化版仓库管理器，快速上传图片到GitHub
          </p>
        </div>

        {/* 健康状态指示器 */}
        {healthStatus && (
          <div className={`mb-6 p-4 rounded-lg backdrop-blur-sm ${
            healthStatus.healthy 
              ? 'bg-green-100 border border-green-200' 
              : 'bg-red-100 border border-red-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold">仓库健康状态:</span>
                <span className={`ml-2 ${healthStatus.healthy ? 'text-green-700' : 'text-red-700'}`}>
                  {healthStatus.healthy ? '✅ 正常' : '❌ 异常'}
                </span>
                {healthStatus.issues.length > 0 && (
                  <div className="mt-2 text-sm">
                    <span className="font-medium">发现的问题:</span>
                    <ul className="list-disc list-inside mt-1">
                      {healthStatus.issues.map((issue: string, index: number) => (
                        <li key={index} className="text-red-600">{issue}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <button
                onClick={handleHealthCheck}
                className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
              >
                重新检查
              </button>
            </div>
          </div>
        )}

        {/* 上传区域 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg mb-6">
          <div className="text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className={`inline-flex items-center px-6 py-3 rounded-full text-white font-medium cursor-pointer transition-all ${
                uploading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700'
              }`}
            >
              {uploading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  上传中...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  选择图片上传
                </>
              )}
            </label>
            <p className="text-sm text-gray-500 mt-2">
              支持 JPG、PNG、GIF 格式，最大 5MB
            </p>
          </div>

          {/* 上传结果 */}
          {uploadResult && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center text-green-700">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">上传成功！</span>
              </div>
              <div className="mt-2 text-sm">
                <p><span className="font-medium">图片URL:</span> {uploadResult.url}</p>
                <p><span className="font-medium">存储仓库:</span> {uploadResult.repo}</p>
              </div>
            </div>
          )}

          {/* 错误信息 */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center text-red-700">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">上传失败</span>
              </div>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* 仓库状态 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">仓库状态</h2>
            <button
              onClick={refreshStatus}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 transition-colors"
            >
              刷新状态
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {storageStatus.map((repo, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  repo.status === 'active' 
                    ? 'bg-green-50 border-green-200' 
                    : repo.status === 'available'
                    ? 'bg-blue-50 border-blue-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-800">{repo.name}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    repo.status === 'active' 
                      ? 'bg-green-100 text-green-800'
                      : repo.status === 'available'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {repo.status === 'active' ? '活跃' : 
                     repo.status === 'available' ? '可用' : 
                     repo.status === 'inferred' ? '推断' : '未知'}
                  </span>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  {repo.description || '图片存储仓库'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 技术信息 */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>使用简化版仓库管理器 - 基于命名模式推断，零API调用初始化</p>
        </div>
      </div>
    </div>
  );
}