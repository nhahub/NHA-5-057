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
} from 'lucide-react';

import { useAdminTheme } from '../../context/AdminThemeContext';

const navItems = [
  {
    label: 'Dashboard',
    to: '/admin',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Experiences',
    to: '/admin/experiences',
    icon: Landmark,
  },
  {
    label: 'Memories',
    to: '/admin/memories',
    icon: Images,
  },
  {
    label: 'Trips',
    to: '/admin/trips',
    icon: Map,
  },
  {
    label: 'Users',
    to: '/admin/users',
    icon: Users,
  },
  {
    label: 'Categories',
    to: '/admin/categories',
    icon: Tags,
  },
  {
    label: 'Reports',
    to: '/admin/reports',
    icon: Flag,
  },
];

export default function AdminSidebar() {
  const {
    collapsed,
    setCollapsed,
    mobileOpen,
    setMobileOpen,
  } = useAdminTheme();

  const renderNavItem = ({
    label,
    to,
    icon: Icon,
    count,
    end,
  }) => (
    <NavLink
      key={label}
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      onClick={() => setMobileOpen(false)}
        className={({ isActive }) => `
        group relative flex items-center gap-3
        min-h-[44px] px-3 py-2.5
        rounded-lg transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-egyptian-gold

        ${isActive
          ? 'bg-sidebar-active text-white'
          : 'text-sidebar-text hover:bg-white/10 hover:text-white'
        }

        ${collapsed ? 'lg:justify-center lg:px-2' : ''}
      `}
    >
      <Icon
        size={19}
        strokeWidth={1.8}
        className="shrink-0"
      />

      <span
        className={`
          flex-1 min-w-0 text-sm font-medium truncate
          ${collapsed ? 'lg:hidden' : ''}
        `}
      >
        {label}
      </span>

      {count && (
        <span
          className={`
            shrink-0 px-2 py-0.5 rounded-full
            text-[11px] font-semibold
            bg-egyptian-gold/15 text-egyptian-gold
            ${collapsed ? 'lg:hidden' : ''}
          `}
        >
          {count}
        </span>
      )}

      {collapsed && (
        <span
          className="
            hidden lg:block
            absolute left-full ml-3
            px-2.5 py-1.5
            rounded-md
            bg-gray-900 text-white
            text-xs whitespace-nowrap
            opacity-0 invisible
            group-hover:opacity-100
            group-hover:visible
            transition-all duration-200
            z-[100]
            pointer-events-none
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
        aria-hidden={mobileOpen}
        tabIndex={mobileOpen ? -1 : 0}
        className="
          lg:hidden fixed top-4 left-4 z-40
          flex items-center justify-center
          w-10 h-10 rounded-lg
          bg-sidebar text-white
          shadow-lg border border-white/10
          hover:bg-sidebar-active
          transition-colors
        "
      >
        <Menu size={21} />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setMobileOpen(false)}
          className="
            lg:hidden fixed inset-0 z-40
            bg-black/60 backdrop-blur-[2px]
          "
        />
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        aria-label="Admin sidebar"
        className={`
          fixed inset-y-0 left-0 z-50
          flex flex-col
          h-[100dvh]
          overflow-hidden
          bg-sidebar
          border-r border-line
          shadow-xl lg:shadow-none
          transition-[width,transform] duration-300 ease-in-out

          w-[260px]
          lg:w-[228px]

          ${collapsed ? 'lg:!w-[84px]' : ''}

            ${mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
          }
        `}
      >
        {/* Sidebar Header */}
        <div
          className="
            shrink-0 flex items-center
            justify-between gap-3
            min-h-[76px] px-4
            border-b border-line
          "
        >
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={`
              flex items-center gap-3 min-w-0
              ${collapsed ? 'lg:justify-center' : ''}
            `}
          >
            <div className={`${collapsed ? 'lg:hidden' : ''} flex flex-col items-center justify-center text-center min-w-0`}>
              <h2 className="text-white font-bold text-base leading-tight">
                ECHO Egypt
              </h2>

              <p className="text-sidebar-text text-xs mt-1">
                Admin Dashboard
              </p>
            </div>
          </Link>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="
              lg:hidden shrink-0
              p-2 rounded-lg
              text-sidebar-text
              hover:bg-white/10 hover:text-white
            "
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation - Independently Scrollable */}
        <nav
          aria-label="Admin navigation"
          className="
            flex-1 min-h-0
            overflow-y-auto overflow-x-hidden
            overscroll-contain
            px-3 py-5
            space-y-1.5

            [scrollbar-width:thin]
            [scrollbar-color:rgba(255,255,255,0.2)_transparent]
          "
        >
          {/* Main Navigation */}
          <p
            className={`
              px-3 mb-3
              text-[10px] font-bold
              uppercase tracking-[1.5px]
              text-sidebar-text/60
              ${collapsed ? 'lg:hidden' : ''}
            `}
          >
            Main Menu
          </p>

          {navItems.map(renderNavItem)}

          {/* Configuration */}
          <div className="pt-6">
            <p
              className={`
                px-3 mb-3
                text-[10px] font-bold
                uppercase tracking-[1.5px]
                text-sidebar-text/60
                ${collapsed ? 'lg:hidden' : ''}
              `}
            >
              Configuration
            </p>

            {renderNavItem({
              label: 'Settings',
              to: '/admin/settings',
              icon: Settings,
            })}
          </div>
        </nav>

        {/* Sidebar Footer - Fixed */}
        <div
          className="
            shrink-0 p-3
            border-t border-line
            bg-sidebar
          "
        >
          {/* Visit Website */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title={collapsed ? 'View tourist website' : undefined}
            className={`
              flex items-center gap-3
              min-h-[44px] px-3 py-2.5
              rounded-lg
              text-sidebar-text
              hover:bg-white/10 hover:text-white
              transition-colors

              ${collapsed ? 'lg:justify-center lg:px-2' : ''}
            `}
          >
            <ExternalLink size={18} className="shrink-0" />

            <span className={`${collapsed ? 'lg:hidden' : ''} text-sm font-medium`}>
              View Website
            </span>
          </a>

          {/* Collapse Button */}
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="
              hidden lg:flex
              items-center justify-center gap-3
              w-full min-h-[44px] mt-2 px-3
              rounded-lg
              text-sidebar-text
              hover:bg-white/10 hover:text-white
              transition-colors
            "
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <>
                <PanelLeftClose size={19} />

                <span className="text-sm font-medium">
                  Collapse Sidebar
                </span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
