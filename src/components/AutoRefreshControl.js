import React from 'react';
import { useTheme } from '../context/ThemeContext';

const AutoRefreshControl = ({ autoRefresh }) => {
  const { colors } = useTheme();
  const { isEnabled, countdown, startAutoRefresh, stopAutoRefresh } = autoRefresh;

  return (
    <div 
      className="auto-refresh-control"
      style={{
        padding: '0.75rem 2rem',
        backgroundColor: colors.surface,
        borderBottom: `1px solid ${colors.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '0.875rem'
      }}
    >
      <div className="flex items-center gap-4">
        <span style={{ color: colors.text.secondary }}>
          Auto-refresh:
        </span>
        
        <button
          onClick={isEnabled ? stopAutoRefresh : startAutoRefresh}
          className={`btn ${isEnabled ? 'btn-primary' : 'btn-secondary'}`}
          style={{
            padding: '0.25rem 0.75rem',
            fontSize: '0.75rem',
            backgroundColor: isEnabled ? colors.status.success : 'transparent',
            color: isEnabled ? 'white' : colors.text.primary,
            borderColor: isEnabled ? colors.status.success : colors.border
          }}
        >
          {isEnabled ? 'ON' : 'OFF'}
        </button>

        {isEnabled && (
          <div className="flex items-center gap-2">
            <span style={{ color: colors.text.secondary }}>
              Next update in:
            </span>
            <span 
              className="font-mono font-semibold"
              style={{ 
                color: colors.primary,
                backgroundColor: colors.card,
                padding: '0.25rem 0.5rem',
                borderRadius: '4px',
                border: `1px solid ${colors.border}`
              }}
            >
              {countdown}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div 
          className={`status-indicator ${isEnabled ? 'active' : 'inactive'}`}
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: isEnabled ? colors.status.success : colors.text.muted,
            animation: isEnabled ? 'pulse 2s infinite' : 'none'
          }}
        />
        <span className="text-xs" style={{ color: colors.text.muted }}>
          {isEnabled ? 'Auto-refresh active' : 'Auto-refresh disabled'}
        </span>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
};

export default AutoRefreshControl;