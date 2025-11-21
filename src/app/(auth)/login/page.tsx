/**
 * 用户登录页面
 * 路径：/login
 * 功能：用户登录表单，支持UU号登录
 */

'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const LoginForm = dynamic(() => import('@/components/forms/LoginForm'), {
  ssr: false,
  loading: () => (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p>正在加载登录页面...</p>
    </div>
  )
});

export default function LoginPage() {
  const router = useRouter();
  const handleLoginSuccess = () => {
    router.push('/page');
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <h1 className="auth-title">✨ 欢迎来到UU美化圈 ✨</h1>
          <p className="auth-subtitle">使用您的UU号登录账户</p>
        </div>
        
        <Suspense fallback={
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>正在加载登录表单...</p>
          </div>
        }>
          <LoginForm onSuccess={handleLoginSuccess} />
        </Suspense>
        
        <div className="auth-footer">
          <p>还没有账户？</p>
          <Link href="/register" className="auth-link">
            立即注册 💕
          </Link>
        </div>
      </div>
      
      {/* 背景装饰 */}
      <div className="bg-decoration">
        <div className="sakura-float sakura-1">🌸</div>
        <div className="sakura-float sakura-2">🌸</div>
        <div className="sakura-float sakura-3">🌸</div>
        <div className="sakura-float sakura-4">🌸</div>
        <div className="sakura-float sakura-5">🌸</div>
      </div>
      
      <style jsx>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #ffeef8 0%, #ffe0f0 50%, #ffcce6 100%);
          position: relative;
          overflow: hidden;
          padding: 2rem 1rem;
        }
        
        .auth-container {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 2rem 1.5rem;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          max-width: 420px;
          width: 100%;
          position: relative;
          z-index: 10;
        }
        
        .auth-header {
          text-align: center;
          margin-bottom: 1.5rem;
        }
        
        .auth-title {
          font-size: 2rem;
          font-weight: 700;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }
        
        .auth-subtitle {
          color: #888;
          font-size: 1rem;
          margin-bottom: 0;
        }
        
        .auth-footer {
          text-align: center;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(255, 182, 193, 0.3);
        }
        
        .auth-footer p {
          color: #666;
          margin-bottom: 0.5rem;
        }
        
        .auth-link {
          color: #ff69b4;
          text-decoration: none;
          font-weight: 600;
          transition: color 0.3s ease;
        }
        
        .auth-link:hover {
          color: #d63384;
        }
        
        .loading-container {
          text-align: center;
          padding: 2rem;
        }
        
        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(255, 182, 193, 0.3);
          border-top: 4px solid #ff69b4;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        /* 背景樱花飘落动画 */
        .bg-decoration {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 1;
        }
        
        .sakura-float {
          position: absolute;
          font-size: 1.5rem;
          opacity: 0.6;
          animation: float 6s ease-in-out infinite;
          filter: drop-shadow(0 2px 4px rgba(255, 105, 180, 0.3));
        }
        
        .sakura-1 {
          top: 10%;
          left: 10%;
          animation-delay: 0s;
        }
        
        .sakura-2 {
          top: 20%;
          right: 15%;
          animation-delay: 1s;
        }
        
        .sakura-3 {
          bottom: 30%;
          left: 20%;
          animation-delay: 2s;
        }
        
        .sakura-4 {
          bottom: 20%;
          right: 10%;
          animation-delay: 3s;
        }
        
        .sakura-5 {
          top: 50%;
          left: 5%;
          animation-delay: 4s;
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(180deg);
          }
        }
        
        @media (max-width: 640px) {
          .auth-container {
            padding: 2rem 1.5rem;
            margin: 1rem;
          }
          
          .auth-title {
            font-size: 1.75rem;
          }
        }
      `}</style>
    </div>
  );
}