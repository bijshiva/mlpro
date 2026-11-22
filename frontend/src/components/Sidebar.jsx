import React from 'react';
import {
  LayoutDashboard,
  Zap,
  BatteryCharging,
  AlertTriangle,
  GitCompare,
  Sliders,
  ChevronLeft,
  X,
  Cpu
} from 'lucide-react';

export default function Sidebar({
  currentPage,
  onSelectPage,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analytics', label: 'Charging Analytics', icon: Zap },
    { id: 'battery', label: 'Battery Health', icon: BatteryCharging },
    { id: 'anomaly', label: 'Anomaly Monitor', icon: AlertTriangle },
    { id: 'compare', label: 'Model Comparison', icon: GitCompare },
    { id: 'simulator', label: 'Live Simulator', icon: Sliders }
  ];

  return (
    <aside
      id="app-sidebar"
      className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}
      role="navigation"
      aria-label="Main Navigation"
      aria-expanded={!isCollapsed}
    >
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <span className="brand-icon">⚡</span>
          <h1 className="brand-title">VoltMind</h1>
        </div>

        {/* Desktop Collapse Button */}
        <button
          type="button"
          className="sidebar-collapse-btn desktop-only"
          onClick={onToggleCollapse}
          aria-label="Collapse navigation sidebar"
          title="Collapse sidebar (Ctrl+B)"
        >
          <ChevronLeft size={18} />
        </button>

        {/* Mobile Close Button */}
        <button
          type="button"
          className="sidebar-collapse-btn mobile-only"
          onClick={onCloseMobile}
          aria-label="Close navigation drawer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Links */}
      <ul className="nav-links">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <li
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectPage(item.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectPage(item.id);
                }
              }}
              title={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="nav-icon">
                <Icon size={18} />
              </span>
              <span className="nav-label">{item.label}</span>
              {isActive && <span className="nav-active-pip" />}
            </li>
          );
        })}
      </ul>

      {/* Sidebar Footer info */}
      <div className="sidebar-footer">
        <div className="system-pill">
          <span className="system-pill-icon"><Cpu size={14} /></span>
          <div className="system-pill-text">
            <span className="system-pill-title">ML Engine v1.0</span>
            <span className="system-pill-sub">8 Models Loaded</span>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-footer-collapse-btn"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft size={16} className="collapse-icon-rotate" />
          <span className="collapse-label">Collapse Menu</span>
        </button>
      </div>
    </aside>
  );
}
