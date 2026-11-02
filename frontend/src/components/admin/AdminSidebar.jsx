import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  Images,
  Map,
  Users,
  Tags,
  Flag,
  ShieldCheck,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from 'lucide-react';
import { useAdminTheme } from '../../context/AdminThemeContext';

const navItems = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Experiences', to: '/admin/experiences', icon: Landmark },
  { label: 'Memories', to: '/admin/memories', icon: Images, count: 24 },
  { label: 'Trips', to: '/admin/trips', icon: Map },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Categories', to: '/admin/categories', icon: Tags },
  { label: 'Reports', to: '/admin/reports', icon: Flag },
];

export default function AdminSidebar() {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useAdminTheme();

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-[10px] bg-sidebar p-2 text-white lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </button>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-scrim lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation overlay"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar px-[18px] py-[30px] text-sidebar-text transition-all duration-200 ${
          collapsed ? 'w-[84px]' : 'w-[228px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="absolute right-3 top-3 lg:hidden"
          aria-label="Close navigation"
        >
          <X />
        </button>
        <div className={collapsed ? 'px-0 text-center' : 'px-3.5'}>
          <p className="text-[25px] leading-normal font-extrabold text-white">
            {collapsed ? 'E' : 'ECHO Egypt'}
          </p>
          {!collapsed && (
            <p className="text-[10px] tracking-wide">EXPERIENCE OPERATIONS</p>
          )}
        </div>
        {!collapsed && (
          <div className="mt-7 flex items-center gap-2.5 rounded-[10px] bg-sidebar-active p-3">
            <ShieldCheck className="size-[18px] text-egyptian-gold" />
            <div>
              <p className="text-xs font-bold text-white">Admin workspace</p>
              <p className="text-[10px]">Illustrative environment</p>
            </div>
          </div>
        )}
        <nav className="mt-7 space-y-1.5">
          {navItems.map(({ label, to, icon: Icon, count, end }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              title={label}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex h-[46px] items-center gap-3 rounded-[10px] px-3.5 text-[13px] ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-sidebar-active font-bold text-white'
                    : 'hover:bg-sidebar-active/50'
                }`
              }
            >
              <Icon className="size-[18px] shrink-0" strokeWidth={1.8} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && count && (
                <span className="rounded-md bg-egyptian-gold px-1.5 py-0.5 text-[10px] font-bold text-nile-navy">
                  {count}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-4 px-1 text-xs">
          <a href="/" className="flex items-center gap-2.5">
            <ExternalLink className="size-[18px] shrink-0" />
            {!collapsed && 'View tourist website'}
          </a>
          <button
            type="button"
            className="flex items-center gap-2.5"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-[18px]" />
            ) : (
              <PanelLeftClose className="size-[18px]" />
            )}
            {!collapsed && 'Collapse sidebar'}
          </button>
          {!collapsed && (
            <p className="text-[10px]">ECHO Egypt · Administration</p>
          )}
        </div>
      </aside>
    </>
  );
}
