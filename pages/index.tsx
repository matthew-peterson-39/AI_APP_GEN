// pages/index.tsx - Updated with backend integration
import Head from 'next/head';
import { useAppIdeas } from '../hooks/useAppIdeasWithBackend';
import AppIdeaCard from '../components/AppIdeaCard';
import ViewToggle from '../components/ViewToggle';

export default function Home() {
  const { 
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
  } = useAppIdeas();

  const handleGenerateNew = async () => {
    try {
      await generateNewIdeas();
    } catch (err) {
      console.error('Failed to generate new ideas:', err);
    }
  };

  return (
    <>
      <Head>
        <title>AI App Ideas Generator</title>
        <meta name="description" content="Visualize AI-generated web application ideas" />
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
                  Fresh ideas powered by AI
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
                      {loading ? 'Generating...' : 'Refresh'}
                    </span>
                  </button>
                  
                  <button 
                    className="reset-button" 
                    onClick={resetIdeas}
                    disabled={loading}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 4v6h6M23 20v-6h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="reset-text">Reset</span>
                  </button>
                </div>
                
                {!hasMoreIdeas && currentIdeas.length > 0 && (
                  <div className="ideas-status">
                    <span className="status-indicator">💡</span>
                    <span className="status-text">Last few ideas</span>
                  </div>
                )}
              </div>
            </header>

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
                <p>Generating fresh app ideas...</p>
              </div>
            )}

            {/* Main Content */}
            <div className={`hero-section ${viewMode}`}>
              {currentIdeas.length === 0 && !loading ? (
                <div className="empty-state-hero">
                  <div className="empty-icon">🎯</div>
                  <h3>No Ideas Available</h3>
                  <p>Something went wrong. Let's try generating some fresh ideas!</p>
                  <button 
                    className="reset-button primary" 
                    onClick={handleGenerateNew}
                    disabled={loading}
                  >
                    Generate Ideas
                  </button>
                </div>
              ) : (
                <div className={`cards-container ${viewMode}-mode`}>
                  {currentIdeas.map((idea, index) => (
                    <div 
                      key={`${idea.name}-${idea.id || index}`} 
                      className={`card-wrapper ${viewMode === 'stack' ? (index === activeCardIndex ? 'active' : 'inactive') : ''}`}
                    >
                      <AppIdeaCard 
                        idea={idea} 
                        index={index}
                        onDiscard={discardIdea}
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

            {/* Footer */}
            <footer className="footer-minimal">
              <span>Powered by Claude AI • Built with Next.js</span>
            </footer>
          </div>
        </main>
      </div>

      <style jsx>{`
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

        @media (max-width: 768px) {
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