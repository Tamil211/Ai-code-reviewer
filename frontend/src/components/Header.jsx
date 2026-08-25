import React from 'react';
import { Code2, RefreshCw } from 'lucide-react';

export default function Header({ connectionStatus, onRetryConnection }) {
  const renderConnectionPill = () => {
    switch (connectionStatus) {
      case 'connected':
        return (
          <div className="header-status-pill status-connected" title="Express backend is reachable on port 5000">
            <span className="status-dot connected-dot"></span>
            <span>Backend Connected</span>
          </div>
        );
      case 'checking':
        return (
          <div className="header-status-pill status-checking" title="Checking backend health...">
            <RefreshCw size={12} className="status-spin-icon" />
            <span>Connecting...</span>
          </div>
        );
      case 'disconnected':
      default:
        return (
          <button 
            type="button"
            className="header-status-pill status-disconnected-btn" 
            onClick={onRetryConnection}
            title="Click to retry connecting to backend"
          >
            <span className="status-dot disconnected-dot"></span>
            <span>Backend Disconnected</span>
            <RefreshCw size={11} className="retry-mini-icon" />
          </button>
        );
    }
  };

  return (
    <header className="header-container">
      <div className="header-brand">
        <div className="header-logo">
          <Code2 size={22} className="logo-icon" />
        </div>
        <div className="header-title-group">
          <div className="header-title-row">
            <h1 className="header-title">Code Reviewer</h1>
            <span className="badge-version">v0.1.0</span>
          </div>
          <p className="header-subtitle">Analyze, improve, and understand your code</p>
        </div>
      </div>
      
      <div className="header-actions">
        {renderConnectionPill()}
      </div>
    </header>
  );
}
