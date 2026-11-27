import React from 'react';
import clsx from 'clsx';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className={clsx('min-h-screen', 'bg-[#FFF9EE]', 'flex', 'flex-col', 'items-center', 'justify-center', 'gap-3')}>
        <div className={clsx('w-8', 'h-8', 'border-2', 'border-[#006375]', 'border-t-transparent', 'rounded-full', 'animate-spin')} />
        <span className={clsx('text-xs', 'font-semibold', 'text-[#006375]', 'tracking-wider', 'uppercase')}>
          Verifying voyager credentials...
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
