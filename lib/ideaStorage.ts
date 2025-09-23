// lib/ideaStorage.ts - Local storage manager for ideas
export interface AppIdea {
  id: string; // Changed to string for better uniqueness
  name: string;
  problem: string;
  solution: string;
  category?: string;
  difficulty?: string;
  tags?: string[];
  createdAt: string;
  status: 'discovered' | 'seen' | 'favorite';
  similarity?: number; // For duplicate detection
}

export interface IdeaStats {
  totalIdeas: number;
  seenIdeas: number;
  favoriteIdeas: number;
  categories: Record<string, number>;
}

class IdeaStorageManager {
  private static instance: IdeaStorageManager;
  private readonly STORAGE_KEY = 'ai-app-ideas';
  private readonly MAX_IDEAS = 1000; // Limit to prevent localStorage overflow
  
  static getInstance(): IdeaStorageManager {
    if (!IdeaStorageManager.instance) {
      IdeaStorageManager.instance = new IdeaStorageManager();
    }
    return IdeaStorageManager.instance;
  }

  // Generate unique ID for ideas
  private generateIdeaId(name: string, problem: string): string {
    const content = `${name.toLowerCase().trim()}-${problem.toLowerCase().trim()}`;
    return btoa(content).replace(/[+/=]/g, '').slice(0, 16);
  }

  // Calculate similarity between two ideas (simple word-based comparison)
  private calculateSimilarity(idea1: AppIdea, idea2: AppIdea): number {
    const normalize = (text: string) => text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
    
    const words1 = [
      ...normalize(idea1.name),
      ...normalize(idea1.problem),
      ...normalize(idea1.solution)
    ];
    
    const words2 = [
      ...normalize(idea2.name),
      ...normalize(idea2.problem),
      ...normalize(idea2.solution)
    ];

    const set1 = new Set(words1);
    const set2 = new Set(words2);
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);

    return intersection.size / union.size;
  }

  // Check if idea is too similar to existing ones
  private isDuplicateIdea(newIdea: AppIdea, existingIdeas: AppIdea[], threshold = 0.7): boolean {
    for (const existing of existingIdeas) {
      const similarity = this.calculateSimilarity(newIdea, existing);
      if (similarity >= threshold) {
        return true;
      }
    }
    return false;
  }

    public getAllIdeas(): AppIdea[] {
        if (typeof window === 'undefined') return [];
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (!stored) return [];
            
            const data = JSON.parse(stored);
            return data.ideas || [];
        } catch (error) {
            console.error('Failed to get all ideas from storage:', error);
            return [];
        }
    }

    // Alternative: if you prefer to get just the essential info for the AI context
    public getExistingIdeasForContext(): Array<{name: string, problem?: string, solution?: string, category?: string}> {
        return this.getAllIdeas().map(idea => ({
            name: idea.name,
            problem: idea.problem,
            solution: idea.solution,
            category: idea.category
        }));
    }

  // Save all ideas to localStorage
  public saveAllIdeas(ideas: AppIdea[]): void {
    try {
      // Keep only the most recent ideas if we exceed the limit
      const limitedIdeas = ideas.slice(-this.MAX_IDEAS);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({ ideas: limitedIdeas }));    
    } catch (error) {
      console.error('Error saving ideas to localStorage:', error);
      // If storage is full, try to clean up old non-favorite ideas
      this.cleanup();
    }
  }

  // Add new ideas (filters out duplicates)
  addIdeas(newIdeas: Omit<AppIdea, 'id' | 'createdAt' | 'status'>[]): AppIdea[] {
    const allIdeas = this.getAllIdeas();
    const addedIdeas: AppIdea[] = [];

    for (const ideaData of newIdeas) {
      const id = this.generateIdeaId(ideaData.name, ideaData.problem);
      
      // Check if idea already exists by ID
      if (allIdeas.some(existing => existing.id === id)) {
        console.log('Skipping duplicate idea by ID:', ideaData.name);
        continue;
      }

      const newIdea: AppIdea = {
        ...ideaData,
        id,
        createdAt: new Date().toISOString(),
        status: 'discovered'
      };

      // Check similarity to existing ideas
      if (this.isDuplicateIdea(newIdea, allIdeas)) {
        console.log('Skipping similar idea:', ideaData.name);
        continue;
      }

      allIdeas.push(newIdea);
      addedIdeas.push(newIdea);
    }

    if (addedIdeas.length > 0) {
      this.saveAllIdeas(allIdeas);
    }

    return addedIdeas;
  }

  // Get ideas that haven't been seen yet
  getUnseenIdeas(count: number = 5): AppIdea[] {
    const allIdeas = this.getAllIdeas();
    const unseenIdeas = allIdeas.filter(idea => idea.status === 'discovered');
    
    // Sort by creation date (newest first)
    unseenIdeas.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return unseenIdeas.slice(0, count);
  }

  // Mark ideas as seen
  markAsSeen(ideaIds: string[]): void {
    const allIdeas = this.getAllIdeas();
    let hasChanges = false;

    for (const idea of allIdeas) {
      if (ideaIds.includes(idea.id) && idea.status === 'discovered') {
        idea.status = 'seen';
        hasChanges = true;
      }
    }

    if (hasChanges) {
      this.saveAllIdeas(allIdeas);
    }
  }

  // Toggle favorite status
  toggleFavorite(ideaId: string): AppIdea | null {
    const allIdeas = this.getAllIdeas();
    const idea = allIdeas.find(i => i.id === ideaId);
    
    if (!idea) return null;

    idea.status = idea.status === 'favorite' ? 'seen' : 'favorite';
    this.saveAllIdeas(allIdeas);
    
    return idea;
  }

  // Get favorite ideas
  getFavoriteIdeas(): AppIdea[] {
    const allIdeas = this.getAllIdeas();
    return allIdeas
      .filter(idea => idea.status === 'favorite')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Get all seen ideas (for history)
  getSeenIdeas(): AppIdea[] {
    const allIdeas = this.getAllIdeas();
    return allIdeas
      .filter(idea => idea.status === 'seen' || idea.status === 'favorite')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Get ideas by category
  getIdeasByCategory(category: string): AppIdea[] {
    const allIdeas = this.getAllIdeas();
    return allIdeas
      .filter(idea => idea.category === category)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Get statistics
  getStats(): IdeaStats {
    const allIdeas = this.getAllIdeas();
    const categories: Record<string, number> = {};

    for (const idea of allIdeas) {
      const category = idea.category || 'general';
      categories[category] = (categories[category] || 0) + 1;
    }

    return {
      totalIdeas: allIdeas.length,
      seenIdeas: allIdeas.filter(i => i.status === 'seen').length,
      favoriteIdeas: allIdeas.filter(i => i.status === 'favorite').length,
      categories
    };
  }

  // Get names of existing ideas for API prompt
  getExistingIdeaNames(): string[] {
    const allIdeas = this.getAllIdeas();
    return allIdeas.map(idea => idea.name.toLowerCase().trim());
  }

  // Clean up old non-favorite ideas to free space
  cleanup(): void {
    const allIdeas = this.getAllIdeas();
    const favorites = allIdeas.filter(idea => idea.status === 'favorite');
    const recent = allIdeas
      .filter(idea => idea.status !== 'favorite')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, Math.floor(this.MAX_IDEAS * 0.7)); // Keep 70% of non-favorites

    this.saveAllIdeas([...favorites, ...recent]);
  }

  // Clear all data (for testing/reset)
  clearAll(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  // Export data for backup
  exportData(): string {
    const allIdeas = this.getAllIdeas();
    return JSON.stringify(allIdeas, null, 2);
  }

  // Import data from backup
  importData(jsonData: string): boolean {
    try {
      const ideas = JSON.parse(jsonData) as AppIdea[];
      if (!Array.isArray(ideas)) {
        throw new Error('Invalid data format');
      }

      // Validate idea structure
      for (const idea of ideas) {
        if (!idea.id || !idea.name || !idea.problem || !idea.solution) {
          throw new Error('Invalid idea structure');
        }
      }

      this.saveAllIdeas(ideas);
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }
}

export const ideaStorage = IdeaStorageManager.getInstance();