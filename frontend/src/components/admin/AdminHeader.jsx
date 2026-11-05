import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, ChevronDown, LayoutDashboard, LogOut, Moon, Search, Settings, Sun, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { authApi } from '../../services/api';

const adminPages = [
  { label: 'Dashboard', detail: 'Overview', to: '/admin' },
  { label: 'Experiences', detail: 'Catalog', to: '/admin/experiences' },
  { label: 'Memories', detail: 'Community records', to: '/admin/memories' },
  { label: 'Trips', detail: 'Saved itineraries', to: '/admin/trips' },
  { label: 'Users', detail: 'Accounts', to: '/admin/users' },
  { label: 'Categories', detail: 'Experience options', to: '/admin/categories' },
  { label: 'Reports', detail: 'Not connected', to: '/admin/reports' },
  { label: 'Settings', detail: 'Not connected', to: '/admin/settings' },
];

function readCurrentUser() {
  try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; }
}

export default function AdminHeader() {
  const { dark, setDark } = useAdminTheme();
  const headerRef = useRef(null);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState('');
  const [user] = useState(readCurrentUser);
  const results = useMemo(() => {
    const search = query.trim().toLowerCase();
    return search ? adminPages.filter((page) => `${page.label} ${page.detail}`.toLowerCase().includes(search)).slice(0, 6) : [];
  }, [query]);

  const closeMenus = () => { setOpen(''); setQuery(''); };
  const toggleMenu = (menu) => setOpen((current) => current === menu ? '' : menu);

  useEffect(() => {
    const closeOnOutsideClick = (event) => { if (!headerRef.current?.contains(event.target)) setOpen(''); };
    const closeOnEscape = (event) => { if (event.key === 'Escape') closeMenus(); };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const signOut = async () => {
    try { await authApi.logout(); } catch { /* Local token removal still ends this browser session. */ }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const displayName = user.name || user.email || 'Administrator';
  const initials = displayName.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'A';

  return (
    <header ref={headerRef} className="relative z-30 flex h-20 min-w-0 items-center justify-between border-b border-line bg-white px-3 pl-16 dark:border-white/10 dark:bg-[#0f3a48] sm:px-5 lg:px-8">
      <div className={`absolute top-full left-3 right-3 z-50 h-11 items-center gap-2.5 rounded-[10px] border border-line bg-white px-3 shadow-lg sm:static sm:z-auto sm:flex sm:h-10 sm:w-[390px] sm:max-w-[40vw] sm:shrink-0 sm:border-0 sm:bg-surface sm:shadow-none dark:border-white/10 dark:bg-nile-navy ${open === 'search' ? 'flex' : 'hidden sm:flex'}`}>
        <Search aria-hidden="true" className="size-4 shrink-0 text-muted" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => setOpen('search')} onKeyDown={(event) => { if (event.key === 'Escape') closeMenus(); }} placeholder="Search admin pages…" aria-label="Search admin pages" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted" />
        {open === 'search' && query.trim() && (
          <div className="absolute top-full right-3 left-3 z-50 mt-2 max-h-72 overflow-y-auto rounded-xl border border-line bg-white p-2 shadow-xl sm:right-auto sm:left-0 sm:w-full dark:border-white/10 dark:bg-nile-navy">
            {results.length ? results.map((result) => (
              <Link key={result.to} to={result.to} onClick={closeMenus} className="flex items-center justify-between gap-3 rounded-lg p-3 text-xs hover:bg-surface dark:text-warm-cream dark:hover:bg-white/10">
                <span className="font-semibold">{result.label}</span><span className="text-muted">{result.detail}</span>
              </Link>
            )) : <p className="px-3 py-4 text-xs text-muted">No matching admin pages.</p>}
          </div>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3 lg:gap-5">
        <button type="button" onClick={() => toggleMenu('search')} aria-label={open === 'search' ? 'Close search' : 'Open search'} aria-expanded={open === 'search'} className="rounded-lg p-2 text-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-nile-blue sm:hidden dark:text-warm-cream"><Search className="size-4" /></button>
        <div className="flex items-center gap-1 rounded-lg bg-surface p-1.5 dark:bg-nile-navy">
          <button type="button" onClick={() => setDark(false)} className={`rounded-md p-1.5 transition ${!dark ? 'bg-white text-nile-blue shadow-sm' : 'text-muted hover:text-white'}`} aria-label="Light mode" aria-pressed={!dark}><Sun className="size-4" /></button>
          <button type="button" onClick={() => setDark(true)} className={`rounded-md p-1.5 transition ${dark ? 'bg-nile-blue text-egyptian-gold' : 'text-muted hover:text-nile-blue'}`} aria-label="Dark mode" aria-pressed={dark}><Moon className="size-4" /></button>
        </div>
        <div className="relative">
          <button type="button" onClick={() => toggleMenu('notifications')} className="rounded-lg p-2 text-ink transition hover:bg-surface dark:text-warm-cream dark:hover:bg-white/10" aria-label="Admin notifications" aria-expanded={open === 'notifications'}><Bell className="size-4" /></button>
          {open === 'notifications' && <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-line bg-white p-4 shadow-xl dark:border-white/10 dark:bg-nile-navy"><p className="text-xs font-bold dark:text-warm-cream">Notifications</p><p className="mt-2 text-xs leading-5 text-muted">The backend does not currently expose a notifications or reports API.</p><Link to="/admin/reports" onClick={closeMenus} className="mt-3 inline-flex min-h-10 items-center text-xs font-bold text-nile-blue">View reports page</Link></div>}
        </div>
        <span className="hidden h-7 w-px bg-line sm:block dark:bg-white/10" />
        <button type="button" onClick={() => toggleMenu('profile')} className="flex items-center gap-2 text-left" aria-expanded={open === 'profile'} aria-label="Administrator profile menu">
          <span className="flex size-[34px] items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-nile-blue">{initials}</span>
          <span className="hidden sm:block"><span className="block max-w-36 truncate text-xs font-bold dark:text-warm-cream">{displayName}</span><span className="block text-[10px] text-muted">Administrator</span></span>
          <ChevronDown className={`size-3.5 text-muted transition-transform ${open === 'profile' ? 'rotate-180' : ''}`} />
        </button>
        {open === 'profile' && <div className="absolute top-16 right-4 z-50 w-56 overflow-hidden rounded-xl border border-line bg-white p-2 shadow-xl dark:border-white/10 dark:bg-nile-navy">
          <div className="border-b border-line px-3 py-3 dark:border-white/10"><p className="truncate text-xs font-bold dark:text-warm-cream">{displayName}</p><p className="mt-1 text-[10px] text-muted">Administrator account</p></div>
          <div className="space-y-1 py-2"><Link onClick={closeMenus} to="/admin" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs hover:bg-surface dark:text-warm-cream dark:hover:bg-white/10"><LayoutDashboard className="size-4 text-muted" />Admin Dashboard</Link><Link onClick={closeMenus} to="/admin/users" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs hover:bg-surface dark:text-warm-cream dark:hover:bg-white/10"><Users className="size-4 text-muted" />Manage Users</Link><Link onClick={closeMenus} to="/admin/settings" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs hover:bg-surface dark:text-warm-cream dark:hover:bg-white/10"><Settings className="size-4 text-muted" />Settings</Link></div>
          <div className="border-t border-line pt-2 dark:border-white/10"><button type="button" onClick={signOut} className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"><LogOut className="size-4" />Sign out</button></div>
        </div>}
      </div>
    </header>
  );
}
