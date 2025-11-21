/**
 * 用户注册页面
 * 路径：/register
 * 功能：用户注册表单，包含UU号、昵称、密码、qq号等字段
 */

'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

const RegisterForm = dynamic(() => import('@/components/forms/RegisterForm'), {
  ssr: false,
  loading: () => (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p>正在加载注册页面...</p>
    </div>
  )
});

export default function RegisterPage() {
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <h1 className="auth-title">🌸 加入UU大家庭 🌸</h1>
          <p className="auth-subtitle">创建您的专属账户</p>
        </div>
        
        <Suspense fallback={
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>正在加载注册表单...</p>
          </div>
        }>
          <RegisterForm />
        </Suspense>
        
        <div className="auth-footer">
          <p>已有账户？</p>
          <Link href="/login" className="auth-link">
            立即登录 💕
          </Link>
        </div>
      </div>
      
      {/* 背景装饰 */}
      <div className="bg-decoration">
        <div className="heart-float heart-1">💕</div>
        <div className="heart-float heart-2">💖</div>
        <div className="heart-float heart-3">💗</div>
        <div className="heart-float heart-4">💝</div>
        <div className="heart-float heart-5">💘</div>
        <div className="star-float star-1">⭐</div>
        <div className="star-float star-2">✨</div>
        <div className="star-float star-3">🌟</div>
      </div>
      
      <style jsx>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #fff0f8 0%, #ffe6f0 50%, #ffd4e0 100%);
          position: relative;
          overflow: hidden;
          padding: 2rem 1rem;
        }
        
        .auth-container {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 25px;
          padding: 3rem 2rem;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.1);
          max-width: 500px;
          width: 100%;
          position: relative;
          z-index: 10;
        }
        
        .auth-header {
          text-align: center;
          margin-bottom: 2.5rem;
        }
        
        .auth-title {
          font-size: 2.2rem;
          font-weight: 700;
          background: linear-gradient(135deg, #ff69b4, #d63384, #ff1493);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }
        
        .auth-subtitle {
          color: #999;
          font-size: 1.1rem;
          margin-bottom: 0;
          font-weight: 500;
        }
        
        .auth-footer {
          text-align: center;
          margin-top: 2.5rem;
          padding-top: 2rem;
          border-top: 1px solid rgba(255, 182, 193, 0.4);
        }
        
        .auth-footer p {
          color: #777;
          margin-bottom: 0.5rem;
          font-size: 0.95rem;
        }
        
        .auth-link {
          color: #ff69b4;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.3s ease;
          position: relative;
        }
        
        .auth-link:hover {
          color: #d63384;
          transform: translateY(-2px);
        }
        
        .auth-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          transition: width 0.3s ease;
        }
        
        .auth-link:hover::after {
          width: 100%;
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
        
        /* 背景装饰动画 */
        .bg-decoration {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 1;
        }
        
        .heart-float {
          position: absolute;
          font-size: 1.2rem;
          opacity: 0.4;
          animation: heartFloat 8s ease-in-out infinite;
          filter: drop-shadow(0 2px 4px rgba(255, 105, 180, 0.2));
        }
        
        .heart-1 {
          top: 15%;
          left: 8%;
          animation-delay: 0s;
        }
        
        .heart-2 {
          top: 25%;
          right: 12%;
          animation-delay: 1.5s;
        }
        
        .heart-3 {
          bottom: 35%;
          left: 15%;
          animation-delay: 3s;
        }
        
        .heart-4 {
          bottom: 25%;
          right: 8%;
          animation-delay: 4.5s;
        }
        
        .heart-5 {
          top: 55%;
          left: 3%;
          animation-delay: 6s;
        }
        
        .star-float {
          position: absolute;
          font-size: 1rem;
          opacity: 0.3;
          animation: starTwinkle 4s ease-in-out infinite;
        }
        
        .star-1 {
          top: 30%;
          left: 25%;
          animation-delay: 0s;
        }
        
        .star-2 {
          top: 60%;
          right: 20%;
          animation-delay: 1.3s;
        }
        
        .star-3 {
          bottom: 15%;
          left: 30%;
          animation-delay: 2.6s;
        }
        
        @keyframes heartFloat {
          0%, 100% {
            transform: translateY(0px) scale(1) rotate(0deg);
          }
          50% {
            transform: translateY(-25px) scale(1.1) rotate(10deg);
          }
        }
        
        @keyframes starTwinkle {
          0%, 100% {
            transform: scale(1) rotate(0deg);
            opacity: 0.3;
          }
          50% {
            transform: scale(1.2) rotate(180deg);
            opacity: 0.6;
          }
        }
        
        @media (max-width: 640px) {
          .auth-container {
            padding: 2rem 1.5rem;
            margin: 1rem;
            border-radius: 20px;
          }
          
          .auth-title {
            font-size: 1.9rem;
          }
          
          .auth-subtitle {
            font-size: 1rem;
          }
        }
        
        @media (max-width: 480px) {
          .auth-page {
            padding: 1rem 0.5rem;
          }
          
          .auth-container {
            padding: 1.5rem 1rem;
          }
          
          .auth-title {
            font-size: 1.7rem;
          }
        }
      `}</style>
    </div>
  );
}