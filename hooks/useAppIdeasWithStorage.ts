// hooks/useAppIdeasWithStorage.ts - Integrated with local storage
import { useState, useEffect, useCallback } from 'react';
import { ideaStorage, AppIdea } from '../lib/ideaStorage';

export type ViewMode = 'grid' | 'stack';
export type ViewFilter = 'unseen' | 'favorites' | 'history' | 'all';

export interface UseAppIdeasResult {
  currentIdeas: AppIdea[];
  discardIdea: (index: number) => void;
  toggleFavorite: (ideaId: string) => void;
  resetIdeas: () => void;
  refreshIdeas: () => void;
  discardingIndex: number | null;
  hasMoreIdeas: boolean;
  viewMode: ViewMode;
  viewFilter: ViewFilter;
  changeViewMode: (mode: ViewMode) => void;
  changeViewFilter: (filter: ViewFilter) => void;
  activeCardIndex: number;
  navigateCard: (direction: 'next' | 'prev') => void;
  loading: boolean;
  error: string | null;
  stats: {
    totalIdeas: number;
    seenIdeas: number;
    favoriteIdeas: number;
    categories: Record<string, number>;
  };
  generateNewIdeas: (params?: { category?: string; difficulty?: string }) => Promise<void>;
}

export const useAppIdeas = (): UseAppIdeasResult => {
  const [currentIdeas, setCurrentIdeas] = useState<AppIdea[]>([]);
  const [discardingIndex, setDiscardingIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('stack');
  const [viewFilter, setViewFilter] = useState<ViewFilter>('unseen');
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [stats, setStats] = useState({
    totalIdeas: 0,
    seenIdeas: 0,
    favoriteIdeas: 0,
    categories: {} as Record<string, number>
  });

  // Handle hydration
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Load ideas based on current filter
  const loadIdeasForCurrentFilter = useCallback(() => {
    if (!isClient) return;

    let ideas: AppIdea[] = [];
    
    switch (viewFilter) {
      case 'unseen':
        ideas = ideaStorage.getUnseenIdeas(getIdeaCount());
        break;
      case 'favorites':
        ideas = ideaStorage.getFavoriteIdeas();
        break;
      case 'history':
        ideas = ideaStorage.getSeenIdeas();
        break;
      case 'all':
        ideas = [...ideaStorage.getUnseenIdeas(50), ...ideaStorage.getSeenIdeas()];
        break;
    }

    setCurrentIdeas(ideas);
    setActiveCardIndex(0);
    
    // Mark unseen ideas as seen when they're displayed
    if (viewFilter === 'unseen' && ideas.length > 0) {
      const unseenIds = ideas.filter(idea => idea.status === 'discovered').map(idea => idea.id);
      if (unseenIds.length > 0) {
        ideaStorage.markAsSeen(unseenIds);
      }
    }

    // Update stats
    setStats(ideaStorage.getStats());
  }, [isClient, viewFilter]);

  // Initialize ideas on mount and when filter changes
  useEffect(() => {
    if (isClient) {
      loadIdeasForCurrentFilter();
    }
  }, [isClient, viewFilter, loadIdeasForCurrentFilter]);

  // Generate new ideas if we don't have enough unseen ones
  useEffect(() => {
    if (isClient && viewFilter === 'unseen' && currentIdeas.length < 3) {
      generateNewIdeas();
    }
  }, [isClient, currentIdeas.length, viewFilter]);

  // Adjust active card index when view mode changes
  useEffect(() => {
    setActiveCardIndex(0);
  }, [viewMode]);

  const getIdeaCount = () => {
    if (!isClient) return 5;
    const isMobile = window.innerWidth <= 768;
    return viewMode === 'stack' ? (isMobile ? 3 : 5) : (isMobile ? 2 : 6);
  };

    const generateNewIdeas = async (params?: { category?: string; difficulty?: string }) => {
        console.log('Generating new ideas with params:', params);
        setLoading(true);
        setError(null);
        
        try {
        // Get full existing ideas for comprehensive context
        const existingIdeas = ideaStorage.getAllIdeas(); // You'll need to add this method to ideaStorage
        console.log('Sending', existingIdeas.length, 'existing ideas for context');

        const response = await fetch('/api/ideas/generate', {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify({
            count: Math.max(5, getIdeaCount()),
            category: params?.category,
            difficulty: params?.difficulty,
            refresh: true,
            existingIdeas: existingIdeas.map(idea => ({
                name: idea.name,
                problem: idea.problem,
                solution: idea.solution,
                category: idea.category
            }))
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP ${response.status}: Failed to generate ideas`);
        }

        const data = await response.json();
        console.log('Generated ideas from API:', data.ideas?.length || 0);
        
        // Handle the case where API returns a message instead of ideas
        if (data.message && (!data.ideas || data.ideas.length === 0)) {
            setError(data.message);
            return;
        }
        
        // Validate the response structure
        if (!data.ideas || !Array.isArray(data.ideas)) {
            throw new Error('Invalid response format: missing ideas array');
        }
        
        if (data.ideas.length === 0) {
            setError('No new ideas could be generated. Please try again.');
            return;
        }
        
        console.log('Adding', data.ideas.length, 'new ideas to storage');
        
        // Add new ideas to storage - since AI avoided duplicates, we expect all to be unique
        const addedIdeas = ideaStorage.addIdeas(data.ideas);
        console.log('Successfully added', addedIdeas.length, 'unique ideas');

        // Refresh current view
        loadIdeasForCurrentFilter();
        
        if (addedIdeas.length === 0) {
            setError('All generated ideas were detected as duplicates. Please try again.');
        }
        
        } catch (err) {
        console.error('Failed to generate new ideas:', err);
        setError(err instanceof Error ? err.message : 'Failed to generate new ideas');
        } finally {
        setLoading(false);
        }
    };

  const discardIdea = async (indexToDiscard: number) => {
    const ideaToDiscard = currentIdeas[indexToDiscard];
    console.log('Discarding idea:', ideaToDiscard.name);
    
    setDiscardingIndex(indexToDiscard);

    setTimeout(() => {
      // Remove from current view
      setCurrentIdeas(prev => {
        const newIdeas = prev.filter((_, i) => i !== indexToDiscard);
        // Adjust active card index if needed
        if (indexToDiscard === activeCardIndex && newIdeas.length > 0) {
          setActiveCardIndex(Math.min(activeCardIndex, newIdeas.length - 1));
        }
        return newIdeas;
      });
      
      setDiscardingIndex(null);
      
      // If we're showing unseen ideas and running low, generate more
      if (viewFilter === 'unseen' && currentIdeas.length <= 2) {
        generateNewIdeas();
      }
    }, 300);
  };

  const toggleFavorite = (ideaId: string) => {
    const updatedIdea = ideaStorage.toggleFavorite(ideaId);
    if (updatedIdea) {
      console.log('Toggled favorite status for:', updatedIdea.name, 'to', updatedIdea.status);
      
      // Update current ideas to reflect the change
      setCurrentIdeas(prev => 
        prev.map(idea => 
          idea.id === ideaId 
            ? { ...idea, status: updatedIdea.status }
            : idea
        )
      );
      
      // Update stats
      setStats(ideaStorage.getStats());
    }
  };

  const navigateCard = (direction: 'next' | 'prev') => {
    if (viewMode !== 'stack') return;
    
    if (direction === 'next') {
      setActiveCardIndex(prev => (prev + 1) % currentIdeas.length);
    } else {
      setActiveCardIndex(prev => (prev - 1 + currentIdeas.length) % currentIdeas.length);
    }
  };

  const resetIdeas = () => {
    setActiveCardIndex(0);
    loadIdeasForCurrentFilter();
  };

  const refreshIdeas = () => {
    if (viewFilter === 'unseen') {
      generateNewIdeas();
    } else {
      loadIdeasForCurrentFilter();
    }
  };

  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    setActiveCardIndex(0);
  };

  const changeViewFilter = (filter: ViewFilter) => {
    setViewFilter(filter);
    setError(null);
  };

  // Check if we have more ideas available
  const hasMoreIdeas = currentIdeas.length > 0 || viewFilter !== 'unseen';

  return {
    currentIdeas,
    discardIdea,
    toggleFavorite,
    resetIdeas,
    refreshIdeas,
    discardingIndex,
    hasMoreIdeas,
    viewMode,
    viewFilter,
    changeViewMode,
    changeViewFilter,
    activeCardIndex,
    navigateCard,
    loading,
    error,
    stats,
    generateNewIdeas
  };
};