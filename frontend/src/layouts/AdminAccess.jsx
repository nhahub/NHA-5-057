import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminAccess({ children }) {
  const location = useLocation();
  const { isAuthenticated, isStaff, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#006375] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold text-[#006375] tracking-wider uppercase">
          Verifying staff credentials...
        </span>
      </div>
    );
  }

    if (!isAuthenticated || !isStaff) {
      return (
        <Navigate
          to="/login"
          replace
          state={{
            from: location.pathname,
            message: isAuthenticated
            ?'Staff privileges are required to access this portal.'
              : 'Please sign in with staff credentials.',
          }}
        />
      );
    }

    return children;
  }
