import { Link } from 'react-router-dom';
import { ExternalLink, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  AUDIT_NAV,
  CORE_NAV,
  MODERATION_NAV,
  PLATFORM_NAV,
  REPORTS_MANAGER_NAV,
  SidebarNavItem,
} from './AdminSidebarNav';

// Collapsible admin portal sidebar navigation.
export default function AdminSidebar() {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useAdminTheme();
  const { isReportsManager, user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const closeMobile = () => setMobileOpen(false);

  const navGroups = isReportsManager
    ? [{ heading: 'Trust & Moderation', items: REPORTS_MANAGER_NAV }]
    : [
        { heading: 'Catalog & Insights', items: CORE_NAV },
        { heading: 'Trust & Moderation', items: MODERATION_NAV },
        { heading: 'Administration', items: PLATFORM_NAV },
        ...(isAdmin ? [{ heading: 'Security', items: AUDIT_NAV }] : []),
      ];

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open sidebar"
        aria-expanded={mobileOpen}
        aria-controls="admin-sidebar"
        className="lg:hidden fixed top-4 left-4 z-40 flex items-center justify-center w-11 h-11 rounded-xl bg-nile-navy text-papyrus-sand shadow-lg border border-white/15 hover:bg-nile-blue hover:text-white transition-colors"
      >
        <Menu size={22} />
      </button>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeMobile}
          className="lg:hidden fixed inset-0 z-40 bg-nile-navy/80 backdrop-blur-xs transition-opacity"
        />
      )}

      <aside
        id="admin-sidebar"
        aria-label="Admin sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col h-[100dvh] overflow-hidden bg-nile-navy border-r border-white/10 shadow-2xl lg:shadow-none transition-[width,transform] duration-250 ease-in-out w-64 lg:w-64 ${
          collapsed ? 'lg:!w-20' : ''
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="shrink-0 flex items-center justify-between min-h-[76px] px-4 border-b border-white/10">
          <Link
            to="/admin"
            onClick={closeMobile}
            aria-label="ECHO dashboard"
            title={collapsed ? 'Dashboard' : undefined}
            className={`flex min-w-0 items-center gap-3 ${collapsed ? 'lg:justify-center' : 'lg:justify-center'}`}
          >
            <span className={`${collapsed ? 'lg:flex' : 'hidden'} hidden size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-egyptian-gold to-amber-600 text-nile-navy shadow-md`}>
              <LayoutDashboard size={21} strokeWidth={2.1} aria-hidden="true" />
            </span>
            <div className={`${collapsed ? 'lg:hidden' : ''} min-w-0 flex items-center justify-center`}>
              {isReportsManager ? (
                <span className="text-white text-2xl font-bold not-italic">Support</span>
              ) : (
                <span aria-label="ECHO" className="font-serif text-[28px] font-bold italic tracking-wider leading-none select-none">
                  <span className="text-papyrus-sand">EC</span>
                  <span className="text-egyptian-gold">HO</span>
                </span>
              )}
            </div>
          </Link>

          <button type="button" onClick={closeMobile} aria-label="Close sidebar" className="lg:hidden shrink-0 p-2 rounded-lg text-papyrus-sand/80 hover:bg-white/10 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-4 space-y-4 [scrollbar-width:thin] [scrollbar-color:rgba(214,168,79,0.3)_transparent]">
          {navGroups.map((group, idx) => (
            <div key={group.heading} className={`space-y-1 ${idx > 0 ? 'pt-2' : ''}`}>
              <p className={`px-3 text-[10px] font-bold uppercase tracking-wider text-papyrus-sand/50 ${collapsed ? 'lg:hidden' : ''}`}>
                {group.heading}
              </p>
              {group.items.map((item) => (
                <SidebarNavItem key={item.label} item={item} collapsed={collapsed} onSelect={closeMobile} />
              ))}
            </div>
          ))}
        </nav>

        <div className="shrink-0 p-3 border-t border-white/10 bg-nile-navy/95 space-y-1">
          <a
            href="/home" target="_blank" rel="noopener noreferrer"
            title={collapsed ? 'View public website' : undefined}
            className={`flex items-center gap-3 min-h-[42px] px-3.5 py-2 rounded-xl text-papyrus-sand/80 hover:bg-white/10 hover:text-white transition-colors text-sm font-medium ${collapsed ? 'lg:justify-center lg:px-2' : ''}`}
          >
            <ExternalLink size={18} className="shrink-0 text-egyptian-gold" />
            <span className={`${collapsed ? 'lg:hidden' : ''} truncate`}>Public Website</span>
          </a>

          <button
            type="button" onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex items-center justify-center gap-3 w-full min-h-[42px] px-3.5 py-2 rounded-xl text-papyrus-sand/70 hover:bg-white/10 hover:text-white transition-colors text-sm font-medium"
          >
            {collapsed ? <PanelLeftOpen size={19} /> : <><PanelLeftClose size={19} /><span className="truncate">Collapse Menu</span></>}
          </button>
        </div>
      </aside>
    </>
  );
}
