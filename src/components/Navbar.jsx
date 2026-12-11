/**
 * Navbar.jsx
 * Top navigation header with site branding and quick navigation links.
 * Adapts actions based on admin login state.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAuthenticated, removeStoredToken } from '../services/api';

export default function Navbar() {
  const navigate = useNavigate();
  const loggedIn = isAuthenticated();

  const handleLogout = () => {
    removeStoredToken();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-container">
        {/* Brand / Logo */}
        <Link to="/" className="nav-brand">
          <span className="nav-brand-logo">✨</span>
          <span>Celebration<strong>Craft</strong></span>
        </Link>

        {/* Center / Navigation Links */}
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <a href="#events-section" className="nav-link">All Events</a>
          <a href="#how-it-works" className="nav-link">How It Works</a>
        </nav>

        {/* Action Buttons */}
        <div className="nav-actions">
          {loggedIn ? (
            <>
              <Link to="/admin/dashboard" className="btn btn-secondary btn-sm">
                📊 Admin Dashboard
              </Link>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Log Out
              </button>
            </>
          ) : (
            <Link to="/admin/login" className="btn btn-outline btn-sm">
              🔐 Admin Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
