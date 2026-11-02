import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import { AdminThemeProvider, useAdminTheme } from '../context/AdminThemeContext';

function AdminShell() {
  const { collapsed } = useAdminTheme();

  return (
    <div className="min-h-screen bg-surface dark:bg-nile-navy">
      <AdminSidebar />
      <div
        className={`transition-[margin] ${collapsed ? 'lg:ml-[84px]' : 'lg:ml-[228px]'}`}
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
