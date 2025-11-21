/**
 * GitHub + jsDelivr 图床上传服务
 * 提供图片上传到GitHub仓库并通过jsDelivr CDN加速的功能
 */

import { GitHubImageStorage } from './github-image-storage';

interface UploadConfig {
  owner: string;        // GitHub用户名或组织名
  branch?: string;     // 分支名称（默认：main）
  token: string;       // GitHub个人访问令牌
  folder?: string;     // 存储文件夹（默认：images）
}

interface UploadResult {
  success: boolean;
  url?: string;        // jsDelivr CDN URL
  githubUrl?: string;  // GitHub原始URL
  message?: string;
  fileName?: string;
  filePath?: string;   // 文件路径
  repo?: string;      // 存储仓库
  sha?: string;       // 文件SHA值
}

/**
 * GitHub图床上传类
 */
export class GitHubImageManager {
  private config: UploadConfig;
  private storage: GitHubImageStorage;

  constructor(config: UploadConfig) {
    this.config = {
      branch: 'main',
      folder: 'images',
      ...config
    };
    
    // 初始化GitHub图片存储管理器
    this.storage = new GitHubImageStorage(
      config.token,
      config.owner
    );
  }

  /**
   * 上传图片到GitHub仓库
   * @param file - 要上传的图片文件
   * @param customPath - 自定义文件路径（可选）
   * @returns 上传结果
   */
  async uploadImage(file: File, customPath?: string): Promise<UploadResult> {
    try {
      // 验证文件大小（最大10MB）
      if (file.size > 10 * 1024 * 1024) {
        return {
          success: false,
          message: '单张大小超过限制（最大10MB）'
        };
      }

      // 生成文件名
      const fileName = this.generateFileName(file.name);
      const filePath = customPath 
        ? `${this.config.folder}/${customPath}/${fileName}`
        : `${this.config.folder}/${fileName}`;

      // 读取文件内容并转换为base64
      const fileContent = await this.fileToBase64(file);

      // 上传到GitHub并获取存储信息
      const uploadResult = await this.uploadToGitHub(filePath, fileContent);

      // 生成jsDelivr CDN URL
      const cdnUrl = this.generateCDNUrl(filePath, uploadResult.repo);

      return {
        success: true,
        url: cdnUrl,
        githubUrl: uploadResult.githubUrl,
        fileName: fileName,
        filePath: filePath,
        repo: uploadResult.repo,
        sha: uploadResult.sha,
        message: '图片上传成功'
      };

    } catch (error) {
      console.error('GitHub上传失败:', error);
      return {
        success: false,
        message: `上传失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }

  /**
   * 批量上传多张图片
   */
  async uploadImages(files: File[], customPath?: string): Promise<UploadResult[]> {
    const results: UploadResult[] = [];
    let consecutiveUploads = 0;
    
    for (const file of files) {
      try {
        const result = await this.uploadImage(file, customPath);
        results.push(result);
        consecutiveUploads++;
        
        // 智能延时：连续上传5个文件后延时
        if (consecutiveUploads >= 5) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          consecutiveUploads = 0; // 重置计数器
        }
      } catch (error) {
        results.push({
          success: false,
          message: `上传失败: ${error instanceof Error ? error.message : '未知错误'}`
        });
        
        // 遇到错误时增加延时并重置计数器
        await new Promise(resolve => setTimeout(resolve, 2000));
        consecutiveUploads = 0;
      }
    }
  
  return results;
}

  /**
   * 删除GitHub上的图片
   * @param filePath - 文件路径
   * @param imageInfo - 图片存储信息（可选，如果提供则直接使用）
   * @returns 删除结果
   */
  async deleteImage(filePath: string, imageInfo: { sha: string; repo: string }): Promise<UploadResult> {
    try {
      // 删除文件
      await this.deleteFromGitHub(filePath, imageInfo.sha, imageInfo.repo);

      return {
        success: true,
        message: '图片删除成功'
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      console.error('GitHub删除失败:', errorMessage);
      return {
        success: false,
        message: `删除失败: ${errorMessage}`
      };
    }
  }
  /**
   * 生成唯一文件名
   */
  private generateFileName(originalName: string): string {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const extension = originalName.split('.').pop() || 'jpg';
    return `${timestamp}-${randomStr}.${extension}`;
  }

  /**
   * 将文件转换为base64编码
   */
  private async fileToBase64(file: File | any): Promise<string> {
    // 检查是否是浏览器环境中的File对象
    if (file.arrayBuffer && typeof file.arrayBuffer === 'function') {
      // 支持Node.js环境中的模拟File对象
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      return buffer.toString('base64');
    }
    
    // 浏览器环境中的File对象
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        // 移除data URL前缀
        const base64Content = base64.split(',')[1];
        resolve(base64Content);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * 上传文件到GitHub（改进版，支持SHA刷新重试机制）
   * @returns 上传结果，包含GitHub URL、存储仓库和文件SHA值
   */
  private async uploadToGitHub(filePath: string, content: string): Promise<{ githubUrl: string; repo: string; sha: string }> {
    // 动态获取可用的仓库名称
    const availableRepo = await this.storage.getRepos();
    let repo: string;
    
    if (!availableRepo) {
      // 如果没有可用仓库，尝试创建新仓库
      const newRepo = await this.storage.createNewRepo();
      if (!newRepo) {
        throw new Error('无法获取或创建可用的GitHub仓库');
      }
      repo = newRepo;
    } else {
      repo = availableRepo;
    }

    // 添加改进的重试机制，最多重试3次
    const maxRetries = 3;
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`上传尝试 ${attempt}/${maxRetries}: ${filePath}`);
        
        // 在每次重试前获取最新的仓库SHA值
        const latestRepositorySha = await this.getLatestRepositorySha(repo);
        console.log(`获取到最新仓库SHA: ${latestRepositorySha.substring(0, 8)}...`);
        
        // 检查文件是否已存在，获取其SHA值
        const existingFileSha = await this.getFileSha(filePath, repo);
        
        // 构建请求体，使用正确的SHA值
        const requestBody: any = {
          message: `Upload image: ${filePath}`,
          content: content,
          branch: this.config.branch
        };
        
        // 如果文件已存在，需要提供SHA值进行更新
        if (existingFileSha) {
          requestBody.sha = existingFileSha;
          console.log(`文件已存在，使用SHA: ${existingFileSha.substring(0, 8)}... 进行更新`);
        } else {
          console.log(`创建新文件，不设置SHA`);
        }
        
        // 使用AbortController设置超时（30秒）
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);
        
        const response = await fetch(
          `https://api.github.com/repos/${this.config.owner}/${repo}/contents/${filePath}`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `token ${this.config.token}`,
              'Content-Type': 'application/json',
              'Accept': 'application/vnd.github.v3+json'
            },
            body: JSON.stringify(requestBody),
            signal: controller.signal
          }
        );
        
        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json();
          lastError = new Error(`GitHub API错误: ${errorData.message || response.statusText}`);
          
          // 如果是SHA冲突错误，等待后重试（会获取新的SHA值）
          if (errorData.message && errorData.message.includes('sha')) {
            console.log(`SHA冲突错误，等待 ${attempt} 秒后重试（将获取最新SHA）`);
            if (attempt < maxRetries) {
              await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // 指数退避
              continue;
            }
          }
          throw lastError;
        }

        const result = await response.json();
        console.log(`上传成功: ${filePath}`);
        return {
          githubUrl: result.content.html_url,
          repo: repo,
          sha: result.content.sha
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('未知错误');
        console.error(`上传尝试 ${attempt} 失败:`, lastError.message);
        
        // 如果是网络错误或超时，重试
        if (error instanceof Error && (error.name === 'AbortError' || (error as any).code === 'ECONNRESET')) {
          if (attempt < maxRetries) {
            console.log(`网络错误，等待 ${attempt} 秒后重试`);
            await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
            continue;
          }
        }
        
        // 最后一次尝试仍然失败，抛出错误
        if (attempt === maxRetries) {
          throw lastError;
        }
      }
    }
    
    throw lastError || new Error('上传失败');
  }

  /**
   * 获取文件的当前SHA值
   * @param filePath - 文件路径
   * @param repo - 仓库名称
   * @returns 文件的SHA值，如果文件不存在则返回null
   */
  private async getFileSha(filePath: string, repo: string): Promise<string | null> {
    try {
      const response = await fetch(
        `https://api.github.com/repos/${this.config.owner}/${repo}/contents/${filePath}?ref=${this.config.branch}`,
        {
          headers: {
            'Authorization': `token ${this.config.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      if (response.status === 404) {
        // 文件不存在
        return null;
      }

      if (!response.ok) {
        throw new Error(`获取文件信息失败: ${response.statusText}`);
      }

      const fileInfo = await response.json();
      return fileInfo.sha;
    } catch (error) {
      console.error('获取文件SHA失败:', error);
      return null;
    }
  }

  /**
   * 获取仓库的最新SHA值（仓库级别的SHA，用于并发控制）
   * @param repo - 仓库名称
   * @returns 仓库的最新SHA值
   */
  private async getLatestRepositorySha(repo: string): Promise<string> {
    try {
      const response = await fetch(
        `https://api.github.com/repos/${this.config.owner}/${repo}/git/refs/heads/${this.config.branch}`,
        {
          headers: {
            'Authorization': `token ${this.config.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`获取仓库SHA失败: ${response.statusText}`);
      }

      const refData = await response.json();
      return refData.object.sha;
    } catch (error) {
      console.error('获取仓库SHA失败:', error);
      throw error;
    }
  }

 
  /**
   * 从GitHub删除文件
   */
  private async deleteFromGitHub(filePath: string, sha: string, repo: string): Promise<void> {
    const response = await fetch(
      `https://api.github.com/repos/${this.config.owner}/${repo}/contents/${filePath}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `token ${this.config.token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json'
        },
        body: JSON.stringify({
          message: `Delete image: ${filePath}`,
          sha: sha,
          branch: this.config.branch
        })
      }
    );

    if (!response.ok) {
      throw new Error(`删除文件失败: ${response.statusText}`);
    }
  }

  /**
   * 生成jsDelivr CDN URL
   */
  private generateCDNUrl(filePath: string, repo: string): string {
    return `https://cdn.jsdelivr.net/gh/${this.config.owner}/${repo}@${this.config.branch}/${filePath}`;
  }
}

/**
 * 创建默认的GitHub上传器实例
 * 需要在环境变量中配置 GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO
 */
export function createGitHubManager(): GitHubImageManager {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;

  if (!token || !owner) {
    throw new Error('GitHub配置缺失，请设置 GITHUB_TOKEN, GITHUB_OWNER 环境变量');
  }

  return new GitHubImageManager({
    token,
    owner,
    branch: process.env.GITHUB_BRANCH || 'main',
    folder: process.env.GITHUB_FOLDER || 'images'
  });
}

/**
 * 简化上传函数（适用于单次上传）
 */
export async function uploadImageToGitHub(file: File, config: UploadConfig): Promise<UploadResult> {
  const uploader = new GitHubImageManager(config);
  return uploader.uploadImage(file);
}