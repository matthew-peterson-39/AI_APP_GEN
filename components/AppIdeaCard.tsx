// components/AppIdeaCard.tsx
import { useState } from 'react';
import { AppIdea } from '../types/AppIdea';

interface AppIdeaCardProps {
  idea: AppIdea;
  index: number;
  onDiscard: (index: number) => void;
  isDiscarding?: boolean;
  isActive?: boolean;
  viewMode: 'grid' | 'stack';
  showNavigation?: boolean;
  onNavigate?: (direction: 'next' | 'prev') => void;
}

export default function AppIdeaCard({ 
  idea, 
  index, 
  onDiscard, 
  isDiscarding, 
  isActive = false,
  viewMode,
  showNavigation = false,
  onNavigate
}: AppIdeaCardProps) {
  // State for collapsible sections - both open by default
  const [isProblemExpanded, setIsProblemExpanded] = useState(true);
  const [isSolutionExpanded, setIsSolutionExpanded] = useState(false);

  const handleDiscard = () => {
    onDiscard(index);
  };

  const handleNavigate = (direction: 'next' | 'prev') => {
    if (onNavigate) {
      onNavigate(direction);
    }
  };

  const toggleProblem = () => {
    setIsProblemExpanded(!isProblemExpanded);
  };

  const toggleSolution = () => {
    setIsSolutionExpanded(!isSolutionExpanded);
  };

  return (
    <div className={`app-card ${isDiscarding ? 'discarding' : ''} ${viewMode === 'stack' ? (isActive ? 'stack-active' : 'stack-inactive') : ''}`}>
      <div className="card-glow"></div>
      
      {/* Navigation buttons for stack mode */}
      {showNavigation && viewMode === 'stack' && (
        <>
          <button 
            className="nav-button nav-prev" 
            onClick={() => handleNavigate('prev')}
            aria-label="Previous idea"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          
          <button 
            className="nav-button nav-next" 
            onClick={() => handleNavigate('next')}
            aria-label="Next idea"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </>
      )}
      
      <button 
        className="discard-button" 
        onClick={handleDiscard}
        aria-label="Discard this idea"
      >
        <svg 
          width="20" 
          height="20" 
          viewBox="0 0 24 24" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="card-header">
        <h3 className="card-title">{idea.name}</h3>
      </div>
      
      <div className="card-content">
        {/* Problem Section */}
        <div className="section problem-section">
          <div className="section-header collapsible-header" onClick={toggleProblem}>
            <div className="section-icon problem-icon">⚠</div>
            <h4 className="section-title">Problem</h4>
            <button 
              className="collapse-button"
              aria-label={isProblemExpanded ? "Collapse problem section" : "Expand problem section"}
            >
              <svg 
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                className={`collapse-icon ${isProblemExpanded ? 'expanded' : 'collapsed'}`}
              >
                <path 
                  d="M6 9l6 6 6-6" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <div className={`section-content ${isProblemExpanded ? 'expanded' : 'collapsed'}`}>
            <p className="section-text">{idea.problem}</p>
          </div>
        </div>
        
        {/* Solution Section */}
        <div className="section solution-section">
          <div className="section-header collapsible-header" onClick={toggleSolution}>
            <div className="section-icon solution-icon">✓</div>
            <h4 className="section-title">Solution</h4>
            <button 
              className="collapse-button"
              aria-label={isSolutionExpanded ? "Collapse solution section" : "Expand solution section"}
            >
              <svg 
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                className={`collapse-icon ${isSolutionExpanded ? 'expanded' : 'collapsed'}`}
              >
                <path 
                  d="M6 9l6 6 6-6" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <div className={`section-content ${isSolutionExpanded ? 'expanded' : 'collapsed'}`}>
            <p className="section-text">{idea.solution}</p>
          </div>
        </div>
      </div>
    </div>
  );
}