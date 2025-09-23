// pages/index.tsx - With storage filters and favorites
import Head from 'next/head';
import { useAppIdeas } from '../hooks/useAppIdeasWithStorage';
import AppIdeaCard from '../components/AppIdeaCardEnhanced';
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

  const handleGenerateNew = async () => {
    try {
      await generateNewIdeas();
    } catch (err) {
      console.error('Failed to generate new ideas:', err);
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
                <div className={`cards-container ${viewMode}-mode`}>
                  {currentIdeas.map((idea, index) => (
                    <div 
                      key={idea.id} 
                      className={`card-wrapper ${viewMode === 'stack' ? (index === activeCardIndex ? 'active' : 'inactive') : ''}`}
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
                  ))}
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