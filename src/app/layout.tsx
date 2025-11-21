import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#ff69b4",
};

export const metadata: Metadata = {
  title: "UU美化圈 - 发现创作灵感",
  description: "UU美化圈是一个充满创意的社区，在这里分享你的作品，发现美好的创作灵感，结识志同道合的创作者。",
  keywords: ["美化圈", "创作", "灵感", "设计", "二次元", "可爱风格", "社区"],
  authors: [{ name: "UU美化圈团队" }],
  openGraph: {
    title: "UU美化圈 - 发现创作灵感",
    description: "分享创作，发现灵感，结识朋友 - 加入UU美化圈社区",
    type: "website",
    locale: "zh_CN",
    siteName: "UU美化圈",
  },
  twitter: {
    card: "summary_large_image",
    title: "UU美化圈 - 发现创作灵感",
    description: "分享创作，发现灵感，结识朋友 - 加入UU美化圈社区",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${inter.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600;700&display=swap" 
          rel="stylesheet" 
        />
        <meta name="msapplication-TileColor" content="#ff69b4" />
      </head>
      <body className="font-sans">
        <AuthProvider>
          <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 relative">
            {/* 移动端优先的响应式背景 */}
            <div className="fixed inset-0 bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 sm:bg-gradient-to-r sm:from-pink-50 sm:via-rose-50 sm:to-pink-100 opacity-90"></div>
            
            {/* 主要内容区域 */}
            <div className="relative z-10 pb-20 sm:pb-0">
              {children}
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
