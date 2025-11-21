/**
 * 登录表单组件
 * 功能：用户登录表单，支持UU号登录，包含表单验证和错误处理
 */

'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

interface LoginFormProps {
  onSuccess?: () => void;
}

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const [formData, setFormData] = useState({
    uu: '',
    password: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // 清除对应字段的错误
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.uu.trim()) {
      newErrors.uu = '请输入UU号';
    } else {
      // 验证UU号格式（5-12位数字）
      const uuRegex = /^\d{5,12}$/;
      if (!uuRegex.test(formData.uu)) {
        newErrors.uu = 'UU号格式不正确，请输入5-12位数字';
      }
    }
    
    if (!formData.password) {
      newErrors.password = '请输入密码';
    } else if (formData.password.length < 6) {
      newErrors.password = '密码长度至少6位';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 清除之前的错误
    setErrors({});
    
    // 表单验证
    const validationErrors: Record<string, string> = {};
    
    if (!formData.uu.trim()) {
      validationErrors.uu = '请输入UU号';
    } else if (!/^\d{5,12}$/.test(formData.uu)) {
      validationErrors.uu = 'UU号格式不正确（5-12位数字）';
    }
    
    if (!formData.password) {
      validationErrors.password = '请输入密码';
    } else if (formData.password.length < 6) {
      validationErrors.password = '密码长度至少6位';
    }
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log('Attempting login with UU:', formData.uu);
      const result = await login({
        uu: formData.uu.trim(),
        password: formData.password
      });
      
      console.log('Login result:', { success: result.success, hasError: !!result.error });
      
      if (result.success) {
        console.log('Login successful, calling onSuccess');
        setErrors({});
        // 显示成功提示
        setTimeout(() => {
          console.log('Attempting navigation, onSuccess exists:', !!onSuccess);
          // 优先使用onSuccess回调，如果没有则使用router跳转
          if (onSuccess) {
            console.log('Calling onSuccess callback');
            onSuccess();
          } else {
            console.log('Using router.push to /feed');
            // 使用window.location.href作为备选方案
            try {
              router.push('/feed');
            } catch (error) {
              console.error('Router push failed:', error);
              window.location.href = '/feed';
            }
          }
          console.log('Navigation call completed');
        }, 1000);
      } else {
        console.log('Login failed with error:', result.error);
        setErrors({ submit: result.error || '登录失败，请重试' });
      }
    } catch (error) {
      console.error('Login error caught:', error);
      setErrors({ submit: '登录异常，请稍后重试' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-form-container">
      <div className="login-form">
        <h2 className="form-title">登录UU美化圈</h2>
        
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="uu" className="form-label">
              UU号
            </label>
            <input
              type="text"
              id="uu"
              name="uu"
              value={formData.uu}
              onChange={handleChange}
              className={`form-input ${errors.uu ? 'error' : ''}`}
              placeholder="请输入5-12位数字UU号"
              disabled={isLoading}
            />
            {errors.uu && (
              <span className="error-message">{errors.uu}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              密码
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="请输入密码"
              disabled={isLoading}
            />
            {errors.password && (
              <span className="error-message">{errors.password}</span>
            )}
          </div>

          {errors.submit && (
            <div className="submit-error">
              {errors.submit}
            </div>
          )}

          <button
            type="submit"
            className="submit-button"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                登录中...
              </span>
            ) : '登录'}
          </button>
        </form>
      </div>

      <style jsx>{`
        .login-form-container {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #ffeef8 0%, #ffe0f0 50%, #ffcce6 100%);
          overflow: hidden;
          padding: 1rem;
        }
        
        .login-form {
          position: relative;
          z-index: 2;
          max-width: 380px;
          width: 100%;
          max-height: 85vh;
          margin: 0 auto;
          padding: 1.5rem;
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          box-shadow: 
            0 15px 50px rgba(255, 105, 180, 0.15),
            0 0 0 1px rgba(255, 255, 255, 0.6) inset;
          backdrop-filter: blur(15px);
          border: 1px solid rgba(255, 255, 255, 0.4);
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 105, 180, 0.3) transparent;
        }

        .login-form::-webkit-scrollbar {
          width: 6px;
        }

        .login-form::-webkit-scrollbar-track {
          background: transparent;
        }

        .login-form::-webkit-scrollbar-thumb {
          background: rgba(255, 105, 180, 0.3);
          border-radius: 3px;
        }

        .login-form::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 105, 180, 0.5);
        }
        
        .form-title {
          text-align: center;
          color: #d63384;
          margin-bottom: 1.5rem;
          font-size: 1.7rem;
          font-weight: 700;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .form-group {
          margin-bottom: 1.25rem;
        }
        
        .form-label {
          display: block;
          margin-bottom: 0.5rem;
          color: #666;
          font-weight: 500;
        }
        
        .form-input {
          width: 100%;
          padding: 1rem 1.25rem;
          border: 2px solid rgba(255, 182, 193, 0.4);
          border-radius: 15px;
          font-size: 1rem;
          background: rgba(255, 255, 255, 0.7);
          transition: all 0.3s ease;
          box-shadow: 0 2px 10px rgba(255, 182, 193, 0.1);
        }
        
        .form-input:focus {
          outline: none;
          border-color: #ff69b4;
          box-shadow: 
            0 0 0 3px rgba(255, 105, 180, 0.2),
            0 4px 20px rgba(255, 105, 180, 0.15);
          transform: translateY(-1px);
        }
        
        .form-input.error {
          border-color: #ff4757;
        }
        
        .error-message {
          color: #ff4757;
          font-size: 0.875rem;
          margin-top: 0.25rem;
          display: block;
        }
        
        .submit-error {
          background: #ffeaea;
          color: #ff4757;
          padding: 0.75rem;
          border-radius: 6px;
          margin-bottom: 1rem;
          text-align: center;
        }
        
        .submit-button {
          width: 100%;
          background: linear-gradient(135deg, #ff69b4, #d63384);
          color: white;
          border: none;
          padding: 1.125rem;
          border-radius: 15px;
          font-size: 1.125rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(255, 105, 180, 0.3);
          margin-top: 1rem;
        }
        
        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 25px rgba(255, 105, 180, 0.4);
        }
        
        .submit-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        @media (max-width: 640px) {
          .login-form-container {
            padding: 0.5rem;
            align-items: flex-start;
            min-height: 100vh;
          }
          
          .login-form {
            padding: 1.5rem 1rem;
            margin: 0;
            max-height: 100vh;
            border-radius: 20px;
            width: 100%;
            max-width: none;
          }
          
          .form-title {
            font-size: 1.5rem;
            margin-bottom: 1.5rem;
          }
          
          .form-input {
            padding: 0.875rem 1rem;
            font-size: 0.95rem;
          }
          
          .submit-button {
            padding: 0.875rem;
            font-size: 1rem;
          }
        }

        @media (max-width: 390px) {
          .login-form {
            padding: 1.2rem 0.8rem;
          }
          
          .form-title {
            font-size: 1.3rem;
          }
        }

        @media (max-height: 700px) {
          .login-form {
            max-height: 95vh;
          }
          
          .form-title {
            margin-bottom: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
}