// pages/index.tsx - Clean version using external CSS
import Head from 'next/head';
import { useState, useEffect, useMemo } from 'react';
import { useAppIdeas } from '../hooks/useAppIdeasWithStorage';
import AppIdeaCard from '../components/AppIdeaCardTabbed';
import ViewToggle from '../components/ViewToggle';

export default function Home() {
  const { 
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
  } = useAppIdeas();

  // Pagination state for grid mode only
  const [currentPage, setCurrentPage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // State to track if user has manually requested ideas for 'unseen' filter
  const [hasRequestedNewIdeas, setHasRequestedNewIdeas] = useState(false);

  const cardsPerPage = 3; // Only used for grid mode
  
  // Memoized pagination calculations for grid mode only
  const paginationData = useMemo(() => {
    if (viewMode === 'list') {
      return { totalPages: 1, currentPageCards: currentIdeas, hasNext: false, hasPrev: false };
    }
    
    const totalPages = Math.ceil(currentIdeas.length / cardsPerPage);
    const startIndex = currentPage * cardsPerPage;
    const currentPageCards = currentIdeas.slice(startIndex, startIndex + cardsPerPage);
    
    return {
      totalPages,
      currentPageCards,
      hasNext: currentPage < totalPages - 1,
      hasPrev: currentPage > 0
    };
  }, [currentIdeas, currentPage, cardsPerPage, viewMode]);

  // Reset pagination when ideas change or view mode changes
  useEffect(() => {
    setCurrentPage(0);
    setIsTransitioning(false);
  }, [currentIdeas.length, viewMode, viewFilter]);

  // Reset the request state when changing filters away from 'unseen'
  useEffect(() => {
    if (viewFilter !== 'unseen') {
      setHasRequestedNewIdeas(false);
    }
  }, [viewFilter]);

  // Keyboard navigation for grid mode only
  useEffect(() => {
    if (viewMode === 'list' || paginationData.totalPages <= 1) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTransitioning) return;

      if (e.key === 'ArrowRight' && paginationData.hasNext) {
        e.preventDefault();
        navigateToPage(currentPage + 1);
      } else if (e.key === 'ArrowLeft' && paginationData.hasPrev) {
        e.preventDefault();
        navigateToPage(currentPage - 1);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, currentPage, paginationData, isTransitioning]);

  // Optimized page navigation for grid mode
  const navigateToPage = (newPage: number) => {
    if (newPage === currentPage || isTransitioning || newPage < 0 || newPage >= paginationData.totalPages) {
      return;
    }

    setIsTransitioning(true);
    
    setTimeout(() => {
      setCurrentPage(newPage);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 50);
    }, 200);
  };

  const handleGenerateNew = async () => {
    try {
      setHasRequestedNewIdeas(true);
      await generateNewIdeas();
    } catch (err) {
      console.error('Failed to generate new ideas:', err);
      setHasRequestedNewIdeas(false);
    }
  };

  const getFilterLabel = (filter: string) => {
    switch (filter) {
      case 'unseen': return 'New Ideas';
      case 'favorites': return 'Favorites';
      case 'history': return 'History';
      case 'all': return 'All Ideas';
      default: return filter;
    }
  };

  const getFilterDescription = () => {
    switch (viewFilter) {
      case 'unseen': return `${stats.totalIdeas - stats.seenIdeas - stats.favoriteIdeas} new ideas`;
      case 'favorites': return `${stats.favoriteIdeas} favorite ideas`;
      case 'history': return `${stats.seenIdeas + stats.favoriteIdeas} viewed ideas`;
      case 'all': return `${stats.totalIdeas} total ideas`;
      default: return '';
    }
  };

  // Check if we should show empty state
  const shouldShowEmptyState = () => {
    if (loading) return false;
    
    if (viewFilter === 'unseen') {
      return !hasRequestedNewIdeas || (hasRequestedNewIdeas && currentIdeas.length === 0);
    }
    
    return currentIdeas.length === 0;
  };

  // Get empty state content based on current filter and state
  const getEmptyStateContent = () => {
    if (viewFilter === 'unseen' && !hasRequestedNewIdeas) {
      return {
        icon: '🚀',
        title: 'Ready to Discover New Ideas?',
        description: 'Click below to generate fresh AI-powered app ideas tailored for you.',
        showButton: true,
        buttonText: 'Generate New Ideas'
      };
    }
    
    if (viewFilter === 'unseen' && hasRequestedNewIdeas && currentIdeas.length === 0) {
      return {
        icon: '🎯',
        title: 'All Caught Up!',
        description: 'No new ideas right now. Check back later or generate more!',
        showButton: true,
        buttonText: 'Generate More Ideas'
      };
    }
    
    const states = {
      favorites: {
        icon: '⭐',
        title: 'No Favorites Yet',
        description: 'Heart your favorite ideas to see them here.',
        showButton: false
      },
      history: {
        icon: '📚',
        title: 'No History Yet',
        description: 'Ideas you\'ve viewed will appear here.',
        showButton: false
      },
      all: {
        icon: '💡',
        title: 'No Ideas Yet',
        description: 'Generate some ideas to get started!',
        showButton: true,
        buttonText: 'Generate Ideas'
      }
    };
    
    return states[viewFilter] || states.all;
  };

  const showPagination = viewMode === 'grid' && paginationData.totalPages > 1;

  return (
    <>
      <Head>
        <title>AI App Ideas Generator</title>
        <meta name="description" content="Discover and organize AI-generated web application ideas" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="page-background">
        <div className="floating-orbs">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>
        
        <main className="main">
          <div className="container">
            {/* Header */}
            <header className="header-horizontal">
              <div className="header-left">
                <div className="title-wrapper">
                  <h1 className="title">
                    <span className="title-gradient">AI App Ideas</span>
                  </h1>
                  <div className="title-underline"></div>
                </div>
                <p className="subtitle">
                  {getFilterDescription()}
                </p>
              </div>
              
              <div className="header-center">
                <ViewToggle 
                  currentView={viewMode} 
                  onViewChange={changeViewMode} 
                />
              </div>
              
              <div className="header-right">
                <div className="button-group">
                  <button 
                    className="reset-button" 
                    onClick={refreshIdeas}
                    disabled={loading}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2V6M12 18V22M4.93 4.93L7.76 7.76M16.24 16.24L19.07 19.07M2 12H6M18 12H22M4.93 19.07L7.76 16.24M16.24 7.76L19.07 4.93" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="reset-text">
                      {loading ? 'Loading...' : viewFilter === 'unseen' ? 'Generate' : 'Refresh'}
                    </span>
                  </button>
                </div>
              </div>
            </header>

            {/* Filter Bar */}
            <div className="filter-bar">
              {(['unseen', 'favorites', 'history', 'all'] as const).map(filter => (
                <button
                  key={filter}
                  className={`filter-button ${viewFilter === filter ? 'active' : ''}`}
                  onClick={() => changeViewFilter(filter)}
                  disabled={loading}
                >
                  {getFilterLabel(filter)}
                  <span className="filter-count">
                    {filter === 'unseen' && stats.totalIdeas - stats.seenIdeas - stats.favoriteIdeas}
                    {filter === 'favorites' && stats.favoriteIdeas}
                    {filter === 'history' && stats.seenIdeas + stats.favoriteIdeas}
                    {filter === 'all' && stats.totalIdeas}
                  </span>
                </button>
              ))}
            </div>

            {/* Error Display */}
            {error && (
              <div className="error-banner">
                <div className="error-content">
                  <span className="error-icon">⚠️</span>
                  <span className="error-text">{error}</span>
                  <button 
                    className="error-retry"
                    onClick={handleGenerateNew}
                    disabled={loading}
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && currentIdeas.length === 0 && (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p>
                  {viewFilter === 'unseen' 
                    ? 'Generating fresh app ideas...' 
                    : `Loading ${getFilterLabel(viewFilter).toLowerCase()}...`}
                </p>
              </div>
            )}

            {/* Main Content */}
            <div className={`hero-section ${viewMode}`}>
              {shouldShowEmptyState() ? (
                <div className="empty-state-hero">
                  <div className="empty-icon">
                    {getEmptyStateContent().icon}
                  </div>
                  <h3>{getEmptyStateContent().title}</h3>
                  <p>{getEmptyStateContent().description}</p>
                  {getEmptyStateContent().showButton && (
                    <button 
                      className="generate-button primary" 
                      onClick={handleGenerateNew}
                      disabled={loading}
                    >
                      <span className="button-icon">✨</span>
                      <span>{loading ? 'Generating...' : getEmptyStateContent().buttonText}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="cards-section">
                  {/* Pagination Navigation - Only for Grid Mode */}
                  {showPagination && (
                    <div className="pagination-nav">
                      <button
                        className={`nav-arrow nav-prev ${!paginationData.hasPrev ? 'disabled' : ''}`}
                        onClick={() => navigateToPage(currentPage - 1)}
                        disabled={!paginationData.hasPrev || isTransitioning}
                        aria-label="Previous page"
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                      
                      <div className="pagination-info">
                        <span className="page-counter">{currentPage + 1} / {paginationData.totalPages}</span>
                        <span className="items-info">pages</span>
                      </div>

                      <button
                        className={`nav-arrow nav-next ${!paginationData.hasNext ? 'disabled' : ''}`}
                        onClick={() => navigateToPage(currentPage + 1)}
                        disabled={!paginationData.hasNext || isTransitioning}
                        aria-label="Next page"
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                  )}

                  {/* Cards Container */}
                  <div className={`cards-container ${viewMode}-mode ${isTransitioning ? 'transitioning' : ''}`}>
                    {viewMode === 'list' ? (
                      // List mode - scrollable list view
                      <div className="list-container">
                        {currentIdeas.map((idea, index) => (
                          <div 
                            key={idea.id}
                            className="list-item"
                          >
                            <div className="list-item-content">
                              <div className="list-item-header">
                                <h3 className="list-item-title">{idea.name}</h3>
                                <div className="list-item-actions">
                                  <button
                                    className={`favorite-button ${idea.status === 'favorite' ? 'favorited' : ''}`}
                                    onClick={() => toggleFavorite(idea.id)}
                                    aria-label={idea.status === 'favorite' ? 'Remove from favorites' : 'Add to favorites'}
                                  >
                                    <svg 
                                      width="16" 
                                      height="16" 
                                      viewBox="0 0 24 24" 
                                      fill={idea.status === 'favorite' ? 'currentColor' : 'none'} 
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path 
                                        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" 
                                        stroke="currentColor" 
                                        strokeWidth="2"
                                      />
                                    </svg>
                                  </button>
                                  <button
                                    className="discard-button-list"
                                    onClick={() => discardIdea(index)}
                                    disabled={discardingIndex === index}
                                    aria-label="Discard idea"
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  </button>
                                </div>
                              </div>
                              <div className="list-item-sections">
                                <div className="list-section">
                                  <div className="list-section-header">
                                    <div className="list-section-icon problem-icon">!</div>
                                    <span className="list-section-title">Problem</span>
                                  </div>
                                  <p className="list-section-text">{idea.problem}</p>
                                </div>
                                <div className="list-section">
                                  <div className="list-section-header">
                                    <div className="list-section-icon solution-icon">✓</div>
                                    <span className="list-section-title">Solution</span>
                                  </div>
                                  <p className="list-section-text">{idea.solution}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      // Grid mode - paginated cards
                      paginationData.currentPageCards.map((idea, index) => {
                        const globalIndex = currentPage * cardsPerPage + index;
                        return (
                          <div 
                            key={`${idea.id}-${currentPage}`}
                            className="card-wrapper grid-card"
                          >
                            <AppIdeaCard 
                              idea={idea} 
                              index={globalIndex}
                              onDiscard={discardIdea}
                              onToggleFavorite={toggleFavorite}
                              isDiscarding={discardingIndex === globalIndex}
                              isActive={false}
                              viewMode={viewMode}
                              showNavigation={false}
                              onNavigate={navigateCard}
                            />
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Pagination Dots - Only for Grid Mode */}
                  {showPagination && (
                    <div className="pagination-dots">
                      {Array.from({ length: paginationData.totalPages }, (_, i) => (
                        <button
                          key={i}
                          className={`dot ${i === currentPage ? 'active' : ''}`}
                          onClick={() => navigateToPage(i)}
                          disabled={isTransitioning}
                          aria-label={`Go to page ${i + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Stats Footer */}
            <footer className="footer-stats">
              <div className="stats-content">
                <span>💡 {stats.totalIdeas} ideas discovered</span>
                <span>⭐ {stats.favoriteIdeas} favorites</span>
                <span>👀 {stats.seenIdeas + stats.favoriteIdeas} viewed</span>
                <span>Powered by Local AI</span>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}