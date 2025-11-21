import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white';
  text?: string;
  fullScreen?: boolean;
}

/**
 * 加载动画组件
 * [trace-id] loading-spinner-component
 * 
 * @param {LoadingSpinnerProps} props - 组件属性
 * @param {string} props.size - 尺寸大小 (sm/md/lg)
 * @param {string} props.color - 颜色主题 (primary/secondary/white)
 * @param {string} props.text - 加载文本
 * @param {boolean} props.fullScreen - 是否全屏显示
 * @returns {JSX.Element} 加载动画组件
 * 
 * @example
 * // 基础使用
 * <LoadingSpinner />
 * 
 * // 自定义尺寸和颜色
 * <LoadingSpinner size="lg" color="secondary" />
 * 
 * // 带文本的全屏加载
 * <LoadingSpinner text="加载中..." fullScreen={true} />
 */
export default function LoadingSpinner({ 
  size = 'md', 
  color = 'primary', 
  text,
  fullScreen = false 
}: LoadingSpinnerProps) {
  const sizeMap = {
    sm: { spinner: 'w-6 h-6', dot: 'w-1.5 h-1.5', text: 'text-sm' },
    md: { spinner: 'w-8 h-8', dot: 'w-2 h-2', text: 'text-base' },
    lg: { spinner: 'w-12 h-12', dot: 'w-3 h-3', text: 'text-lg' }
  };

  const colorMap = {
    primary: 'bg-pink-500',
    secondary: 'bg-purple-500',
    white: 'bg-white'
  };

  const currentSize = sizeMap[size];
  const currentColor = colorMap[color];

  const containerClass = fullScreen 
    ? 'fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50'
    : 'flex items-center justify-center';

  return (
    <div className={containerClass}>
      <div className="flex flex-col items-center gap-3">
        <motion.div 
          className={`relative ${currentSize.spinner}`}
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          {/* 外圈点 */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => (
            <motion.div
              key={angle}
              className={`absolute ${currentSize.dot} ${currentColor} rounded-full`}
              style={{
                top: '50%',
                left: '50%',
                transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${size === 'sm' ? '8px' : size === 'md' ? '12px' : '16px'})`
              }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: index * 0.1,
                ease: "easeInOut"
              }}
            />
          ))}
        </motion.div>
        
        {text && (
          <motion.p 
            className={`${currentSize.text} text-gray-600 font-medium`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {text}
          </motion.p>
        )}
      </div>
    </div>
  );
}