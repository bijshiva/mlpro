"""Unit tests for Collapsible Sidebar and Visual Refresh design tokens."""
import os
import re

FRONTEND_SRC = os.path.join("frontend", "src")
APP_JSX_PATH = os.path.join(FRONTEND_SRC, "App.jsx")
SIDEBAR_JSX_PATH = os.path.join(FRONTEND_SRC, "components", "Sidebar.jsx")
CSS_PATH = os.path.join(FRONTEND_SRC, "styles", "index.css")

def test_sidebar_files_exist():
    assert os.path.exists(APP_JSX_PATH), "App.jsx must exist"
    assert os.path.exists(SIDEBAR_JSX_PATH), "Sidebar.jsx must exist"
    assert os.path.exists(CSS_PATH), "index.css must exist"

def test_sidebar_aria_and_accessibility():
    with open(SIDEBAR_JSX_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    assert 'role="navigation"' in content, "Sidebar must declare role='navigation'"
    assert 'aria-label="Main Navigation"' in content, "Sidebar must declare accessible name"
    assert 'aria-expanded={!isCollapsed}' in content, "Sidebar must report aria-expanded"
    assert 'aria-label="Collapse navigation sidebar"' in content, "Collapse button must have aria-label"

def test_sidebar_persistence_and_shortcuts():
    with open(APP_JSX_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    assert "voltmind_sidebar_collapsed" in content, "Sidebar collapsed state must persist to localStorage"
    assert "Escape" in content, "ESC key handler must be implemented"
    assert "ctrlKey" in content or "metaKey" in content, "Ctrl/Cmd+B shortcut must be implemented"
    assert "floating-edge-handle" in content, "Persistent floating reopen affordance must be present"
    assert "sidebar-toggle-btn" in content, "Persistent topbar toggle button must be present"

def test_all_nav_routes_preserved():
    with open(SIDEBAR_JSX_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    expected_routes = ['dashboard', 'analytics', 'battery', 'anomaly', 'compare', 'simulator']
    for route in expected_routes:
        assert f"id: '{route}'" in content, f"Nav route '{route}' must be preserved"

def test_css_tokens_and_sidebar_transitions():
    with open(CSS_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    assert ":root" in content, "CSS design tokens must be defined in :root"
    assert "--sidebar-transition" in content, "Sidebar transition timing token must be defined"
    assert ".sidebar.collapsed" in content, "Collapsed sidebar CSS rule must exist"
    assert ".sidebar-backdrop" in content, "Mobile drawer backdrop must be styled"
    assert ".floating-edge-handle" in content, "Floating edge reopen handle must be styled"
    assert "@media (max-width: 768px)" in content, "Responsive mobile drawer breakpoint must be configured"
