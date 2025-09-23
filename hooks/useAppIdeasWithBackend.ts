// hooks/useAppIdeasWithBackend.ts
import { useState, useEffect, useCallback } from 'react';
import { apiService, AppIdea } from '../services/apiService';

export type ViewMode = 'grid' | 'stack';

export interface UseAppIdeasResult {
  currentIdeas: AppIdea[];
  discardIdea: (index: number) => void;
  resetIdeas: () => void;
  refreshIdeas: () => void;
  discardingIndex: number | null;
  hasMoreIdeas: boolean;
  viewMode: ViewMode;
  changeViewMode: (mode: ViewMode) => void;
  activeCardIndex: number;
  navigateCard: (direction: 'next' | 'prev') => void;
  loading: boolean;
  error: string | null;
  generateNewIdeas: (params?: { category?: string; difficulty?: string }) => Promise<void>;
}

export const useAppIdeas = (): UseAppIdeasResult => {
  const [currentIdeas, setCurrentIdeas] = useState<AppIdea[]>([]);
  const [discardingIndex, setDiscardingIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('stack');
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [usedIdeaIds, setUsedIdeaIds] = useState<Set<number>>(new Set());

  // Initialize ideas on mount
  useEffect(() => {
    initializeIdeas();
  }, []);

  // Adjust active card index when view mode changes
  useEffect(() => {
    setActiveCardIndex(0);
  }, [viewMode]);

  const initializeIdeas = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.generateIdeas({ count: 5 });
      setCurrentIdeas(response.ideas);
      
      // Track IDs as used
      const newUsedIds = new Set<number>();
      response.ideas.forEach(idea => {
        if (idea.id) newUsedIds.add(idea.id);
      });
      setUsedIdeaIds(newUsedIds);
      
      // Track initial views
      response.ideas.forEach(idea => {
        if (idea.id) {
          apiService.trackIdeaAction(idea.id, 'viewed');
        }
      });
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ideas');
      console.error('Failed to initialize ideas:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateNewIdeas = async (params?: { category?: string; difficulty?: string }) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.generateIdeas({
        ...params,
        count: getIdeaCount(),
        refresh: true
      });
      
      setCurrentIdeas(response.ideas);
      
      // Track new IDs as used
      const newUsedIds = new Set(usedIdeaIds);
      response.ideas.forEach(idea => {
        if (idea.id) newUsedIds.add(idea.id);
      });
      setUsedIdeaIds(newUsedIds);
      
      // Track views
      response.ideas.forEach(idea => {
        if (idea.id) {
          apiService.trackIdeaAction(idea.id, 'viewed');
        }
      });
      
      setActiveCardIndex(0);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate new ideas');
      console.error('Failed to generate new ideas:', err);
    } finally {
      setLoading(false);
    }
  };

  const getIdeaCount = () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    return viewMode === 'stack' ? (isMobile ? 1 : 3) : (isMobile ? 1 : 3);
  };

  const discardIdea = async (indexToDiscard: number) => {
    const ideaToDiscard = currentIdeas[indexToDiscard];
    
    // Track discard action
    if (ideaToDiscard.id) {
      await apiService.trackIdeaAction(ideaToDiscard.id, 'discarded');
    }
    
    setDiscardingIndex(indexToDiscard);

    setTimeout(async () => {
      try {
        // Try to get a replacement idea
        const excludeIds = Array.from(usedIdeaIds);
        const replacementIdeas = await apiService.getRandomIdeas({
          count: 1,
          excludeIds
        });

        if (replacementIdeas.length > 0) {
          const newIdea = replacementIdeas[0];
          
          setCurrentIdeas(prev => {
            const newIdeas = [...prev];
            newIdeas[indexToDiscard] = newIdea;
            return newIdeas;
          });
          
          // Track the new idea as used and viewed
          if (newIdea.id) {
            setUsedIdeaIds(prev => new Set([...prev, newIdea.id!]));
            await apiService.trackIdeaAction(newIdea.id, 'viewed');
          }
        } else {
          // No replacement available, just remove the idea
          setCurrentIdeas(prev => {
            const newIdeas = prev.filter((_, i) => i !== indexToDiscard);
            // Adjust active card index if needed
            if (indexToDiscard === activeCardIndex && newIdeas.length > 0) {
              setActiveCardIndex(Math.min(activeCardIndex, newIdeas.length - 1));
            }
            return newIdeas;
          });
        }
      } catch (err) {
        console.error('Failed to get replacement idea:', err);
        // Fallback: just remove the discarded idea
        setCurrentIdeas(prev => prev.filter((_, i) => i !== indexToDiscard));
      }
      
      setDiscardingIndex(null);
    }, 300);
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
    setUsedIdeaIds(new Set());
    setActiveCardIndex(0);
    initializeIdeas();
  };

  const refreshIdeas = () => {
    generateNewIdeas();
  };

  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    setActiveCardIndex(0);
  };

  // Check if we have more ideas available
  const hasMoreIdeas = currentIdeas.length > 0;

  return {
    currentIdeas,
    discardIdea,
    resetIdeas,
    refreshIdeas,
    discardingIndex,
    hasMoreIdeas,
    viewMode,
    changeViewMode,
    activeCardIndex,
    navigateCard,
    loading,
    error,
    generateNewIdeas
  };
};