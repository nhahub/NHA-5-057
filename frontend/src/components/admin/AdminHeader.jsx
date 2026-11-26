import { Bell, ChevronDown, LayoutDashboard, LogOut, Search, Settings, ShieldAlert, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdminHeader } from '../../hooks/admin/useAdminHeader';

/**
 * Sticky admin portal header with quick page search, notifications popover, and profile menu.
 */
export default function AdminHeader() {
  const h = useAdminHeader();

  return (
    <header ref={h.headerRef} className="sticky top-0 z-30 flex h-18 min-w-0 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className={`absolute top-full left-3 right-3 z-50 h-11 items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 shadow-xl sm:static sm:z-auto sm:flex sm:h-10 sm:w-[380px] sm:max-w-[40vw] sm:shrink-0 sm:border sm:border-line sm:bg-surface sm:shadow-none ${h.open === 'search' ? 'flex' : 'hidden sm:flex'}`}>
        <Search aria-hidden="true" className="size-4 shrink-0 text-muted" />
        <input
          value={h.query}
          onChange={(e) => h.setQuery(e.target.value)}
          onFocus={() => h.setOpen('search')}
          onKeyDown={(e) => { if (e.key === 'Escape') h.closeMenus(); }}
          placeholder="Search admin pages, catalogs, settings…"
          aria-label="Search admin pages"
          className="min-w-0 flex-1 bg-transparent text-xs text-ink placeholder:text-muted outline-none"
        />
        {h.open === 'search' && h.query.trim() && (
          <div className="absolute top-full right-0 left-0 z-50 mt-2 max-h-72 overflow-y-auto rounded-xl border border-line bg-white p-2 shadow-2xl">
            {h.results.length ? (
              h.results.map((result) => (
                <Link key={result.to} to={result.to} onClick={h.closeMenus} className="flex items-center justify-between gap-3 rounded-lg p-3 text-xs hover:bg-surface">
                  <span className="font-semibold text-ink">{result.label}</span>
                  <span className="text-[11px] text-muted">{result.detail}</span>
                </Link>
              ))
            ) : (
              <p className="px-3 py-4 text-xs text-muted">No matching admin pages found.</p>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-4">
        <button type="button" onClick={() => h.toggleMenu('search')} aria-label={h.open === 'search' ? 'Close search' : 'Open search'} className="rounded-xl p-2 text-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-nile-blue sm:hidden">
          <Search className="size-4.5" />
        </button>

        <div className="relative">
          <button type="button" onClick={() => h.toggleMenu('notifications')} className="relative rounded-xl p-2 text-ink transition hover:bg-surface" aria-label="Admin notifications" aria-expanded={h.open === 'notifications'}>
            <Bell className="size-4.5 text-muted hover:text-ink" />
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-egyptian-gold animate-pulse" />
          </button>

          {h.open === 'notifications' && (
            <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-line bg-white p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-line pb-2.5">
                <p className="text-xs font-bold text-ink flex items-center gap-2">
                  <ShieldAlert className="size-4 text-egyptian-gold" />Trust & Safety Center
                </p>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">Active</span>
              </div>
              <p className="mt-2.5 text-xs leading-5 text-muted">Review community reports, flagged memories, and active platform notices.</p>
              <div className="mt-3 flex gap-2">
                <Link to="/admin/reports" onClick={h.closeMenus} className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg bg-nile-blue px-3 text-xs font-semibold text-white shadow-xs hover:bg-nile-blue/90">Reports Queue</Link>
                <Link to="/admin/memories" onClick={h.closeMenus} className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-cream">Memories</Link>
              </div>
            </div>
          )}
        </div>

        <span className="hidden h-6 w-px bg-line sm:block" />

        <div className="relative">
          <button type="button" onClick={() => h.toggleMenu('profile')} className="flex items-center gap-2.5 rounded-xl p-1 text-left transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-nile-blue" aria-expanded={h.open === 'profile'} aria-label="Administrator profile menu">
            <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-nile-navy to-nile-blue text-xs font-bold text-egyptian-gold shadow-xs">{h.initials}</span>
            <div className="hidden sm:block">
              <span className="block max-w-32 truncate text-xs font-bold text-ink">{h.displayName}</span>
              <span className="block text-[10px] font-semibold text-egyptian-gold">{h.isReportsManager ? 'Reports Manager' : 'Administrator'}</span>
            </div>
            <ChevronDown className={`size-3.5 text-muted transition-transform duration-200 ${h.open === 'profile' ? 'rotate-180' : ''}`} />
          </button>

          {h.open === 'profile' && (
            <div className="absolute top-full right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-2xl">
              <div className="border-b border-line px-3 py-2.5">
                <p className="truncate text-xs font-bold text-ink">{h.displayName}</p>
                <p className="mt-0.5 text-[10px] text-muted">{h.user.email || (h.isReportsManager ? 'Reports Manager' : 'Admin Account')}</p>
              </div>
              <div className="space-y-1 py-1.5">
                <Link onClick={h.closeMenus} to="/admin" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-surface">
                  <LayoutDashboard className="size-4 text-nile-blue" />{h.isReportsManager ? 'Support Dashboard' : 'Dashboard Overview'}
                </Link>
                {h.isReportsManager ? (
                  <Link onClick={h.closeMenus} to="/admin/reports" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-surface">
                    <ShieldAlert className="size-4 text-nile-blue" />Reports Queue
                  </Link>
                ) : (
                  <>
                    <Link onClick={h.closeMenus} to="/admin/users" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-surface">
                      <Users className="size-4 text-nile-blue" />Manage Users
                    </Link>
                    <Link onClick={h.closeMenus} to="/admin/settings" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-surface">
                      <Settings className="size-4 text-nile-blue" />Platform Settings
                    </Link>
                  </>
                )}
              </div>
              <div className="border-t border-line pt-1.5">
                <button type="button" onClick={h.signOut} className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-danger hover:bg-danger-bg transition-colors">
                  <LogOut className="size-4" />Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
