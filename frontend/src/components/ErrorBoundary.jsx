import React from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'var(--color-bg)', padding: 24, textAlign: 'center',
        }}>
          <div className="glass fade-in" style={{ maxWidth: 440, padding: 40, borderRadius: 24 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
            }}>
              <AlertTriangle size={32} color="#ef4444" />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: '#f8fafc', marginBottom: 12 }}>
              Something went wrong
            </h1>
            <p style={{ color: '#94a3b8', fontSize: 15, marginBottom: 32, lineHeight: 1.6 }}>
              An unexpected error occurred in the application. We've logged the issue and are looking into it.
            </p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn-primary" 
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px' }}
            >
              <RefreshCcw size={18} />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
