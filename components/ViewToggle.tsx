// components/ViewToggle.tsx
interface ViewToggleProps {
  currentView: 'grid' | 'stack';
  onViewChange: (view: 'grid' | 'stack') => void;
}

export default function ViewToggle({ currentView, onViewChange }: ViewToggleProps) {
  return (
    <div className="view-toggle-compact">
      <div className="toggle-wrapper">
        <button
          className={`toggle-button ${currentView === 'grid' ? 'active' : ''}`}
          onClick={() => onViewChange('grid')}
          aria-label="Grid view"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>Grid</span>
        </button>
        
        <button
          className={`toggle-button ${currentView === 'stack' ? 'active' : ''}`}
          onClick={() => onViewChange('stack')}
          aria-label="Stack view"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7v10c0 5.55 3.84 10 9 11 5.16-1 9-5.45 9-11V7l-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>Focus</span>
        </button>
      </div>
      
      <div className="view-description">
        {currentView === 'grid' ? 'Multiple ideas' : 'Focused view'}
      </div>
    </div>
  );
}