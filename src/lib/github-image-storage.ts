/**
 * 简化版GitHub多仓库管理器
 * 基于命名模式直接推断仓库，避免API限制问题
 * 适用于用户只创建必要图片存储仓库的场景
 */
interface RepositoryInfo {
  exists: boolean;
  size?: number; // 单位：KB
  name?: string;
  error?: string;
}

/**
 * 简化版GitHub图片存储管理器
 * 基于实际GitHub仓库状态智能管理，支持容量检查
 * 适用于需要精确仓库状态和容量管理的场景
 */
class GitHubImageStorage {
  private sortedRepos: string[] = [];
  private readonly baseRepoName = 'UU-images';
  private readonly maxRepoSizeMB = 888; // 最大仓库大小（MB）
  
  constructor(
    private token: string,
    private owner: string
  ) {}
  /**
   * 获取GitHub仓库信息
   */
  private async getRepositoryInfo(owner: string, repo: string): Promise<RepositoryInfo> {
    try {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: {
          Authorization: `token ${this.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      
      if (response.status === 200) {
        const data = await response.json();
        return {
          exists: true,
          size: data.size, // 仓库大小（KB）
          name: data.name
        };
      } else if (response.status === 404) {
        return {
          exists: false,
          error: '仓库不存在'
        };
      } else {
        return {
          exists: false,
          error: `API错误: ${response.status}`
        };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        exists: false,
        error: `网络错误: ${errorMessage}`
      };
    }
  }

  /**
   * 获取用户的所有GitHub仓库
   */
  private async getUserRepositories(): Promise<string[]> {
    try {
      const response = await fetch('https://api.github.com/user/repos', {
        headers: {
          Authorization: `token ${this.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!response.ok) {
        throw new Error(`获取仓库列表失败: ${response.status}`);
      }
      
      const repos = await response.json();
      return repos.map((repo: any) => repo.name);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      console.error('[获取仓库列表] 失败:', errorMessage);
      return [];
    }
  }

  /**
   * 基于实际GitHub仓库初始化仓库列表
   */
  public async getRepos(): Promise<string | null> {
    console.log('[初始化] 开始获取GitHub仓库列表...');
    
    // 获取用户的所有仓库
    const allRepos = await this.getUserRepositories();
    
    // 筛选出符合命名模式的仓库
    const pattern = new RegExp(`^${this.baseRepoName}(-\\d+)?$`);
    const matchedRepos = allRepos.filter(repo => pattern.test(repo));
    
    // 如果没有找到匹配的仓库，返回null
    if (matchedRepos.length === 0) {
      console.log('[初始化] 未找到匹配的仓库');
      return null;
    }
    
    // 按照特定顺序排序：主仓库优先，然后按数字排序
    this.sortedRepos = matchedRepos.sort((a, b) => {
      if (a === this.baseRepoName) return -1;
      if (b === this.baseRepoName) return 1;
      
      const numA = parseInt(a.replace(`${this.baseRepoName}-`, '')) || 0;
      const numB = parseInt(b.replace(`${this.baseRepoName}-`, '')) || 0;
      return numA - numB;
    });
    
    // 检查最后一个仓库的容量
    const repoName = this.sortedRepos[this.sortedRepos.length - 1];
    const repoInfo = await this.getRepositoryInfo(this.owner, repoName);
    
    if (repoInfo.exists && repoInfo.size !== undefined && repoInfo.size !== null && repoInfo.size < this.maxRepoSizeMB * 1024) {
      console.log(`[初始化] 找到可用仓库: ${repoName}, 当前大小: ${repoInfo.size}KB`);
      return repoName;
    } else {
      console.log(`[初始化] 仓库 ${repoName} 已满或不存在，需要创建新仓库`);
      return null;
    }
  }
  /**
   * 获取所有匹配的仓库列表
   */
  public async getAllRepos(): Promise<string[]> {
    // 如果还没有初始化仓库列表，先获取一次
    if (this.sortedRepos.length === 0) {
      await this.getRepos();
    }
    
    return this.sortedRepos;
  }

  /**
   * 创建新仓库（当推断的仓库不存在时）
   */
  public async createNewRepo(): Promise<string> {
    // 如果还没有初始化仓库列表，先获取一次
    if (this.sortedRepos.length === 0) {
      await this.getRepos();
    }
    
    // 计算新仓库的索引
    const existingRepos = this.sortedRepos.filter(repo => repo.startsWith(this.baseRepoName));
    const maxIndex = existingRepos.length > 0 
      ? Math.max(...existingRepos.map(repo => {
          const match = repo.match(new RegExp(`${this.baseRepoName}-(\\d+)`));
          return match ? parseInt(match[1]) : 0;
        }))
      : 0;
    
    const newIndex = maxIndex + 1;
    const newRepoName = `${this.baseRepoName}-${newIndex}`;
    
    console.log(`[创建仓库] 创建新仓库: ${newRepoName}`);
    
    try {
      const response = await fetch('https://api.github.com/user/repos', {
        method: 'POST',
        headers: {
          'Authorization': `token ${this.token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newRepoName,
          description: `UU社交网站图片存储仓库 ${newIndex}`,
          private: false,
          auto_init: true,
          license_template: 'mit'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`创建仓库失败: ${response.status} - ${errorData.message || '未知错误'}`);
      }
      console.log(`[创建仓库] 新仓库创建成功: ${newRepoName}`);
      
      // 将新仓库添加到列表中
      this.sortedRepos.push(newRepoName);
      
      return newRepoName;
    } catch (error) {
      console.error('[创建仓库] 创建失败:', error);
      throw error;
    }
  }
}
export { GitHubImageStorage };
export default GitHubImageStorage;
