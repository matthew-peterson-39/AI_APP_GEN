// components/AppIdeaCardEnhanced.tsx - With favorite functionality
import { useState } from 'react';
import { AppIdea } from '../lib/ideaStorage';

interface AppIdeaCardProps {
  idea: AppIdea;
  index: number;
  onDiscard: (index: number) => void;
  onToggleFavorite: (ideaId: string) => void;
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
  onToggleFavorite,
  isDiscarding, 
  isActive = false,
  viewMode,
  showNavigation = false,
  onNavigate
}: AppIdeaCardProps) {
  // State for collapsible sections - problem open by default
  const [isProblemExpanded, setIsProblemExpanded] = useState(true);
  const [isSolutionExpanded, setIsSolutionExpanded] = useState(false);

  const handleDiscard = () => {
    onDiscard(index);
  };

  const handleToggleFavorite = () => {
    onToggleFavorite(idea.id);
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

  const isFavorite = idea.status === 'favorite';
  const createdDate = new Date(idea.createdAt).toLocaleDateString();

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
      
      {/* Action buttons */}
      <div className="card-actions">
        <button 
          className={`favorite-button ${isFavorite ? 'favorited' : ''}`}
          onClick={handleToggleFavorite}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <svg 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill={isFavorite ? "currentColor" : "none"}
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
          className="discard-button" 
          onClick={handleDiscard}
          aria-label="Discard this idea"
        >
          <svg 
            width="18" 
            height="18" 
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
      </div>

      <div className="card-header">
        <h3 className="card-title">{idea.name}</h3>
        <div className="card-meta">
          <span className="card-category">{idea.category}</span>
          <span className="card-date">{createdDate}</span>
          {idea.status === 'favorite' && (
            <span className="favorite-badge">⭐ Favorite</span>
          )}
        </div>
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

        {/* Tags */}
        {idea.tags && idea.tags.length > 0 && (
          <div className="tags-section">
            <div className="tags">
              {idea.tags.map((tag, tagIndex) => (
                <span key={tagIndex} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .card-actions {
          position: absolute;
          top: 1rem;
          right: 1rem;
          display: flex;
          gap: 0.5rem;
          z-index: 10;
        }

        .favorite-button {
          width: 2.5rem;
          height: 2.5rem;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 10px;
          color: #64748b;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          opacity: 0.7;
          position: absolute;
          right: 4rem;
        }

        .favorite-button:hover {
          background: rgba(255, 255, 255, 0.2);
          border-color: rgba(255, 255, 255, 0.4);
          opacity: 1;
          transform: scale(1.1);
        }

        .favorite-button.favorited {
          background: rgba(236, 72, 153, 0.2);
          border-color: rgba(236, 72, 153, 0.4);
          color: #ec4899;
          opacity: 1;
        }

        .favorite-button.favorited:hover {
          background: rgba(236, 72, 153, 0.3);
          box-shadow: 0 4px 12px rgba(236, 72, 153, 0.3);
        }

        .card-meta {
          display: flex;
          gap: 0.75rem;
          align-items: center;
          margin-top: 0.5rem;
          flex-wrap: wrap;
          margin-top: 3rem;
        }

        .card-category {
          background: rgba(37, 99, 235, 0.1);
          color: #2563eb;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 500;
          text-transform: capitalize;
        }

        .card-date {
          color: #64748b;
          font-size: 0.75rem;
        }

        .favorite-badge {
          background: rgba(236, 72, 153, 0.1);
          color: #ec4899;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .tags-section {
          margin-top: 1.5rem;
          padding-top: 1rem;
          border-top: 1px solid rgba(148, 163, 184, 0.1);
        }

        .tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .tag {
          background: rgba(99, 102, 241, 0.1);
          color: #6366f1;
          padding: 0.25rem 0.5rem;
          border-radius: 8px;
          font-size: 0.7rem;
          font-weight: 500;
          text-transform: lowercase;
        }

        @media (max-width: 768px) {
          .card-actions {
            top: 0.75rem;
            right: 0.75rem;
          }

          .favorite-button,
          .discard-button {
            width: 2rem;
            height: 2rem;
          }

          .card-meta {
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
}