// services/apiService.ts
export interface AppIdea {
  id?: number;
  name: string;
  problem: string;
  solution: string;
  category?: string;
  difficulty?: string;
  tags?: string[];
}

export interface GenerateIdeasResponse {
  ideas: AppIdea[];
  cached: boolean;
  timestamp: string;
  count: number;
}

export interface GenerateIdeasRequest {
  count?: number;
  category?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  refresh?: boolean;
}

class ApiService {
  private baseUrl: string;
  private sessionId: string;

  constructor() {
    this.baseUrl = process.env.NODE_ENV === 'production' 
      ? '' // Use relative paths in production
      : 'http://localhost:3000';
    
    this.sessionId = this.generateSessionId();
  }

  private generateSessionId(): string {
    return 'session_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  async generateIdeas(params: GenerateIdeasRequest = {}): Promise<GenerateIdeasResponse> {
    const response = await fetch(`${this.baseUrl}/api/ideas/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        count: params.count || 5,
        category: params.category,
        difficulty: params.difficulty,
        refresh: params.refresh || false
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait a moment before trying again.');
      }
      
      throw new Error(errorData.error || `HTTP ${response.status}: Failed to generate ideas`);
    }

    return response.json();
  }

  async getRandomIdeas(params: {
    count?: number;
    category?: string;
    difficulty?: string;
    excludeIds?: number[];
  } = {}): Promise<AppIdea[]> {
    const queryParams = new URLSearchParams();
    
    if (params.count) queryParams.append('count', params.count.toString());
    if (params.category) queryParams.append('category', params.category);
    if (params.difficulty) queryParams.append('difficulty', params.difficulty);
    if (params.excludeIds?.length) {
      queryParams.append('excludeIds', params.excludeIds.join(','));
    }

    const response = await fetch(`${this.baseUrl}/api/ideas/random?${queryParams}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch random ideas');
    }

    const data = await response.json();
    return data.ideas;
  }

  async trackIdeaAction(ideaId: number, action: 'viewed' | 'discarded' | 'liked'): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/api/ideas/track`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ideaId,
          sessionId: this.sessionId,
          action
        }),
      });
    } catch (error) {
      // Don't fail the main operation if tracking fails
      console.warn('Failed to track idea action:', error);
    }
  }

  async getAnalytics(): Promise<{
    totalIdeas: number;
    newIdeasToday: number;
    topCategories: Array<{ category: string; count: number }>;
    apiUsage: number;
  }> {
    const response = await fetch(`${this.baseUrl}/api/analytics`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch analytics');
    }

    return response.json();
  }

  // Get session ID for debugging/tracking
  getSessionId(): string {
    return this.sessionId;
  }

  // Reset session ID (useful for testing)
  resetSession(): void {
    this.sessionId = this.generateSessionId();
  }
}

export const apiService = new ApiService();