// pages/index.tsx
import Head from 'next/head';
import { useAppIdeas } from '../hooks/useAppIdeas';
import AppIdeaCard from '../components/AppIdeaCard';
import ViewToggle from '../components/ViewToggle';

export default function Home() {
  const { 
    currentIdeas, 
    discardIdea, 
    resetIdeas, 
    discardingIndex, 
    hasMoreIdeas,
    viewMode,
    changeViewMode,
    activeCardIndex,
    navigateCard
  } = useAppIdeas();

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
            {/* Horizontal Header Layout */}
            <header className="header-horizontal">
              <div className="header-left">
                <div className="title-wrapper">
                  <h1 className="title">
                    <span className="title-gradient">AI App Ideas</span>
                  </h1>
                  <div className="title-underline"></div>
                </div>
              </div>
              
              <div className="header-center">
                <ViewToggle 
                  currentView={viewMode} 
                  onViewChange={changeViewMode} 
                />
              </div>
              
              <div className="header-right">
                <button className="reset-button" onClick={resetIdeas}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 4v6h6M23 20v-6h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span className="reset-text">Reset</span>
                </button>
                
                {!hasMoreIdeas && currentIdeas.length > 0 && (
                  <div className="ideas-status">
                    <span className="status-indicator">💡</span>
                    <span className="status-text">Last few ideas</span>
                  </div>
                )}
              </div>
            </header>

            {/* Hero Cards Area */}
            <div className={`hero-section ${viewMode}`}>
              {currentIdeas.length === 0 ? (
                <div className="empty-state-hero">
                  <div className="empty-icon">🎯</div>
                  <h3>No More Ideas!</h3>
                  <p>You've reviewed all available app ideas.</p>
                  <button className="reset-button primary" onClick={resetIdeas}>
                    Reset & Start Over
                  </button>
                </div>
              ) : (
                <div className={`cards-container ${viewMode}-mode`}>
                  {currentIdeas.map((idea, index) => (
                    <div 
                      key={`${idea.name}-${index}`} 
                      className={`card-wrapper ${viewMode === 'stack' ? (index === activeCardIndex ? 'active' : 'inactive') : ''}`}
                    >
                      <AppIdeaCard 
                        idea={idea} 
                        index={index}
                        onDiscard={discardIdea}
                        isDiscarding={discardingIndex === index}
                        isActive={index === activeCardIndex}
                        viewMode={viewMode}
                        showNavigation={index === activeCardIndex}
                        onNavigate={navigateCard}
                        totalCards={currentIdeas.length}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Minimal Footer */}
            <footer className="footer-minimal">
              <span>Generated with AI • Built with Next.js</span>
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}