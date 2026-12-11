/**
 * ProtectedRoute.jsx
 * Guards administrative routes from unauthenticated public visitors.
 * Redirects to the Admin Login page if a valid token is not present.
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '../services/api';

export default function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
