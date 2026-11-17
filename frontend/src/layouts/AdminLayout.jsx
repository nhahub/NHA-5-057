import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import { AdminThemeProvider, useAdminTheme } from '../context/AdminThemeContext';

function AdminShell() {
  const { collapsed, mobileOpen, setMobileOpen } = useAdminTheme();
  const { pathname } = useLocation();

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
    <div className="min-h-screen bg-surface dark:bg-nile-navy">
      <AdminSidebar />
      <div
        className={`min-w-0 transition-[margin] ${collapsed ? 'lg:ml-[84px]' : 'lg:ml-[228px]'}`}
      >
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
