import { NavLink } from 'react-router-dom';
import {
  ClipboardList,
  Flag,
  Images,
  Landmark,
  LayoutDashboard,
  Map,
  MessageSquare,
  Settings,
  Tags,
  Users,
} from 'lucide-react';

export const CORE_NAV = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Experiences', to: '/admin/experiences', icon: Landmark },
  { label: 'Categories', to: '/admin/categories', icon: Tags },
];

export const MODERATION_NAV = [
  { label: 'Memories', to: '/admin/memories', icon: Images },
  { label: 'Reports', to: '/admin/reports', icon: Flag },
  { label: 'Support Inbox', to: '/admin/support', icon: MessageSquare },
];

export const PLATFORM_NAV = [
  { label: 'Trips', to: '/admin/trips', icon: Map },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export const AUDIT_NAV = [{ label: 'Audit Log', to: '/admin/audit', icon: ClipboardList }];

export const REPORTS_MANAGER_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Reports Queue', to: '/admin/reports', icon: Flag },
  { label: 'Support Inbox', to: '/admin/support', icon: MessageSquare },
  { label: 'Memories', to: '/admin/memories', icon: Images },
];

// Single sidebar navigation item with collapsed tooltip support.
export function SidebarNavItem({ item, collapsed, onSelect }) {
  const { label, to, icon: Icon, end, badge } = item;

  return (
    <NavLink
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      onClick={onSelect}
      className={({ isActive }) =>
        `group relative flex items-center gap-3.5 min-h-[44px] px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-egyptian-gold ${
          isActive ? 'bg-nile-blue text-white shadow-sm font-semibold' : 'text-papyrus-sand/80 hover:bg-white/10 hover:text-white'
        } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`
      }
    >
      <Icon size={20} strokeWidth={1.9} className="shrink-0 transition-transform duration-200 group-hover:scale-105" />
      <span className={`flex-1 min-w-0 truncate ${collapsed ? 'lg:hidden' : ''}`}>{label}</span>
      {badge && (
        <span className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold bg-egyptian-gold text-nile-navy shadow-xs ${collapsed ? 'lg:hidden' : ''}`}>
          {badge}
        </span>
      )}
      {collapsed && (
        <span className="hidden lg:block absolute left-full ml-3 px-3 py-1.5 rounded-lg shadow-lg bg-nile-navy border border-white/15 text-white text-xs font-semibold whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-[100] pointer-events-none">
          {label}
        </span>
      )}
    </NavLink>
  );
}
