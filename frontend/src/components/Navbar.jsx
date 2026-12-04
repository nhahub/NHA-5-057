import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, Flag, Menu, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { savedManager } from '../services/savedManager';
import { useMaintenance } from '../maintenance/maintenanceContext';
import { NavbarAvatar, NavbarBanners, NavbarMobileDrawer } from './NavbarParts';

const NAV_LINKS = [
  { label: 'Home', href: '/home' },
  { label: 'Experiences', href: '/experiences' },
  { label: 'Places', href: '/stays-and-places' },
  { label: 'Memories', href: '/memories' },
  { label: 'Trips', href: '/trips' },
  { label: 'AI Curator', href: '/ai-curator', icon: Sparkles },
];

const MOBILE_LINKS = [
  ...NAV_LINKS,
  { label: 'Reports', href: '/reports' },
];

// Primary sticky site navigation bar with announcement banners, desktop pill nav, and mobile drawer.
export default function Navbar() {
  const [mobileMenuPath, setMobileMenuPath] = useState(null);
  const [savedCount, setSavedCount] = useState(() => savedManager.getTotalCount());
  const [failedAvatarSrc, setFailedAvatarSrc] = useState(null);
  const { platformSettings } = useMaintenance();
  const location = useLocation();
  const { user, token, isAdmin, isReportsManager, logout } = useAuth();

  const avatarError = Boolean(user?.image && failedAvatarSrc === user.image);
  const mobileMenuOpen = mobileMenuPath === location.pathname;
  const setMobileMenuOpen = (open) => setMobileMenuPath(open ? location.pathname : null);

  useEffect(() => {
    const handleSavedChange = () => setSavedCount(savedManager.getTotalCount());
    window.addEventListener('echo:saved-changed', handleSavedChange);
    return () => window.removeEventListener('echo:saved-changed', handleSavedChange);
  }, []);

  const isNavActive = (href) =>
    location.pathname === href || (href !== '/home' && location.pathname.startsWith(`${href}/`));

  const handleLinkClick = (href, e) => {
    if (href.startsWith('/home#') && (location.pathname === '/' || location.pathname === '/home')) {
      e.preventDefault();
      document.getElementById(href.replace('/home#', ''))?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="w-full bg-[#FFF9EE]/95 backdrop-blur-md border-b border-[#E7E2D7] sticky top-0 z-50">
      <NavbarBanners platformSettings={platformSettings} isAdmin={isAdmin} />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-[72px] flex items-center justify-between gap-4">
        <Link to="/home" className="text-3xl sm:text-[32px] font-serif italic font-bold tracking-wider hover:opacity-90 transition-opacity inline-flex items-center select-none shrink-0">
          <span className="text-[#1D1C15]">EC</span>
          <span className="text-[#765400]">HO</span>
        </Link>

        {/* Centered Pill Navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center bg-[#F4EDE0] border border-[#E7E2D7]/90 rounded-full p-1 gap-0.5 shadow-2xs">
          {NAV_LINKS.map((link) => {
            const active = isNavActive(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                to={link.href}
                onClick={(e) => handleLinkClick(link.href, e)}
                className={`px-3.5 xl:px-4 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-white text-[#006375] font-semibold shadow-xs'
                    : 'text-[#3E484C] hover:text-[#1D1C15] hover:bg-white/50'
                }`}
              >
                {Icon && <Icon size={13} className={active ? 'text-[#006375]' : 'text-[#765400]'} />}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Actions */}
        <div className="hidden lg:flex items-center gap-1.5 shrink-0">
          {isAdmin && (
            <Link
              to="/admin"
              className="mr-1 px-3 py-1.5 bg-[#765400]/10 hover:bg-[#765400] text-[#765400] hover:text-white border border-[#765400]/25 text-xs font-semibold rounded-full transition-all inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ShieldCheck size={14} /><span>Admin</span>
            </Link>
          )}
          {isReportsManager && (
            <Link
              to="/admin"
              className="mr-1 px-3 py-1.5 bg-[#765400]/10 hover:bg-[#765400] text-[#765400] hover:text-white border border-[#765400]/25 text-xs font-semibold rounded-full transition-all inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ShieldCheck size={14} /><span>Moderation</span>
            </Link>
          )}

          <Link
            to="/reports"
            aria-label="Traveler Reports"
            title="Traveler Reports"
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isNavActive('/reports')
                ? 'bg-[#006375]/10 text-[#006375]'
                : 'text-[#3E484C] hover:text-[#006375] hover:bg-[#F5EFE6]'
            }`}
          >
            <Flag size={18} strokeWidth={1.8} />
          </Link>

          <Link
            to="/saved"
            aria-label="Saved Collection"
            title="Saved Collection"
            className={`p-2 rounded-full transition-colors cursor-pointer relative ${
              location.pathname === '/saved'
                ? 'bg-[#006375]/10 text-[#006375]'
                : 'text-[#3E484C] hover:text-[#006375] hover:bg-[#F5EFE6]'
            }`}
          >
            <Bookmark size={18} strokeWidth={1.8} className={location.pathname === '/saved' ? 'fill-[#006375] text-[#006375]' : ''} />
            {savedCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#765400] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {savedCount > 9 ? '9+' : savedCount}
              </span>
            )}
          </Link>

          {token ? (
            <Link
              to="/profile"
              aria-label="User Profile"
              title={`My Profile (${user?.name || 'Voyager'})`}
              className={`ml-1 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer border shadow-2xs relative ${
                location.pathname === '/profile'
                  ? 'bg-[#006375] text-white border-[#006375] shadow-xs'
                  : 'bg-[#F5EFE6] text-[#1D1C15] border-[#E7E2D7] hover:border-[#006375] hover:text-[#006375] hover:bg-white'
              }`}
            >
              <NavbarAvatar user={user} avatarError={avatarError} onError={() => setFailedAvatarSrc(user?.image || null)} iconSize={17} />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
            </Link>
          ) : (
            <Link to="/login" className="ml-1 px-5 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-[13px] font-semibold rounded-full shadow-2xs transition-all active:scale-95">
              Log In
            </Link>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2">
          {isAdmin && <Link to="/admin" className="px-2.5 py-1 bg-[#765400]/10 text-[#765400] border border-[#765400]/25 text-[11px] font-bold rounded-full">Admin</Link>}
          {isReportsManager && <Link to="/admin" className="px-2.5 py-1 bg-[#765400]/10 text-[#765400] border border-[#765400]/25 text-[11px] font-bold rounded-full">Mod</Link>}
          <Link to="/saved" aria-label="Saved Collection" className="text-[#1D1C15] p-1.5 relative">
            <Bookmark size={19} strokeWidth={1.8} className={location.pathname === '/saved' ? 'fill-[#006375] text-[#006375]' : ''} />
            {savedCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-[#765400] text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                {savedCount > 9 ? '9+' : savedCount}
              </span>
            )}
          </Link>
          {token ? (
            <Link to="/profile" aria-label="Profile" className={`w-8 h-8 rounded-full flex items-center justify-center border text-xs overflow-hidden ${location.pathname === '/profile' ? 'bg-[#006375] text-white border-[#006375]' : 'bg-[#F5EFE6] text-[#1D1C15] border-[#E7E2D7]'}`}>
              <NavbarAvatar user={user} avatarError={avatarError} onError={() => setFailedAvatarSrc(user?.image || null)} iconSize={15} textClass="text-[11px]" />
            </Link>
          ) : (
            <Link to="/login" className="px-3.5 py-1.5 bg-[#006375] text-white text-xs font-semibold rounded-full">Log In</Link>
          )}
          <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-[#1D1C15] p-1.5 cursor-pointer" aria-label="Toggle navigation">
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <NavbarMobileDrawer
          navLinks={MOBILE_LINKS}
          isAdmin={isAdmin}
          isReportsManager={isReportsManager}
          token={token}
          user={user}
          avatarError={avatarError}
          onAvatarError={() => setFailedAvatarSrc(user?.image || null)}
          onLinkClick={handleLinkClick}
          onClose={() => setMobileMenuOpen(false)}
          onLogout={logout}
        />
      )}
    </header>
  );
}
