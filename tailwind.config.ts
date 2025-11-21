import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 小红书风格粉色系主题
        primary: {
          50: '#fff0f6',
          100: '#ffd6e7',
          200: '#ffadd2',
          300: '#ff85c0',
          400: '#ff5ca8',
          500: '#ff69b4', // 主色调 - 樱花粉
          600: '#d63384', // 玫红渐变
          700: '#c41d7f',
          800: '#9c1b6a',
          900: '#781651',
        },
        // 中性色调
        gray: {
          50: '#f8f9fa',
          100: '#f1f3f5',
          200: '#e9ecef',
          300: '#dee2e6',
          400: '#ced4da',
          500: '#adb5bd',
          600: '#868e96',
          700: '#495057',
          800: '#343a40',
          900: '#212529',
        }
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'sakura-fall': 'sakura-fall 10s linear infinite',
        'heart-pulse': 'heart-pulse 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        'sakura-fall': {
          '0%': { transform: 'translateY(-100px) rotate(0deg)', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { transform: 'translateY(100vh) rotate(360deg)', opacity: '0' },
        },
        'heart-pulse': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
      fontFamily: {
        sans: [
          'var(--font-geist-sans)',           // 英文字体优化
          'PingFang SC', 'Microsoft YaHei',   // 中文字体（苹果/Windows）
          'Hiragino Sans GB', 'WenQuanYi Micro Hei', // 中文字体备选
          'system-ui', 'sans-serif'           // 系统回退
        ],
        mono: [
          'var(--font-geist-mono)',           // 英文等宽字体
          'SF Mono', 'Monaco', 'Consolas',    // 英文等宽备选
          'Microsoft YaHei', 'monospace'      // 中文等宽回退
        ],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}

export default config