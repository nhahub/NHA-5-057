import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  Images,
  Map,
  Users,
  Tags,
  Flag,
  Settings,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Compass,
  ClipboardList,
} from 'lucide-react';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { useAuth } from '../../context/AuthContext';

const coreNav = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Experiences', to: '/admin/experiences', icon: Landmark },
  { label: 'Categories', to: '/admin/categories', icon: Tags },
];

const moderationNav = [
  { label: 'Memories', to: '/admin/memories', icon: Images },
  { label: 'Reports', to: '/admin/reports', icon: Flag },
];

const platformNav = [
  { label: 'Trips', to: '/admin/trips', icon: Map },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

const auditNav = [
  { label: 'Audit Log', to: '/admin/audit', icon: ClipboardList },
];

const reportsManagerNav = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Reports Queue', to: '/admin/reports', icon: Flag },
  { label: 'Memories', to: '/admin/memories', icon: Images },
];

export default function AdminSidebar() {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useAdminTheme();
  const { isReportsManager, user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const renderNavItem = ({ label, to, icon: Icon, end, badge }) => (
    <NavLink
      key={label}
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      onClick={() => setMobileOpen(false)}
      className={({ isActive }) => `
        group relative flex items-center gap-3.5
        min-h-[44px] px-3.5 py-2.5
        rounded-xl font-medium text-sm
        transition-all duration-200
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-egyptian-gold

        ${isActive
          ? 'bg-nile-blue text-white shadow-sm font-semibold'
          : 'text-papyrus-sand/80 hover:bg-white/10 hover:text-white'
        }

        ${collapsed ? 'lg:justify-center lg:px-2' : ''}
      `}
    >
      <Icon
        size={20}
        strokeWidth={1.9}
        className="shrink-0 transition-transform duration-200 group-hover:scale-105"
      />

      <span className={`flex-1 min-w-0 truncate ${collapsed ? 'lg:hidden' : ''}`}>
        {label}
      </span>

      {badge && (
        <span
          className={`
            shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold
            bg-egyptian-gold text-nile-navy shadow-xs
            ${collapsed ? 'lg:hidden' : ''}
          `}
        >
          {badge}
        </span>
      )}

      {collapsed && (
        <span
          className="
            hidden lg:block
            absolute left-full ml-3
            px-3 py-1.5
            rounded-lg shadow-lg
            bg-nile-navy border border-white/15 text-white
            text-xs font-semibold whitespace-nowrap
            opacity-0 invisible
            group-hover:opacity-100 group-hover:visible
            transition-all duration-150
            z-[100] pointer-events-none
          "
        >
          {label}
        </span>
      )}
    </NavLink>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open sidebar"
        aria-expanded={mobileOpen}
        aria-controls="admin-sidebar"
        className="
          lg:hidden fixed top-4 left-4 z-40
          flex items-center justify-center
          w-11 h-11 rounded-xl
          bg-nile-navy text-papyrus-sand
          shadow-lg border border-white/15
          hover:bg-nile-blue hover:text-white
          transition-colors
        "
      >
        <Menu size={22} />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setMobileOpen(false)}
          className="
            lg:hidden fixed inset-0 z-40
            bg-nile-navy/80 backdrop-blur-xs
            transition-opacity
          "
        />
      )}

      {/* Sidebar Panel */}
      <aside
        id="admin-sidebar"
        aria-label="Admin sidebar"
        className={`
          fixed inset-y-0 left-0 z-50
          flex flex-col
          h-[100dvh]
          overflow-hidden
          bg-nile-navy
          border-r border-white/10
          shadow-2xl lg:shadow-none
          transition-[width,transform] duration-250 ease-in-out

          w-64
          lg:w-64

          ${collapsed ? 'lg:!w-20' : ''}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Header / Brand Emblem */}
        <div className="shrink-0 flex items-center justify-between min-h-[76px] px-4 border-b border-white/10">
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 min-w-0 ${collapsed ? 'lg:justify-center' : ''}`}
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-egyptian-gold to-amber-600 text-nile-navy shadow-md">
              <Compass size={22} strokeWidth={2.2} />
            </div>

            <div className={`${collapsed ? 'lg:hidden' : ''} flex flex-col min-w-0`}>
              <h2 className="font-serif text-lg font-bold tracking-tight text-white leading-none">
                ECHO <span className="text-egyptian-gold font-normal italic">Egypt</span>
              </h2>
              <span className="mt-1 text-[11px] font-semibold tracking-wider uppercase text-papyrus-sand/70">
                {isReportsManager ? 'Trust & Safety' : 'Admin Portal'}
              </span>
            </div>
          </Link>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden shrink-0 p-2 rounded-lg text-papyrus-sand/80 hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation - Grouped & Independently Scrollable */}
        <nav
          aria-label="Admin navigation"
          className="
            flex-1 min-h-0
            overflow-y-auto overflow-x-hidden
            overscroll-contain
            px-3 py-4 space-y-4
            [scrollbar-width:thin]
            [scrollbar-color:rgba(214,168,79,0.3)_transparent]
          "
        >
          {isReportsManager ? (
            <div className="space-y-1">
              <p className={`px-3 text-[10px] font-bold uppercase tracking-wider text-papyrus-sand/50 ${collapsed ? 'lg:hidden' : ''}`}>
                Trust & Moderation
              </p>
              {reportsManagerNav.map(renderNavItem)}
            </div>
          ) : (
            <>
              {/* Group 1: Core Operations */}
              <div className="space-y-1">
                <p className={`px-3 text-[10px] font-bold uppercase tracking-wider text-papyrus-sand/50 ${collapsed ? 'lg:hidden' : ''}`}>
                  Catalog & Insights
                </p>
                {coreNav.map(renderNavItem)}
              </div>

              {/* Group 2: Community & Moderation */}
              <div className="space-y-1 pt-2">
                <p className={`px-3 text-[10px] font-bold uppercase tracking-wider text-papyrus-sand/50 ${collapsed ? 'lg:hidden' : ''}`}>
                  Trust & Moderation
                </p>
                {moderationNav.map(renderNavItem)}
              </div>

              {/* Group 3: Platform Management */}
              <div className="space-y-1 pt-2">
                <p className={`px-3 text-[10px] font-bold uppercase tracking-wider text-papyrus-sand/50 ${collapsed ? 'lg:hidden' : ''}`}>
                  Administration
                </p>
                {platformNav.map(renderNavItem)}
              </div>

              {/* Group 4: Audit (admin only) */}
              {isAdmin && (
                <div className="space-y-1 pt-2">
                  <p className={`px-3 text-[10px] font-bold uppercase tracking-wider text-papyrus-sand/50 ${collapsed ? 'lg:hidden' : ''}`}>
                    Security
                  </p>
                  {auditNav.map(renderNavItem)}
                </div>
              )}
            </>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="shrink-0 p-3 border-t border-white/10 bg-nile-navy/95 space-y-1">
          {/* Visit Website Link */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title={collapsed ? 'View public website' : undefined}
            className={`
              flex items-center gap-3
              min-h-[42px] px-3.5 py-2
              rounded-xl text-papyrus-sand/80
              hover:bg-white/10 hover:text-white
              transition-colors text-sm font-medium
              ${collapsed ? 'lg:justify-center lg:px-2' : ''}
            `}
          >
            <ExternalLink size={18} className="shrink-0 text-egyptian-gold" />
            <span className={`${collapsed ? 'lg:hidden' : ''} truncate`}>
              Public Website
            </span>
          </a>

          {/* Collapse/Expand Toggle */}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="
              hidden lg:flex
              items-center justify-center gap-3
              w-full min-h-[42px] px-3.5 py-2
              rounded-xl text-papyrus-sand/70
              hover:bg-white/10 hover:text-white
              transition-colors text-sm font-medium
            "
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <>
                <PanelLeftClose size={19} />
                <span className="truncate">Collapse Menu</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
