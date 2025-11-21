'use client';

import React from 'react';
import Link from 'next/link';

/**
 * 隐私政策页面组件
 * 详细说明网站如何收集、使用和保护用户数据
 */
export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* 页面头部 */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-4">
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              UU社交
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">隐私政策</h1>
          <p className="text-gray-600">最后更新日期：{new Date().toLocaleDateString('zh-CN')}</p>
        </div>

        {/* 隐私政策内容 */}
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg p-8">
          <div className="prose prose-lg max-w-none">
            {/* 引言 */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">引言</h2>
              <p className="text-gray-700 mb-4">
                欢迎使用UU社交！我们高度重视您的隐私保护。本隐私政策详细说明了我们如何收集、使用、存储和保护您的个人信息。
              </p>
              <p className="text-gray-700">
                在使用我们的服务前，请仔细阅读本政策。如果您不同意本政策的任何内容，请立即停止使用我们的服务。
              </p>
            </section>

            {/* 信息收集 */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">1. 我们收集的信息</h2>
              
              <h3 className="text-xl font-medium text-gray-800 mb-3">1.1 地理位置信息</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li><strong>收集目的</strong>：显示用户所在地区，提供本地化内容推荐</li>
                <li><strong>数据类型</strong>：城市级别的近似位置（通过IP地址或GPS获取）</li>
                <li><strong>收集方式</strong>：仅在获得您明确同意后收集</li>
                <li><strong>存储期限</strong>：会话期间临时存储，不长期保存精确位置</li>
              </ul>

              <h3 className="text-xl font-medium text-gray-800 mb-3 mt-6">1.2 账户信息</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>用户名、邮箱地址（用于账户创建和登录）</li>
                <li>头像图片（可选）</li>
                <li>个人简介信息（可选）</li>
              </ul>

              <h3 className="text-xl font-medium text-gray-800 mb-3 mt-6">1.3 内容信息</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>您发布的帖子内容</li>
                <li>点赞、收藏等互动记录</li>
              </ul>
            </section>

            {/* 信息使用 */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">2. 信息使用方式</h2>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>提供和优化社交服务功能</li>
                <li>显示个性化的内容推荐</li>
                <li>确保服务的安全性和稳定性</li>
                <li>遵守法律法规要求</li>
              </ul>
            </section>

            {/* 用户权利 */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">3. 您的权利</h2>
              <p className="text-gray-700 mb-4">根据相关法律法规，您享有以下权利：</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-pink-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">访问权</h3>
                  <p className="text-sm text-gray-700">查看我们持有的您的个人信息</p>
                </div>
                <div className="bg-pink-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">更正权</h3>
                  <p className="text-sm text-gray-700">更正不准确或不完整的个人信息</p>
                </div>
                <div className="bg-pink-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">删除权</h3>
                  <p className="text-sm text-gray-700">要求删除您的个人信息（"被遗忘权"）</p>
                </div>
                <div className="bg-pink-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">撤回同意权</h3>
                  <p className="text-sm text-gray-700">随时撤回对位置信息收集的同意</p>
                </div>
              </div>
            </section>

            {/* 数据安全 */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">4. 数据安全</h2>
              <p className="text-gray-700 mb-4">
                我们采用行业标准的安全措施保护您的个人信息，包括：
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>数据传输加密（HTTPS）</li>
                <li>敏感信息加密存储</li>
                <li>定期安全审计</li>
                <li>访问权限控制</li>
              </ul>
            </section>

            {/* 联系我们 */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">5. 联系我们</h2>
              <p className="text-gray-700">
                如果您对本隐私政策有任何疑问，或想要行使您的权利，请通过以下方式联系我们：
              </p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700">邮箱：privacy@uusocial.com</p>
                <p className="text-gray-700 mt-2">我们将在15个工作日内回复您的请求。</p>
              </div>
            </section>

            {/* 政策更新 */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">6. 政策更新</h2>
              <p className="text-gray-700">
                我们可能会不时更新本隐私政策。更新后的政策将在本页面发布，并在显著位置通知用户。
              </p>
            </section>
          </div>
        </div>

        {/* 底部导航 */}
        <div className="text-center mt-8">
          <Link 
            href="/" 
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full font-medium hover:shadow-lg transition-all duration-300"
          >
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}