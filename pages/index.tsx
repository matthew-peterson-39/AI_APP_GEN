// pages/index.tsx - Optimized carousel with click navigation and no-scroll cards
import Head from 'next/head';
import { useState, useEffect, useMemo } from 'react';
import { useAppIdeas } from '../hooks/useAppIdeasWithStorage';
// import AppIdeaCard from '../components/AppIdeaCardEnhanced';
import AppIdeaCard  from '../components/AppIdeaCardTabbed';
// import AppIdeaCard from '../components/AppIdeaCardEnhanced';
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

  // Pagination state for grid mode
  const [currentPage, setCurrentPage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [hasRequestedNewIdeas, setHasRequestedNewIdeas] = useState(false);

  const cardsPerPage = 3;
  
  // Memoized pagination calculations for performance
  const paginationData = useMemo(() => {
    const totalPages = Math.ceil(currentIdeas.length / cardsPerPage);
    const startIndex = currentPage * cardsPerPage;
    const currentPageCards = currentIdeas.slice(startIndex, startIndex + cardsPerPage);
    
    return {
      totalPages,
      currentPageCards,
      hasNext: currentPage < totalPages - 1,
      hasPrev: currentPage > 0
    };
  }, [currentIdeas, currentPage, cardsPerPage]);

  // Reset pagination when ideas change or view mode changes
  useEffect(() => {
    setCurrentPage(0);
    setIsTransitioning(false);
  }, [currentIdeas.length, viewMode, viewFilter]);

  // Keyboard navigation only
  useEffect(() => {
    if (viewMode !== 'grid' || paginationData.totalPages <= 1) return;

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

  useEffect(() => {
    if (viewFilter !== 'unseen') {
      setHasRequestedNewIdeas(false);
    }
  }, [viewFilter]);

  // Optimized page navigation
  const navigateToPage = (newPage: number) => {
    if (newPage === currentPage || isTransitioning || newPage < 0 || newPage >= paginationData.totalPages) {
      return;
    }

    setIsTransitioning(true);
    
    // Quick transition without complex animations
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
      setHasRequestedNewIdeas(false); // Reset to allow retry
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
              {currentIdeas.length === 0 && !loading ? (
                <div className="empty-state-hero">
                  <div className="empty-icon">
                    {viewFilter === 'unseen' && '🎯'}
                    {viewFilter === 'favorites' && '⭐'}
                    {viewFilter === 'history' && '📚'}
                    {viewFilter === 'all' && '💡'}
                  </div>
                  <h3>
                    {viewFilter === 'unseen' && 'No New Ideas'}
                    {viewFilter === 'favorites' && 'No Favorites Yet'}
                    {viewFilter === 'history' && 'No History Yet'}
                    {viewFilter === 'all' && 'No Ideas Yet'}
                  </h3>
                  <p>
                    {viewFilter === 'unseen' && "Let's generate some fresh AI-powered app ideas!"}
                    {viewFilter === 'favorites' && "Heart your favorite ideas to see them here."}
                    {viewFilter === 'history' && "Ideas you've viewed will appear here."}
                    {viewFilter === 'all' && "Generate some ideas to get started!"}
                  </p>
                  {(viewFilter === 'unseen' || viewFilter === 'all') && (
                    <button 
                      className="reset-button primary" 
                      onClick={handleGenerateNew}
                      disabled={loading}
                    >
                      Generate Ideas
                    </button>
                  )}
                </div>
              ) : (
                <div className="cards-section">
                  {/* Carousel Navigation */}
                  {showPagination && (
                    <div className="carousel-nav">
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
                      
                      <div className="carousel-info">
                        <span className="page-counter">{currentPage + 1} / {paginationData.totalPages}</span>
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
                    {viewMode === 'stack' ? (
                      // Stack mode - show all cards as before
                      currentIdeas.map((idea, index) => (
                        <div 
                          key={idea.id} 
                          className={`card-wrapper ${index === activeCardIndex ? 'active' : 'inactive'}`}
                        >
                          <AppIdeaCard 
                            idea={idea} 
                            index={index}
                            onDiscard={discardIdea}
                            onToggleFavorite={toggleFavorite}
                            isDiscarding={discardingIndex === index}
                            isActive={index === activeCardIndex}
                            viewMode={viewMode}
                            showNavigation={index === activeCardIndex && currentIdeas.length > 1}
                            onNavigate={navigateCard}
                          />
                        </div>
                      ))
                    ) : (
                      // Grid mode - show current page cards only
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

                  {/* Pagination Dots */}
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

      <style jsx>{`
        /* Cards Section Layout */
        .cards-section {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          width: 100%;
          max-width: 1200px;
          align-items: center;
        }

        /* Carousel Navigation */
        .carousel-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 2rem;
          margin-bottom: 0.5rem;
        }

        .nav-arrow {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 3rem;
          height: 3rem;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          color: #475569;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .nav-arrow:hover:not(.disabled) {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.05);
          color: #2563eb;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
        }

        .nav-arrow:active:not(.disabled) {
          transform: scale(0.95);
        }

        .nav-arrow.disabled {
          opacity: 0.3;
          cursor: not-allowed;
          transform: none;
        }

        .carousel-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          min-width: 4rem;
        }

        .page-counter {
          font-weight: 600;
          color: #475569;
          font-size: 0.9rem;
          text-align: center;
        }

        /* Enhanced grid mode styling */
        .cards-container.grid-mode {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          width: 100%;
          min-height: 420px;
          transition: opacity 0.2s ease;
        }

        .cards-container.grid-mode.transitioning {
          opacity: 0.7;
          pointer-events: none;
        }

        .card-wrapper.grid-card {
          transition: all 0.2s ease;
          animation: fadeInUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Pagination Dots */
        .pagination-dots {
          display: flex;
          gap: 0.5rem;
          align-items: center;
          margin-top: 0.5rem;
        }

        .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          border: none;
          background: rgba(148, 163, 184, 0.3);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .dot:hover:not(:disabled) {
          background: rgba(148, 163, 184, 0.5);
          transform: scale(1.2);
        }

        .dot.active {
          background: linear-gradient(135deg, #2563eb, #3b82f6);
          transform: scale(1.3);
          box-shadow: 0 2px 6px rgba(37, 99, 235, 0.3);
        }

        .dot:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Mobile responsive adjustments */
        @media (max-width: 768px) {
          .cards-container.grid-mode {
            grid-template-columns: 1fr;
            max-width: 350px;
            gap: 1rem;
            min-height: 380px;
          }

          .carousel-nav {
            gap: 1rem;
          }

          .nav-arrow {
            width: 2.5rem;
            height: 2.5rem;
          }

          .pagination-dots {
            gap: 0.75rem;
          }

          .dot {
            width: 12px;
            height: 12px;
          }
        }

        @media (max-width: 480px) {
          .nav-arrow {
            width: 2rem;
            height: 2rem;
          }

          .page-counter {
            font-size: 0.8rem;
          }
        }

        /* Enhanced Card Styling - Fixed height to prevent scrolling */
        :global(.app-card) {
          height: 400px !important;
          max-height: 400px !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
        }

        :global(.card-content) {
          flex: 1 !important;
          overflow: hidden !important;
        }

        :global(.section-text) {
          display: -webkit-box !important;
          -webkit-line-clamp: 4 !important;
          -webkit-box-orient: vertical !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          line-height: 1.5 !important;
          max-height: 6rem !important;
        }

        :global(.section-content.expanded .section-text) {
          -webkit-line-clamp: 6 !important;
          max-height: 9rem !important;
        }

        /* Existing styles from your original CSS */
        .filter-bar {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          overflow-x: auto;
        }

        .filter-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: transparent;
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 12px;
          color: #64748b;
          font-weight: 500;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.3s ease;
          white-space: nowrap;
        }

        .filter-button:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(148, 163, 184, 0.3);
          color: #475569;
        }

        .filter-button.active {
          background: linear-gradient(135deg, #2563eb, #3b82f6);
          border-color: #2563eb;
          color: white;
          box-shadow: 0 3px 8px rgba(37, 99, 235, 0.3);
        }

        .filter-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .filter-count {
          background: rgba(255, 255, 255, 0.2);
          color: inherit;
          padding: 0.25rem 0.5rem;
          border-radius: 8px;
          font-size: 0.75rem;
          font-weight: 600;
          min-width: 1.5rem;
          text-align: center;
        }

        .filter-button.active .filter-count {
          background: rgba(255, 255, 255, 0.3);
        }

        .button-group {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        .error-banner {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 12px;
          padding: 1rem;
          margin-bottom: 1rem;
          backdrop-filter: blur(8px);
        }

        .error-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #dc2626;
        }

        .error-icon {
          font-size: 1.25rem;
        }

        .error-text {
          flex: 1;
          font-weight: 500;
        }

        .error-retry {
          background: #dc2626;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-size: 0.875rem;
          cursor: pointer;
          transition: background 0.2s;
        }

        .error-retry:hover:not(:disabled) {
          background: #b91c1c;
        }

        .error-retry:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          text-align: center;
        }

        .loading-spinner {
          width: 3rem;
          height: 3rem;
          border: 3px solid rgba(37, 99, 235, 0.2);
          border-top: 3px solid #2563eb;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loading-state p {
          color: #64748b;
          font-size: 1.1rem;
        }

        .footer-stats {
          margin-top: auto;
          padding: 1rem 0;
          border-top: 1px solid rgba(148, 163, 184, 0.1);
        }

        .stats-content {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 2rem;
          flex-wrap: wrap;
          color: #64748b;
          font-size: 0.875rem;
        }

        @media (max-width: 768px) {
          .filter-bar {
            padding: 0.75rem;
            gap: 0.25rem;
          }

          .filter-button {
            padding: 0.5rem 0.75rem;
            font-size: 0.8rem;
          }

          .stats-content {
            gap: 1rem;
            font-size: 0.8rem;
          }

          .button-group {
            flex-direction: column;
            gap: 0.25rem;
          }
          
          .error-content {
            flex-direction: column;
            text-align: center;
            gap: 0.5rem;
          }
        }
      `}</style>
    </>
  );
}