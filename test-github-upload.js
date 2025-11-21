/**
 * GitHub图片上传改进重试机制测试脚本
 * 用于验证SHA刷新重试机制是否正常工作
 */

const { GitHubImageManager } = require('./src/lib/github-image-manage');

// 测试配置
const config = {
  owner: process.env.GITHUB_OWNER || 'your-username',
  token: process.env.GITHUB_TOKEN || 'your-token',
  branch: 'main',
  folder: 'images'
};

async function testUpload() {
  try {
    console.log('=== GitHub图片上传改进重试机制测试 ===');
    
    // 创建上传管理器
    const uploader = new GitHubImageManager(config);
    
    // 模拟一个文件对象
    const mockFile = {
      name: 'test-image.jpg',
      size: 1024, // 1KB
      arrayBuffer: async () => {
        // 创建一个简单的1KB测试数据
        return new ArrayBuffer(1024);
      }
    };
    
    console.log('开始上传测试...');
    
    // 测试上传
    const result = await uploader.uploadImage(mockFile, 'test');
    
    if (result.success) {
      console.log('✅ 上传成功！');
      console.log('文件URL:', result.url);
      console.log('GitHub URL:', result.githubUrl);
      console.log('文件路径:', result.filePath);
      console.log('仓库:', result.repo);
      console.log('SHA:', result.sha);
    } else {
      console.log('❌ 上传失败:', result.message);
    }
    
  } catch (error) {
    console.error('测试过程中发生错误:', error);
  }
}

// 检查环境变量
if (!process.env.GITHUB_TOKEN || !process.env.GITHUB_OWNER) {
  console.log('⚠️  请设置以下环境变量:');
  console.log('GITHUB_TOKEN=your-github-token');
  console.log('GITHUB_OWNER=your-github-username');
  console.log('例如: GITHUB_TOKEN=ghp_xxx GITHUB_OWNER=yourname node test-github-upload.js');
  process.exit(1);
}

// 运行测试
testUpload();