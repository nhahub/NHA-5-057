import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api';

const ADMIN_PAGES = [
  { label: 'Dashboard', detail: 'Overview & system KPIs', to: '/admin' },
  { label: 'Experiences', detail: 'Catalog & tour management', to: '/admin/experiences' },
  { label: 'Categories', detail: 'Categories & mood tags', to: '/admin/categories' },
  { label: 'Memories', detail: 'Community stories & hybrid moderation', to: '/admin/memories' },
  { label: 'Reports', detail: 'Trust & safety reports queue', to: '/admin/reports' },
  { label: 'Trips', detail: 'User travel itineraries', to: '/admin/trips' },
  { label: 'Users', detail: 'Accounts & access roles', to: '/admin/users' },
  { label: 'Settings', detail: 'Platform configuration & maintenance', to: '/admin/settings' },
];

const REPORTS_MANAGER_PAGES = [
  { label: 'Support Dashboard', detail: 'Moderation & queue overview', to: '/admin' },
  { label: 'Reports', detail: 'Trust & safety reports queue', to: '/admin/reports' },
  { label: 'Memories', detail: 'Community stories moderation', to: '/admin/memories' },
];

function readCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}');
  } catch {
    return {};
  }
}

/**
 * Manages AdminHeader quick-search, dropdown menus, outside-click dismissal, and sign-out.
 */
export function useAdminHeader() {
  useAdminTheme();
  const headerRef = useRef(null);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState('');
  const { user: authUser, isReportsManager } = useAuth();
  const user = authUser || readCurrentUser();

  const availablePages = useMemo(
    () => (isReportsManager ? REPORTS_MANAGER_PAGES : ADMIN_PAGES),
    [isReportsManager]
  );

  const results = useMemo(() => {
    const search = query.trim().toLowerCase();
    return search
      ? availablePages.filter((p) => `${p.label} ${p.detail}`.toLowerCase().includes(search)).slice(0, 6)
      : [];
  }, [query, availablePages]);

  const closeMenus = () => {
    setOpen('');
    setQuery('');
  };

  const toggleMenu = (menu) => setOpen((current) => (current === menu ? '' : menu));

  useEffect(() => {
    const closeOnOutsideClick = (e) => {
      if (!headerRef.current?.contains(e.target)) setOpen('');
    };
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') closeMenus();
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const signOut = async () => {
    try {
      await authApi.logout();
    } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const displayName = user.name || user.email || 'Administrator';
  const initials =
    displayName
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'A';

  return {
    headerRef, query, setQuery, open, setOpen,
    user, isReportsManager, results,
    displayName, initials, closeMenus, toggleMenu, signOut,
  };
}
