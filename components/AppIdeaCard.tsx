// Replace your AppIdeaCard component with this version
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

// VARIANT 1: Summary-First Design
export function AppIdeaCardSummary({ 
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
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDiscard = () => onDiscard(index);
  const handleToggleFavorite = () => onToggleFavorite(idea.id);
  const isFavorite = idea.status === 'favorite';

  // Extract first sentence or first 80 characters
  const getProblemSummary = (text: string) => {
    const firstSentence = text.split('.')[0];
    return firstSentence.length > 80 ? text.substring(0, 80) + '...' : firstSentence + '.';
  };

  const getSolutionSummary = (text: string) => {
    const firstSentence = text.split('.')[0];
    return firstSentence.length > 80 ? text.substring(0, 80) + '...' : firstSentence + '.';
  };

  return (
    <div className={`app-card summary-card ${isDiscarding ? 'discarding' : ''}`}>
      <div className="card-glow"></div>
      
      {/* Action buttons */}
      <div className="card-actions">
        <button 
          className={`favorite-button ${isFavorite ? 'favorited' : ''}`}
          onClick={handleToggleFavorite}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"}>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" stroke="currentColor" strokeWidth="2"/>
          </svg>
        </button>
        <button className="discard-button" onClick={handleDiscard}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Header */}
      <div className="summary-header">
        <h3 className="summary-title">{idea.name}</h3>
        <span className="summary-category">{idea.category}</span>
      </div>

      {/* Quick Summary */}
      <div className="quick-summary">
        <div className="summary-item problem-summary">
          <span className="summary-label">Problem:</span>
          <p className="summary-text">{getProblemSummary(idea.problem)}</p>
        </div>
        
        <div className="summary-item solution-summary">
          <span className="summary-label">Solution:</span>
          <p className="summary-text">{getSolutionSummary(idea.solution)}</p>
        </div>
      </div>

      {/* Tags */}
      {idea.tags && idea.tags.length > 0 && (
        <div className="summary-tags">
          {idea.tags.slice(0, 4).map((tag, tagIndex) => (
            <span key={tagIndex} className="summary-tag">{tag}</span>
          ))}
          {idea.tags.length > 4 && <span className="tag-overflow">+{idea.tags.length - 4}</span>}
        </div>
      )}

      {/* Expand Button */}
      <button 
        className="expand-button"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? 'Show Less' : 'Show More'}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className={isExpanded ? 'rotated' : ''}>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="expanded-content">
          <div className="expanded-section">
            <h4 className="expanded-title">Full Problem</h4>
            <p className="expanded-text">{idea.problem}</p>
          </div>
          <div className="expanded-section">
            <h4 className="expanded-title">Full Solution</h4>
            <p className="expanded-text">{idea.solution}</p>
          </div>
        </div>
      )}

      <style jsx>{`
        .summary-card {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding: 1.5rem;
          height: 100%;
        }

        .summary-header {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .summary-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1a1a1a;
          line-height: 1.3;
          margin: 0;
        }

        .summary-category {
          background: linear-gradient(135deg, #2563eb, #3b82f6);
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          align-self: flex-start;
        }

        .quick-summary {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          flex: 1;
        }

        .summary-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .summary-label {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #64748b;
        }

        .problem-summary .summary-label {
          color: #dc2626;
        }

        .solution-summary .summary-label {
          color: #059669;
        }

        .summary-text {
          font-size: 0.9rem;
          line-height: 1.5;
          color: #374151;
          margin: 0;
        }

        .summary-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.375rem;
          margin-top: 0.5rem;
        }

        .summary-tag {
          background: rgba(99, 102, 241, 0.1);
          color: #6366f1;
          padding: 0.2rem 0.5rem;
          border-radius: 6px;
          font-size: 0.7rem;
          font-weight: 500;
        }

        .tag-overflow {
          background: rgba(148, 163, 184, 0.1);
          color: #64748b;
          padding: 0.2rem 0.5rem;
          border-radius: 6px;
          font-size: 0.7rem;
          font-weight: 500;
        }

        .expand-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.25rem;
          background: rgba(37, 99, 235, 0.1);
          color: #2563eb;
          border: 1px solid rgba(37, 99, 235, 0.2);
          border-radius: 8px;
          padding: 0.5rem;
          font-size: 0.8rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-top: auto;
        }

        .expand-button:hover {
          background: rgba(37, 99, 235, 0.2);
        }

        .expand-button svg.rotated {
          transform: rotate(180deg);
        }

        .expanded-content {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(8px);
          padding: 1.5rem;
          border-radius: inherit;
          z-index: 5;
          overflow-y: auto;
        }

        .expanded-section {
          margin-bottom: 1.5rem;
        }

        .expanded-title {
          font-size: 0.9rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .expanded-text {
          font-size: 0.85rem;
          line-height: 1.6;
          color: #4b5563;
          margin: 0;
        }

        .card-actions {
          position: absolute;
          top: 1rem;
          right: 1rem;
          display: flex;
          gap: 0.25rem;
          z-index: 10;
        }

        .favorite-button, .discard-button {
          width: 2rem;
          height: 2rem;
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 8px;
          color: #64748b;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .favorite-button:hover, .discard-button:hover {
          background: rgba(255, 255, 255, 0.9);
          transform: scale(1.05);
        }

        .favorite-button.favorited {
          color: #ec4899;
          background: rgba(236, 72, 153, 0.1);
          border-color: rgba(236, 72, 153, 0.3);
        }

        .discard-button:hover {
          color: #dc2626;
          border-color: rgba(220, 38, 38, 0.3);
        }
      `}</style>
    </div>
  );
}