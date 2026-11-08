import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const location = useLocation();

  // 1. Capture token from OAuth callback URL if present
  const searchParams = new URLSearchParams(location.search);
  const tokenFromUrl = searchParams.get('token');
  const userFromUrl = searchParams.get('user');

  if (tokenFromUrl) {
    localStorage.setItem('token', tokenFromUrl);
    if (userFromUrl) {
      try {
        localStorage.setItem('user', decodeURIComponent(userFromUrl));
      } catch {
        localStorage.setItem('user', userFromUrl);
      }
    }
  }

  const token = localStorage.getItem('token') || tokenFromUrl;

  if (!token) {
    // Redirect unauthenticated visitor to /login, remembering the destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
