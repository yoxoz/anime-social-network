'use client';

import { ThumbnailWithModal } from '@/components/modals/ThumbnailWithModal';
import { useState, useEffect } from 'react';
import { AuthService } from '@/lib/auth';

import Link from 'next/link';

/**
 * 作品记录类型定义
 * 对应数据库中的posts表结构
 */
interface PostRecord {
  id: string;
  user_id: string;
  uu: string;
  title: string;
  content: string;
  images: string[] | null;
  class: string;
  value: string;
  created_at: string;
  updated_at: string;
}

/**
 * 作品管理主页面组件
 * 提供作品记录的完整CRUD管理功能
 */
export default function PostManagementPage() {
  const [records, setRecords] = useState<PostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
  const [isBatchMode, setIsBatchMode] = useState(false);

  /**
   * 加载作品记录数据
   * @param page 页码
   * @param search 搜索关键词
   */
  const loadRecords = async (page = 1, search = '') => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        search: search
      });

      const response = await fetch(`/api/posts?${params}`);

      const result = await response.json();

      console.log('[post-management] API响应数据:', result);

      // 修复数据解析逻辑：API返回的数据结构是 {posts: [], pagination: {}}
      if (response.ok) {
        setRecords(result.posts || []);
        setTotalPages(result.pagination?.pages || 1);
        setCurrentPage(result.pagination?.page || 1);
      } else {
        console.error('[post-management] API请求失败:', result);
        setRecords([]);
      }
    } catch (error) {
      console.error('[post-management] 加载作品记录失败:', error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 处理搜索功能
   * @param e 表单提交事件
   */
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadRecords(1, searchTerm);
  };

  /**
   * 处理编辑记录
   * @param id 作品ID
   */
  const handleEdit = (id: string) => {
    // 跳转到编辑页面
    window.location.href = `/tools/post/edit/${id}`;
  };

  /**
   * 处理删除记录
   * @param id 作品ID
   */
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个作品吗？')) {
      return;
    }

    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'DELETE'
      });
      const result = await response.json();

      if (result.success) {
        alert('删除成功');
        loadRecords(currentPage, searchTerm);
      } else {
        alert('删除失败: ' + result.message);
      }
    } catch (error) {
      console.error('[post-management] 删除记录失败:', error);
      alert('删除失败');
    }
  };



  /**
   * 切换批量模式
   */
  const toggleBatchMode = () => {
    setIsBatchMode(!isBatchMode);
    setSelectedRecords([]);
  };

  /**
   * 选择/取消选择记录
   * @param id 作品ID
   */
  const toggleRecordSelection = (id: string) => {
    if (selectedRecords.includes(id)) {
      setSelectedRecords(selectedRecords.filter(recordId => recordId !== id));
    } else {
      setSelectedRecords([...selectedRecords, id]);
    }
  };

  /**
   * 全选/取消全选
   */
  const toggleSelectAll = () => {
    if (selectedRecords.length === records.length) {
      setSelectedRecords([]);
    } else {
      setSelectedRecords(records.map(record => record.id));
    }
  };

  /**
   * 批量删除选中的记录
   */
  const handleBatchDelete = async () => {
    if (selectedRecords.length === 0) {
      alert('请先选择要删除的作品');
      return;
    }

    if (!confirm(`确定要删除选中的 ${selectedRecords.length} 个作品吗？此操作不可恢复。`)) {
      return;
    }

    try {
      // 获取认证token
      const token = AuthService.getAccessToken();
      if (!token) {
        alert('请先登录后再进行操作');
        return;
      }

      const deletePromises = selectedRecords.map(id => 
        fetch(`/api/posts/${id}`, { 
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      );
      
      const results = await Promise.all(deletePromises);
      const allSuccess = results.every(response => response.ok);

      if (allSuccess) {
        alert(`成功删除 ${selectedRecords.length} 个作品`);
        setSelectedRecords([]);
        loadRecords(currentPage, searchTerm);
      } else {
        // 检查具体错误
        const errorResponses = await Promise.all(
          results.filter(r => !r.ok).map(r => r.json())
        );
        console.error('删除失败详情:', errorResponses);
        alert('部分作品删除失败，请检查登录状态后重试');
      }
    } catch (error) {
      console.error('[post-management] 批量删除失败:', error);
      alert('批量删除失败，请稍后重试');
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 页面标题和操作栏 */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                🎨 作品管理
              </h1>
              <p className="text-gray-600">管理用户上传的作品，支持批量操作和分类管理</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={toggleBatchMode}
                className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                  isBatchMode 
                    ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:shadow-lg' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {isBatchMode ? '📋 退出批量模式' : '📋 批量操作'}
              </button>
              <Link 
                href="/tools/post/add"
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 text-center"
              >
                ➕ 添加作品
              </Link>
            </div>
          </div>
        </div>
        {/* 分页控件 */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-6 gap-2">
            <button
              onClick={() => loadRecords(currentPage - 1, searchTerm)}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一页
            </button>
            <span className="px-4 py-2 text-gray-600">
              第 {currentPage} 页 / 共 {totalPages} 页
            </span>
            <button
              onClick={() => loadRecords(currentPage + 1, searchTerm)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一页
            </button>
          </div>
        )}

        {/* 搜索栏 */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 backdrop-blur-sm bg-white/80">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索UU号、标题、内容或分类..."
              className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-pink-400 to-purple-500 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200"
            >
              🔍 搜索
            </button>
          </form>
        </div>

        {/* 批量操作工具栏 */}
        {isBatchMode && (
          <div className="bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-xl shadow-sm p-4 mb-6 backdrop-blur-sm">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-orange-800 font-medium">
                📋 批量操作模式 - 已选择 {selectedRecords.length} 个作品
              </div>
              <div className="flex gap-2">
                <button
                  onClick={toggleSelectAll}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 transition-colors"
                >
                  {selectedRecords.length === records.length ? '取消全选' : '全选'}
                </button>
                <button
                  onClick={handleBatchDelete}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-600 transition-colors"
                >
                  🗑️ 批量删除
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 作品记录列表 */}
        <div className="bg-white rounded-xl shadow-sm p-6 backdrop-blur-sm bg-white/80">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
              <p className="text-gray-600 mt-4">加载中...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-gray-600 text-lg">暂无作品记录</p>
              <p className="text-gray-500">点击上方按钮添加第一条记录</p>
            </div>
          ) : (
            <>
              <div className="grid gap-4">
                {records.map((record) => (
                  <div key={record.id} className={`border rounded-lg p-4 transition-all duration-200 ${
                    isBatchMode 
                      ? selectedRecords.includes(record.id) 
                        ? 'border-blue-500 bg-blue-50 shadow-md' 
                        : 'border-gray-100 hover:shadow-md'
                      : 'border-gray-100 hover:shadow-md'
                  }`}>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        {isBatchMode && (
                          <input
                            type="checkbox"
                            checked={selectedRecords.includes(record.id)}
                            onChange={() => toggleRecordSelection(record.id)}
                            className="mt-1 w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg text-gray-800 mb-2">
                            {record.title}
                          </h3>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div>UU号: {record.uu}</div>
                            <div>内容: {record.content.length > 50 ? record.content.substring(0, 50) + '...' : record.content}</div>
                            <div>分类: {record.class}</div>
                            <div>价值: {record.value}</div>
                            {record.images && Array.isArray(record.images) && record.images.length > 0 && (
                              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {record.images.map((image: string | { url?: string; img?: string }, index) => {
                                  // 兼容新旧格式：新格式为对象包含url字段，旧格式为字符串URL
                                  const imageUrl = typeof image === 'string' ? image : image.url || image.img;
                                   
                                  // 如果imageUrl是undefined，使用一个默认的占位图片
                                  const safeImageUrl = imageUrl || '/default-avatar.svg';
                                   
                                  return (
                                    <div key={index} className="relative group">
                                      <ThumbnailWithModal
                                        imageUrl={safeImageUrl}
                                        alt={`作品图片 ${index + 1}`}
                                        className="max-w-full max-h-32 object-contain rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            <div className="text-xs text-gray-500">
                              创建时间: {new Date(record.created_at).toLocaleString('zh-CN')}
                            </div>
                          </div>
                        </div>
                      </div>
                      {!isBatchMode && (
                        <div className="flex gap-2">
                          <Link
                            href={`/tools/post/edit/${record.id}`}
                            className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 transition-colors"
                          >
                            ✏️ 编辑
                          </Link>
                          <button
                            onClick={() => handleDelete(record.id)}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-600 transition-colors"
                          >
                            🗑️ 删除
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>  
          )}
        </div>
      </div>
    </div>
  )
}