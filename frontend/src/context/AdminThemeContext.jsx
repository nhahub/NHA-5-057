import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AdminThemeContext = createContext(null);

export function AdminThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('echo-admin-theme') === 'dark';
  });
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('echo-admin-sidebar') === 'collapsed';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('echo-admin-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem(
      'echo-admin-sidebar',
      collapsed ? 'collapsed' : 'expanded'
    );
  }, [collapsed]);

  const value = useMemo(
    () => ({
      dark,
      setDark,
      collapsed,
      setCollapsed,
      mobileOpen,
      setMobileOpen,
    }),
    [dark, collapsed, mobileOpen]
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
