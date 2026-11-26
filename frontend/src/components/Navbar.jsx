import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { savedManager } from '../services/savedManager';
import { settingsApi } from '../services/api';
import { NavbarAvatar, NavbarBanners, NavbarMobileDrawer } from './navbar/NavbarParts';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Experiences', href: '/experiences' },
  { label: 'Memories', href: '/memories' },
  { label: 'Trips', href: '/trips' },
  { label: 'AI Curator', href: '/ai-curator' },
  { label: 'Reports', href: '/reports' },
];

/**
 * Primary sticky site navigation bar with announcement banners, desktop links, and mobile drawer.
 */
export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedCount, setSavedCount] = useState(() => savedManager.getTotalCount());
  const [avatarError, setAvatarError] = useState(false);
  const [platformSettings, setPlatformSettings] = useState(null);
  const location = useLocation();
  const { user, token, isAdmin, isReportsManager, logout } = useAuth();

  useEffect(() => {
    setAvatarError(false);
  }, [user?.image]);

  useEffect(() => {
    let isMounted = true;
    settingsApi.getPublic().then((res) => { if (isMounted && res?.data) setPlatformSettings(res.data); }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const handleSavedChange = () => setSavedCount(savedManager.getTotalCount());
    window.addEventListener('echo:saved-changed', handleSavedChange);
    return () => window.removeEventListener('echo:saved-changed', handleSavedChange);
  }, []);

  const handleLinkClick = (href, e) => {
    if (href.startsWith('/#') && (location.pathname === '/' || location.pathname === '/home')) {
      e.preventDefault();
      document.getElementById(href.replace('/#', ''))?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="w-full bg-[#FFF9EE] border-b border-[#E7E2D7] sticky top-0 z-50">
      <NavbarBanners platformSettings={platformSettings} isAdmin={isAdmin} />

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 h-[72px] flex items-center justify-between relative">
        <Link to="/" className="text-3xl sm:text-[34px] font-serif italic font-bold tracking-wider hover:opacity-90 transition-all inline-flex items-center select-none">
          <span className="text-[#1D1C15]">EC</span>
          <span className="text-[#B47B10]">HO</span>
        </Link>

        <nav className="hidden lg:flex flex-1 items-center justify-center gap-5 xl:gap-8 px-4">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={(e) => handleLinkClick(link.href, e)}
              className={`text-[14px] font-medium whitespace-nowrap transition-colors ${
                location.pathname === link.href ? 'text-[#006375] font-semibold' : 'text-[#1D1C15] hover:text-[#006375]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {isAdmin && (
            <Link to="/admin" className="px-3.5 py-1.5 bg-[#936C17] hover:bg-[#765400] text-white text-xs font-semibold rounded-full shadow-2xs transition-all inline-flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck size={14} /><span>Admin Portal</span>
            </Link>
          )}
          {isReportsManager && (
            <Link to="/admin" className="px-3.5 py-1.5 bg-[#936C17] hover:bg-[#765400] text-white text-xs font-semibold rounded-full shadow-2xs transition-all inline-flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck size={14} /><span>Reports Portal</span>
            </Link>
          )}

          <Link to="/saved" aria-label="Saved Collection" title="Saved Collection" className="text-[#1D1C15] hover:text-[#006375] transition-colors p-2 rounded-full hover:bg-[#F5EFE6] cursor-pointer relative">
            <Bookmark size={20} strokeWidth={1.8} className={location.pathname === '/saved' ? 'fill-[#006375] text-[#006375]' : ''} />
            {savedCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#936C17] text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-in fade-in zoom-in">
                {savedCount > 9 ? '9+' : savedCount}
              </span>
            )}
          </Link>

          {token ? (
            <Link
              to="/profile" aria-label="User Profile" title={`My Profile (${user?.name || 'Voyager'})`}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer border shadow-2xs relative ${
                location.pathname === '/profile' ? 'bg-[#006375] text-white border-[#006375] shadow-xs' : 'bg-[#F5EFE6] text-[#1D1C15] border-[#E7E2D7] hover:border-[#006375] hover:text-[#006375] hover:bg-white'
              }`}
            >
              <NavbarAvatar user={user} avatarError={avatarError} onError={() => setAvatarError(true)} />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
            </Link>
          ) : (
            <Link to="/login" className="px-5 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-[13px] font-semibold rounded-full shadow-2xs transition-all active:scale-95">
              Log In
            </Link>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2.5">
          {isAdmin && <Link to="/admin" className="px-2.5 py-1 bg-[#936C17] text-white text-[11px] font-bold rounded-md">Admin</Link>}
          {isReportsManager && <Link to="/admin" className="px-2.5 py-1 bg-[#936C17] text-white text-[11px] font-bold rounded-md">Reports</Link>}
          <Link to="/saved" aria-label="Saved Collection" className="text-[#1D1C15] p-1.5 relative">
            <Bookmark size={19} strokeWidth={1.8} className={location.pathname === '/saved' ? 'fill-[#006375] text-[#006375]' : ''} />
            {savedCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-[#936C17] text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                {savedCount > 9 ? '9+' : savedCount}
              </span>
            )}
          </Link>
          {token ? (
            <Link to="/profile" aria-label="Profile" className={`w-8 h-8 rounded-full flex items-center justify-center border text-xs overflow-hidden ${location.pathname === '/profile' ? 'bg-[#006375] text-white border-[#006375]' : 'bg-[#F5EFE6] text-[#1D1C15] border-[#E7E2D7]'}`}>
              <NavbarAvatar user={user} avatarError={avatarError} onError={() => setAvatarError(true)} iconSize={15} textClass="text-[11px]" />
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
          navLinks={NAV_LINKS}
          isAdmin={isAdmin}
          isReportsManager={isReportsManager}
          token={token}
          user={user}
          avatarError={avatarError}
          onAvatarError={() => setAvatarError(true)}
          onLinkClick={handleLinkClick}
          onClose={() => setMobileMenuOpen(false)}
          onLogout={logout}
        />
      )}
    </header>
  );
}
