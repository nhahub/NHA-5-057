import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMaintenance } from './maintenanceContext';
import { useAuth } from '../context/AuthContext';
import MaintenanceScreen from './MaintenanceScreen';

const EXEMPT_PATHS = ['/admin', '/login', '/register', '/maintenance'];

function isPathExempt(pathname) {
  if (!pathname) return false;
  return EXEMPT_PATHS.some((exempt) => pathname === exempt || pathname.startsWith(`${exempt}/`));
}

export default function MaintenanceGuard({ children }) {
  const { enabled, allowedRoles, checkMaintenance } = useMaintenance();
  const { role, loading: authLoading } = useAuth();
  const { pathname } = useLocation();

  // Re-check maintenance status on navigation (throttled in provider)
  useEffect(() => {
    checkMaintenance?.();
  }, [pathname, checkMaintenance]);

  // If maintenance is OFF, render children directly
  if (!enabled) {
    return children;
  }

  // Exempt routes (admin portal, staff login, registration, maintenance preview) always pass
  if (isPathExempt(pathname)) {
    return children;
  }

  // While user authentication is verifying, render neutral full-screen loading state
  // to avoid flashing public content or prematurely blocking logged-in staff
  if (authLoading) {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#FFF9EE] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#006375] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold text-[#8A857C] uppercase tracking-wider">
          Verifying platform access…
        </span>
      </div>
    );
  }

  // Check if current user role has bypass authorization
  const currentRole = role || 'user';
  const isAllowed =
    currentRole === 'admin' || (Array.isArray(allowedRoles) && allowedRoles.includes(currentRole));

  if (isAllowed) {
    return children;
  }

  // Blocked: render full-screen maintenance screen without mounting children
  return <MaintenanceScreen variant="fullscreen" />;
}
