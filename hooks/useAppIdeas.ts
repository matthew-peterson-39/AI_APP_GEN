// hooks/useAppIdeas.ts
import { useState, useEffect } from 'react';
import { AppIdea } from '../types/AppIdea';
import { mockAppIdeas } from '../data/mockAppIdeas';

export type ViewMode = 'grid' | 'stack';

export const useAppIdeas = () => {
  const [allIdeas] = useState<AppIdea[]>(mockAppIdeas);
  const [currentIdeas, setCurrentIdeas] = useState<AppIdea[]>([]);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());
  const [discardingIndex, setDiscardingIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('stack');
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);

  // Initialize ideas based on screen size and view mode
  useEffect(() => {
    const updateIdeasForScreenSize = () => {
      const isMobile = window.innerWidth <= 768;
      let count: number;
      
      if (viewMode === 'stack') {
        count = isMobile ? 1 : 3;
      } else {
        count = isMobile ? 1 : 3;
      }
      
      initializeIdeas(count);
    };

    updateIdeasForScreenSize();
    window.addEventListener('resize', updateIdeasForScreenSize);
    
    return () => window.removeEventListener('resize', updateIdeasForScreenSize);
  }, [viewMode]);

  const initializeIdeas = (count: number) => {
    const initialIndices = Array.from({ length: count }, (_, i) => i);
    const initialIdeas = initialIndices.map(i => allIdeas[i]).filter(Boolean);
    
    setCurrentIdeas(initialIdeas);
    setUsedIndices(new Set(initialIndices));
    setActiveCardIndex(0);
  };

  const getNextAvailableIdea = (): AppIdea | null => {
    for (let i = 0; i < allIdeas.length; i++) {
      if (!usedIndices.has(i)) {
        return allIdeas[i];
      }
    }
    return null;
  };

  const discardIdea = (indexToDiscard: number) => {
    setDiscardingIndex(indexToDiscard);

    setTimeout(() => {
      const nextIdea = getNextAvailableIdea();
      
      if (nextIdea) {
        const nextIndex = allIdeas.findIndex(idea => idea === nextIdea);
        
        setCurrentIdeas(prev => {
          const newIdeas = [...prev];
          newIdeas[indexToDiscard] = nextIdea;
          return newIdeas;
        });
        
        setUsedIndices(prev => new Set([...prev, nextIndex]));
      } else {
        // No more ideas available
        setCurrentIdeas(prev => {
          const newIdeas = prev.filter((_, i) => i !== indexToDiscard);
          // Adjust active card index if needed
          if (indexToDiscard === activeCardIndex && newIdeas.length > 0) {
            setActiveCardIndex(Math.min(activeCardIndex, newIdeas.length - 1));
          }
          return newIdeas;
        });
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
    setUsedIndices(new Set());
    const isMobile = window.innerWidth <= 768;
    const count = isMobile ? 1 : 3;
    initializeIdeas(count);
  };

  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    setActiveCardIndex(0);
  };

  return {
    currentIdeas,
    discardIdea,
    resetIdeas,
    discardingIndex,
    hasMoreIdeas: usedIndices.size < allIdeas.length,
    viewMode,
    changeViewMode,
    activeCardIndex,
    navigateCard
  };
};