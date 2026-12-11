/**
 * App.jsx
 * Main Application Layout & React Router Configuration.
 * Configures routes for public visitors and protected admin management views.
 */

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import EventDetailPage from './pages/EventDetailPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <div className="app-wrapper">
      {/* Universal Navigation Header */}
      <Navbar />

      {/* Main Dynamic View Content */}
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />

          {/* Admin Authentication */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Admin Dashboard */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback 404 Route */}
          <Route
            path="*"
            element={
              <div className="container" style={{ textAlign: 'center', padding: '6rem 0' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>404</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                  The requested page does not exist.
                </p>
                <a href="/" className="btn btn-primary">Return Home</a>
              </div>
            }
          />
        </Routes>
      </main>

      {/* Universal Footer */}
      <Footer />
    </div>
  );
}
