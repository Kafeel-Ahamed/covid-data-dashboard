import React from 'react';
import { useTheme } from '../context/ThemeContext';

const Header = ({ toggleSidebar, sidebarVisible, lastUpdated, onRefresh, isLoading }) => {
  const { isDark, toggleTheme, colors } = useTheme();

  const formatLastUpdated = (date) => {
    if (!date) return 'Never';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <header 
      className="header" 
      style={{ 
        backgroundColor: colors.surface,
        borderBottomColor: colors.border,
        color: colors.text.primary
      }}
    >
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="btn btn-icon"
          style={{ 
            backgroundColor: colors.card,
            color: colors.text.primary,
            border: `1px solid ${colors.border}`
          }}
          aria-label={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
        
        <div>
          <h1 className="text-xl font-bold" style={{ color: colors.text.primary }}>
            COVID-19 Dashboard
          </h1>
          <p className="text-sm" style={{ color: colors.text.secondary }}>
            Real-time global statistics and analytics
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-sm" style={{ color: colors.text.secondary }}>
          <span>Last updated: {formatLastUpdated(lastUpdated)}</span>
        </div>

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="btn"
          style={{ 
            backgroundColor: colors.primary,
            color: 'white',
            opacity: isLoading ? 0.6 : 1
          }}
          title="Refresh data"
        >
          <svg 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
            style={{ 
              animation: isLoading ? 'spin 1s linear infinite' : 'none'
            }}
          >
            <polyline points="23,4 23,10 17,10"/>
            <polyline points="1,20 1,14 7,14"/>
            <path d="M20.49,9A9,9,0,0,0,5.64,5.64L1,10m22,4a9,9,0,0,1-14.85,4.36L23,14"/>
          </svg>
          {isLoading ? 'Updating...' : 'Refresh'}
        </button>

        <button
          onClick={toggleTheme}
          className="btn btn-icon"
          style={{ 
            backgroundColor: colors.card,
            color: colors.text.primary,
            border: `1px solid ${colors.border}`
          }}
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          {isDark ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5"/>
              <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;