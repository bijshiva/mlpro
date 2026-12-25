import React, { useState, useEffect, Component } from 'react';
import { Menu, ChevronRight, PanelLeftOpen, AlertTriangle, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ChargingAnalytics from './pages/ChargingAnalytics';
import BatteryHealth from './pages/BatteryHealth';
import AnomalyMonitor from './pages/AnomalyMonitor';
import ModelCompare from './pages/ModelCompare';
import Simulator from './pages/Simulator';

/**
 * ErrorBoundary component to catch and handle unhandled rendering errors.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-fallback" role="alert" style={{ padding: '2rem', textAlign: 'center' }}>
          <AlertTriangle size={40} style={{ marginBottom: '1rem', color: '#ef4444' }} />
          <h2>Something went wrong</h2>
          <p style={{ margin: '0.5rem 0 1.5rem', opacity: 0.8 }}>
            {this.state.error?.message || 'An unexpected error occurred while rendering this view.'}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', cursor: 'pointer' }}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Main App component containing the layout, navigation state, and page routing.
 */
export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  // Persist sidebar collapsed state across page reloads & navigation
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('voltmind_sidebar_collapsed') === 'true';
    } catch (err) {
      console.error('Failed to read sidebar state from localStorage:', err);
      return false;
    }
  });

  // Mobile drawer state
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('voltmind_sidebar_collapsed', String(isCollapsed));
    } catch (err) {
      console.error('Failed to save sidebar state to localStorage:', err);
    }
  }, [isCollapsed]);

  // Global Keyboard Shortcuts (Esc to close, Ctrl+B / Cmd+B to toggle)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape to close mobile drawer or collapse
      if (e.key === 'Escape') {
        if (isMobileOpen) {
          setIsMobileOpen(false);
        } else if (!isCollapsed && window.innerWidth > 768) {
          setIsCollapsed(true);
        }
      }

      // Ctrl+B or Cmd+B to toggle sidebar
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        if (window.innerWidth <= 768) {
          setIsMobileOpen((prev) => !prev);
        } else {
          setIsCollapsed((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, isCollapsed]);

  const navItemLabels = {
    dashboard: 'Dashboard',
    analytics: 'Charging Analytics',
    battery: 'Battery Health',
    anomaly: 'Anomaly Monitor',
    compare: 'Model Comparison',
    simulator: 'Live Simulator'
  };  const handleToggle = () => {
    if (window.innerWidth <= 768) {
      setIsMobileOpen(!isMobileOpen);
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'analytics':
        return <ChargingAnalytics />;
      case 'battery':
        return <BatteryHealth />;
      case 'anomaly':
        return <AnomalyMonitor />;
      case 'compare':
        return <ModelCompare />;
      case 'simulator':
        return <Simulator />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className={`app-container ${isCollapsed ? 'is-collapsed' : ''}`}>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Collapsible Sidebar Component */}
      <Sidebar
        currentPage={currentPage}
        onSelectPage={(id) => {
          setCurrentPage(id);
          setIsMobileOpen(false);
        }}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggle}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content Area */}
      <main className={`main-content ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Modern Sticky Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            {/* Header Reopen / Collapse Button */}
            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={handleToggle}
              aria-controls="app-sidebar"
              aria-expanded={window.innerWidth <= 768 ? isMobileOpen : !isCollapsed}
              aria-label={isCollapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"}
              title={isCollapsed ? "Expand navigation sidebar (Ctrl+B)" : "Collapse navigation sidebar (Ctrl+B)"}
            >
              {isCollapsed ? <Menu size={20} /> : <PanelLeftOpen size={20} />}
            </button>

            {/* Breadcrumb Navigation */}
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <span className="breadcrumb-brand">VoltMind</span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-current">{navItemLabels[currentPage] || 'Dashboard'}</span>
            </nav>
          </div>

          <div className="topbar-right">
            <span className="status-pill">
              <span className="status-dot pulse" />
              <span className="status-text">Live Telemetry</span>
            </span>
            <span className="shortcut-hint" title="Keyboard Shortcut">
              <kbd>Ctrl</kbd> + <kbd>B</kbd>
            </span>
          </div>
        </header>

        {/* Persistent Floating Edge Handle (shown when sidebar is collapsed on desktop) */}
        {isCollapsed && (
          <button
            type="button"
            className="floating-edge-handle"
            onClick={() => setIsCollapsed(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar (Ctrl+B)"
          >
            <ChevronRight size={18} />
          </button>
        )}

        {/* Active Page View Container */}
        <div className="page-body">
          <ErrorBoundary key={currentPage}>
            {renderPage()}
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
