import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AdminThemeContext = createContext(null);

export function AdminThemeProvider({ children }) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('echo-admin-sidebar') === 'collapsed';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  // Enforce permanent Light Mode across the Admin Dashboard
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    try {
      localStorage.removeItem('echo-admin-theme');
    } catch {
      // Safe fallback if localStorage is restricted
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        'echo-admin-sidebar',
        collapsed ? 'collapsed' : 'expanded'
      );
    } catch {
      // Safe fallback
    }
  }, [collapsed]);

  const value = useMemo(
    () => ({
      dark: false,
      collapsed,
      setCollapsed,
      mobileOpen,
      setMobileOpen,
    }),
    [collapsed, mobileOpen]
  );

  return (
    <AdminThemeContext.Provider value={value}>
      {children}
    </AdminThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminTheme() {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) {
    throw new Error('useAdminTheme must be used within AdminThemeProvider');
  }
  return ctx;
}
