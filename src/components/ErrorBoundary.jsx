import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('NeatList ErrorBoundary caught:', error, info);
  }

  handleResetTheme = () => {
    try {
      const raw = localStorage.getItem('neatlist_state_v1') || localStorage.getItem('neatlist_state');
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.themeId = 'mint-lemon';
        localStorage.setItem('neatlist_state_v1', JSON.stringify(parsed));
      }
      localStorage.setItem('neatlist_theme', 'mint-lemon');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            backgroundColor: '#F7FBF8',
            color: '#1E293B',
            fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          }}
        >
          <div
            style={{
              maxWidth: '400px',
              width: '100%',
              background: '#FFFFFF',
              borderRadius: '20px',
              padding: '24px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
              textAlign: 'center',
            }}
          >
            <img
              src="./icon-192.png"
              alt="NeatList"
              style={{ width: '56px', height: '56px', borderRadius: '14px', margin: '0 auto 12px' }}
            />
            <h1 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 6px' }}>
              Something went wrong
            </h1>
            <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 18px', lineHeight: 1.5 }}>
              NeatList hit an unexpected error. You can reload the app or reset your theme back to
              Fresh Mint &amp; Lemon.
            </p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => window.location.reload()}
                style={{
                  backgroundColor: '#4F9E84',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Reload NeatList
              </button>
              <button
                onClick={this.handleResetTheme}
                style={{
                  backgroundColor: '#F1F5F9',
                  color: '#334155',
                  border: '1px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Reset Theme
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
