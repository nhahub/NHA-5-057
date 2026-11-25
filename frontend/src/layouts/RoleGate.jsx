import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * RoleGate guards admin routes based on allowed roles.
 * e.g. <RoleGate allow={['admin']}> ... </RoleGate>
 */
export default function RoleGate({ allow = ['admin'], children }) {
  const location = useLocation();
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#006375] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold text-[#8A857C] uppercase tracking-wider">
          Verifying permissions...
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, message: 'Please sign in to continue.' }}
      />
    );
  }

  const currentRole = role || 'user';
  const isAllowed = allow.includes(currentRole);

  if (!isAllowed) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white rounded-2xl border border-[#E7E2D7] shadow-xs text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#1D1C15]">Access Restricted</h2>
          <p className="text-sm text-[#8A857C]">
            This section requires {allow.join(' or ')} privileges.
            Your current role is <span className="font-semibold text-[#1D1C15]">{currentRole}</span>.
          </p>
        </div>
        <div className="pt-4 flex justify-center">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006375] text-white text-xs font-semibold hover:bg-[#004f5e] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
