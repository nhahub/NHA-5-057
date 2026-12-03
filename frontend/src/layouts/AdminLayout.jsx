import { useEffect } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import { AdminThemeProvider, useAdminTheme } from '../context/AdminThemeContext';
import { useMaintenance } from '../maintenance/maintenanceContext';

function AdminShell() {
  const { collapsed, mobileOpen, setMobileOpen } = useAdminTheme();
  const { pathname } = useLocation();
  const { enabled: maintenanceEnabled } = useMaintenance();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileOpen, setMobileOpen]);

  return (
    <div className="min-h-screen bg-surface">
      <AdminSidebar />
      <div
        className={`min-w-0 transition-[margin] duration-200 ${collapsed ? 'lg:ml-20' : 'lg:ml-64'}`}
      >
        {maintenanceEnabled && (
          <div className="sticky top-0 z-40 flex items-center justify-between gap-3 bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs">
            <div className="flex items-center gap-2">
              <span className="flex size-2 rounded-full bg-white animate-pulse" />
              <span>Maintenance mode is ON — public visitors are blocked</span>
            </div>
            <Link
              to="/admin/settings"
              className="rounded-lg bg-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-white/30 transition underline"
            >
              Settings →
            </Link>
          </div>
        )}
        <AdminHeader />
        <Outlet />
      </div>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <AdminThemeProvider>
      <AdminShell />
    </AdminThemeProvider>
  );
}
