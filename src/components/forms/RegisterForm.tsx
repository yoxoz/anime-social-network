/**
 * 注册表单组件 - 二次元可爱风格
 * 功能：用户注册表单，包含QQ号、昵称、密码等字段验证
 * 特色：樱花飘落动画、玻璃拟态效果、粉色系配色
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';

interface RegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

export default function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const [formData, setFormData] = useState({
    qq: '',
    password: '',
    confirmPassword: '',
    nickname: '',
    inviteUu: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [registeredUU, setRegisteredUU] = useState<string>('');

  // 动态添加CSS样式
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = styles;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);
  
  const { register } = useAuth();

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
    
    // 特殊处理确认密码验证
    if (name === 'password' && formData.confirmPassword) {
      if (value !== formData.confirmPassword) {
        setErrors(prev => ({
          ...prev,
          confirmPassword: '密码不一致'
        }));
      } else {
        setErrors(prev => ({
          ...prev,
          confirmPassword: ''
        }));
      }
    }
  };

  // 樱花粒子动画组件
  const SakuraParticle = ({ delay = 0 }: { delay?: number }) => (
    <motion.div
      className="sakura-particle"
      initial={{ y: -20, x: Math.random() * 40 - 20, opacity: 0 }}
      animate={{ 
        y: 100, 
        x: Math.random() * 60 - 30,
        opacity: [0, 1, 0],
        rotate: Math.random() * 360
      }}
      transition={{
        duration: 3 + Math.random() * 2,
        delay: delay,
        repeat: Infinity,
        repeatDelay: Math.random() * 2
      }}
    >
      🌸
    </motion.div>
  );

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    // QQ号验证（5-12位数字）
    if (!formData.qq.trim()) {
      newErrors.qq = '请输入QQ号';
    } else if (!/^\d{5,12}$/.test(formData.qq)) {
      newErrors.qq = 'QQ号格式不正确（5-12位数字）';
    }
    
    // 昵称验证
    if (!formData.nickname.trim()) {
      newErrors.nickname = '请输入昵称';
    } else if (formData.nickname.length > 20) {
      newErrors.nickname = '昵称不能超过20个字符';
    }
    
    // 密码验证
    if (!formData.password) {
      newErrors.password = '请输入密码';
    } else if (formData.password.length < 6) {
      newErrors.password = '密码长度至少6位';
    }
    
    // 确认密码验证
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = '请确认密码';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = '密码不一致';
    }
    
    // 邀请人UU号验证（可选）
    if (formData.inviteUu.trim()) {
      if (!/^\d{5,12}$/.test(formData.inviteUu)) {
        newErrors.inviteUu = '邀请人UU号格式不正确（5-12位数字）';
      } else if (formData.inviteUu === formData.qq) {
        newErrors.inviteUu = '不能邀请自己哦~';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const success = await register({
        qq: formData.qq,
        password: formData.password,
        nickname: formData.nickname,
        inviteUu: formData.inviteUu
      });
      
      if (success) {
        // 注册成功，从上下文中获取用户信息
        const { user } = useAuth();
        if (user) {
          setRegisteredUU(user.uu);
          setErrors({});
          
          // 3秒后自动跳转到登录或执行成功回调
          setTimeout(() => {
            onSuccess?.();
          }, 3000);
        } else {
          setErrors({ submit: '注册成功但无法获取用户信息' });
        }
      } else {
        setErrors({ submit: '注册失败，请检查输入信息' });
      }
    } catch (error) {
      setErrors({ submit: '网络错误，请稍后重试' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      className="register-form-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* 樱花飘落背景动画 */}
      <div className="sakura-container">
        {[...Array(8)].map((_, i) => (
          <SakuraParticle key={i} delay={i * 0.5} />
        ))}
      </div>

      <motion.div 
        className="register-form"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        {registeredUU ? (
          // 注册成功显示界面
          <motion.div
            className="success-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="success-icon">🎉</div>
            <h2 className="success-title">注册成功！</h2>
            <div className="uu-display">
              <div className="uu-label">您的专属UU号是：</div>
              <div className="uu-number">{registeredUU}</div>
              <div className="uu-tip">请牢记此号码，后续可用于登录</div>
            </div>
            <div className="success-message">
              即将自动跳转到登录页面...
            </div>
          </motion.div>
        ) : (
          // 注册表单界面
          <>
            <motion.h2 
              className="form-title"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              ✨ 加入可爱星球 ✨
            </motion.h2>
            
            <p className="form-subtitle">请填写以下信息，开启你的UU美化圈之旅~</p>

            <form onSubmit={handleSubmit} className="form">
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
              >
                <label htmlFor="qq" className="form-label">
                  💬 QQ号 <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="qq"
                  name="qq"
                  value={formData.qq}
                  onChange={handleChange}
                  className={`form-input ${errors.qq ? 'error' : ''}`}
                  placeholder="请输入5-12位QQ号（用于找回密码）"
                  disabled={isLoading}
                />
                <div className="qq-warning">
                  <span className="warning-icon">⚠️</span>
                  <span className="warning-text">请谨慎填写QQ号，此号码将用于密码找回、身份验证等敏感操作</span>
                </div>
                {errors.qq && (
                  <motion.span 
                    className="error-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {errors.qq}
                  </motion.span>
                )}
              </motion.div>

              <motion.div 
                className="form-group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.5 }}
              >
                <label htmlFor="nickname" className="form-label">
                  🌸 昵称 <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="nickname"
                  name="nickname"
                  value={formData.nickname}
                  onChange={handleChange}
                  className={`form-input ${errors.nickname ? 'error' : ''}`}
                  placeholder="给你的UU账号起个可爱的名字吧~"
                  disabled={isLoading}
                />
                {errors.nickname && (
                  <motion.span 
                    className="error-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {errors.nickname}
                  </motion.span>
                )}
              </motion.div>

              <motion.div 
                className="form-group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.6 }}
              >
                <label htmlFor="password" className="form-label">
                  🔒 密码 <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="设置一个安全的密码（至少6位）"
                  disabled={isLoading}
                />
                {errors.password && (
                  <motion.span 
                    className="error-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {errors.password}
                  </motion.span>
                )}
              </motion.div>

              <motion.div 
                className="form-group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.7 }}
              >
                <label htmlFor="confirmPassword" className="form-label">
                  🔐 确认密码 <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="再次输入密码确认一下~"
                  disabled={isLoading}
                />
                {errors.confirmPassword && (
                  <motion.span 
                    className="error-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {errors.confirmPassword}
                  </motion.span>
                )}
              </motion.div>

              <motion.div 
                className="form-group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.75 }}
              >
                <label htmlFor="inviteUu" className="form-label">
                  🎁 邀请人UU号（可选）
                </label>
                <input
                  type="text"
                  id="inviteUu"
                  name="inviteUu"
                  value={formData.inviteUu}
                  onChange={handleChange}
                  className={`form-input ${errors.inviteUu ? 'error' : ''}`}
                  placeholder="如果有朋友邀请你，请输入TA的UU号~"
                  disabled={isLoading}
                />
                <div className="invite-tip">
                  <span className="tip-icon">💡</span>
                  <span className="tip-text">填写邀请人的UU号，对方等级+1</span>
                </div>
                {errors.inviteUu && (
                  <motion.span 
                    className="error-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {errors.inviteUu}
                  </motion.span>
                )}
              </motion.div>

              {errors.submit && (
                <motion.div 
                  className="submit-error"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  {errors.submit}
                </motion.div>
              )}

              <motion.button
                type="submit"
                className="submit-button"
                disabled={isLoading}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.8 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isLoading ? (
                  <span className="loading-text">🌸 注册中...</span>
                ) : (
                  <span>🚀 开启二次元之旅</span>
                )}
              </motion.button>
            </form>

            <motion.div 
              className="form-footer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.9 }}
            >
              <span>已经有账号了？</span>
              <button
                type="button"
                className="switch-button"
                onClick={onSwitchToLogin}
                disabled={isLoading}
              >
                立即登录 💕
              </button>
            </motion.div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

// 添加CSS样式到全局样式文件或组件外部
const styles = `
  .register-form-container {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #ffeef8 0%, #ffe0f0 50%, #ffcce6 100%);
    overflow: hidden;
    padding: 1rem;
  }

  .sakura-container {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
    z-index: 1;
  }

  .sakura-particle {
    position: absolute;
    font-size: 1.2rem;
    opacity: 0.7;
    filter: drop-shadow(0 2px 4px rgba(255, 105, 180, 0.3));
  }

  .register-form {
    position: relative;
    z-index: 2;
    max-width: 420px;
    width: 100%;
    max-height: 90vh;
    margin: 0 auto;
    padding: 2.5rem 2rem;
    background: rgba(255, 255, 255, 0.85);
    border-radius: 25px;
    box-shadow: 
      0 20px 60px rgba(255, 105, 180, 0.15),
      0 0 0 1px rgba(255, 255, 255, 0.6) inset;
    backdrop-filter: blur(15px);
    border: 1px solid rgba(255, 255, 255, 0.4);
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 105, 180, 0.3) transparent;
  }

  .register-form::-webkit-scrollbar {
    width: 6px;
  }

  .register-form::-webkit-scrollbar-track {
    background: transparent;
  }

  .register-form::-webkit-scrollbar-thumb {
    background: rgba(255, 105, 180, 0.3);
    border-radius: 3px;
  }

  .register-form::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 105, 180, 0.5);
  }

  .success-container {
    text-align: center;
    padding: 2rem 0;
  }

  .success-icon {
    font-size: 4rem;
    margin-bottom: 1rem;
    animation: bounce 1s ease infinite;
  }

  .success-title {
    font-size: 2rem;
    color: #d63384;
    margin-bottom: 2rem;
    font-weight: 700;
  }

  .uu-display {
    background: linear-gradient(135deg, #ffeef8, #ffcce6);
    border-radius: 15px;
    padding: 1.5rem;
    margin-bottom: 2rem;
    border: 2px solid rgba(255, 105, 180, 0.2);
  }

  .uu-label {
    font-size: 1rem;
    color: #666;
    margin-bottom: 0.5rem;
  }

  .uu-number {
    font-size: 2.5rem;
    font-weight: 800;
    color: #d63384;
    letter-spacing: 2px;
    text-shadow: 0 2px 4px rgba(214, 51, 132, 0.3);
    margin-bottom: 0.5rem;
  }

  .uu-tip {
    font-size: 0.875rem;
    color: #888;
    font-style: italic;
  }

  .success-message {
    color: #666;
    font-size: 1rem;
  }
  
  .form-title {
    text-align: center;
    color: #d63384;
    margin-bottom: 0.5rem;
    font-size: 2rem;
    font-weight: 700;
    background: linear-gradient(135deg, #ff69b4, #d63384);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .form-subtitle {
    text-align: center;
    color: #888;
    margin-bottom: 2rem;
    font-size: 1rem;
  }
  
  .form-group {
    margin-bottom: 1.5rem;
  }
  
  .form-label {
    display: block;
    margin-bottom: 0.75rem;
    color: #d63384;
    font-weight: 600;
    font-size: 1rem;
  }

  .required {
    color: #ff4757;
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
    background: rgba(255, 71, 87, 0.05);
  }
  
  .error-message {
    color: #ff4757;
    font-size: 0.875rem;
    margin-top: 0.5rem;
    display: block;
    font-weight: 500;
  }
  
  .submit-error {
    background: linear-gradient(135deg, #ffeef8, #ffcce6);
    color: #ff4757;
    padding: 1rem;
    border-radius: 12px;
    margin-bottom: 1.5rem;
    text-align: center;
    border: 1px solid rgba(255, 71, 87, 0.2);
    font-weight: 500;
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
    transform: none;
  }

  .loading-text {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .form-footer {
    text-align: center;
    margin-top: 2rem;
    color: #888;
    font-size: 0.95rem;
  }
  
  .switch-button {
    background: none;
    border: none;
    color: #ff69b4;
    cursor: pointer;
    text-decoration: underline;
    margin-left: 0.5rem;
    font-weight: 600;
    transition: color 0.3s ease;
  }
  
  .switch-button:hover {
    color: #d63384;
  }

  .qq-warning {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    margin-top: 0.5rem;
    padding: 0.75rem;
    background: linear-gradient(135deg, #fff3cd, #ffeaa7);
    border: 1px solid rgba(255, 193, 7, 0.3);
    border-radius: 8px;
    font-size: 0.875rem;
    color: #856404;
  }

  .warning-icon {
    flex-shrink: 0;
    margin-top: 0.125rem;
  }

  .warning-text {
    line-height: 1.4;
  }

  .invite-tip {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    margin-top: 0.5rem;
    padding: 0.75rem;
    background: linear-gradient(135deg, #e8f5e8, #c8e6c9);
    border: 1px solid rgba(76, 175, 80, 0.3);
    border-radius: 8px;
    font-size: 0.875rem;
    color: #2e7d32;
  }

  .tip-icon {
    flex-shrink: 0;
    margin-top: 0.125rem;
  }

  .tip-text {
    line-height: 1.4;
  }

  @keyframes bounce {
    0%, 20%, 53%, 80%, 100% {
      transform: translate3d(0,0,0);
    }
    40%, 43% {
      transform: translate3d(0, -30px, 0);
    }
    70% {
      transform: translate3d(0, -15px, 0);
    }
    90% {
      transform: translate3d(0, -4px, 0);
    }
  }

  @media (max-width: 640px) {
    .register-form-container {
      padding: 0.5rem;
      align-items: flex-start;
      min-height: 100vh;
    }
    
    .register-form {
      padding: 1.5rem 1rem;
      margin: 0;
      max-height: 100vh;
      border-radius: 20px;
      width: 100%;
      max-width: none;
    }
    
    .form-title {
      font-size: 1.5rem;
      margin-bottom: 0.3rem;
    }
    
    .form-subtitle {
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }
    
    .form-group {
      margin-bottom: 1.2rem;
    }
    
    .form-input {
      padding: 0.875rem 1rem;
      font-size: 0.95rem;
    }
    
    .submit-button {
      padding: 0.875rem;
      font-size: 1rem;
    }
    
    .uu-number {
      font-size: 1.8rem;
    }
    
    .success-container {
      padding: 1rem 0;
    }
    
    .success-icon {
      font-size: 3rem;
    }
    
    .success-title {
      font-size: 1.5rem;
    }
  }

  @media (max-width: 390px) {
    .register-form {
      padding: 1.2rem 0.8rem;
    }
    
    .form-title {
      font-size: 1.3rem;
    }
    
    .form-subtitle {
      font-size: 0.85rem;
    }
  }

  @media (max-height: 700px) {
    .register-form {
      max-height: 95vh;
    }
    
    .form-group {
      margin-bottom: 1rem;
    }
    
    .form-title {
      margin-bottom: 0.2rem;
    }
    
    .form-subtitle {
      margin-bottom: 1rem;
    }
  }
`;