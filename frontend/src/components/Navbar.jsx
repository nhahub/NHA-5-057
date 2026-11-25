import { useState, useEffect } from 'react';
import clsx from 'clsx';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, User, Menu, X, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { savedManager } from '../services/savedManager';
import { settingsApi } from '../services/api';

const Navbar = () => {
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
    settingsApi
      .getPublic()
      .then((res) => {
        if (isMounted && res?.data) {
          setPlatformSettings(res.data);
        }
      })
      .catch(() => {
        // Safe fallback if server is starting
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleSavedChange = () => {
      setSavedCount(savedManager.getTotalCount());
    };
    window.addEventListener('echo:saved-changed', handleSavedChange);
    return () => window.removeEventListener('echo:saved-changed', handleSavedChange);
  }, []);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Experiences', href: '/experiences' },
    { label: 'Memories', href: '/memories' },
    { label: 'Trips', href: '/trips' },
    { label: 'AI Curator', href: '/ai-curator' },
    { label: 'Reports', href: '/reports' },
  ];

  const handleLinkClick = (href, e) => {
    if (href.startsWith('/#')) {
      const targetId = href.replace('/#', '');
      if (location.pathname === '/' || location.pathname === '/home') {
        e.preventDefault();
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  };

  return (
    <header className="w-full bg-[#FFF9EE] border-b border-[#E7E2D7] sticky top-0 z-50">
      {/* Maintenance Mode Public Notification */}
      {platformSettings?.maintenanceMode?.enabled && !isAdmin && (
        <div className="w-full bg-rose-600 px-4 py-2 text-center text-xs font-semibold text-white shadow-xs">
          ⚠️ {platformSettings.maintenanceMode.message || 'Scheduled platform maintenance is currently in progress.'}
        </div>
      )}

      {/* Dynamic Announcement Banner */}
      {platformSettings?.announcementBanner?.enabled && platformSettings?.announcementBanner?.text && (
        <div
          className={clsx(
            'w-full px-4 py-2 text-center text-xs font-semibold transition-colors flex items-center justify-center gap-2',
            platformSettings.announcementBanner.type === 'warning' && 'bg-[#D6A84F] text-[#0B2D3A]',
            platformSettings.announcementBanner.type === 'promotion' && 'bg-[#4F7654] text-white',
            (!platformSettings.announcementBanner.type || platformSettings.announcementBanner.type === 'info') &&
            'bg-[#147D92] text-white'
          )}
        >
          <span>{platformSettings.announcementBanner.text}</span>
          {platformSettings.announcementBanner.link && (
            <a
              href={platformSettings.announcementBanner.link}
              className="underline font-bold hover:opacity-90 inline-flex items-center gap-0.5"
            >
              Details →
            </a>
          )}
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 h-[72px] flex items-center justify-between relative">

        {/* Left: ECHO Brand Logo */}
        <div className="flex items-center">
          <Link
            to="/"
            className="text-3xl sm:text-[34px] font-serif italic font-bold tracking-wider hover:opacity-90 transition-all inline-flex items-center select-none"
          >
            <span className="text-[#1D1C15]">EC</span>
            <span className="text-[#B47B10]">HO</span>
          </Link>
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center justify-center gap-8 absolute left-1/2 -translate-x-1/2">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={(e) => handleLinkClick(link.href, e)}
              className={`text-[14px] font-medium transition-colors ${location.pathname === link.href
                ? 'text-[#006375] font-semibold'
                : 'text-[#1D1C15] hover:text-[#006375]'
                }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: Admin / Reports Portal + Saved Icon + Profile Icon */}
        <div className="hidden md:flex items-center gap-3.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="px-3.5 py-1.5 bg-[#936C17] hover:bg-[#765400] text-white text-xs font-semibold rounded-full shadow-2xs transition-all inline-flex items-center gap-1.5"
            >
              <ShieldCheck size={14} />
              <span>Admin Portal</span>
            </Link>
          )}

          {isReportsManager && (
            <Link
              to="/admin"
              className="px-3.5 py-1.5 bg-[#936C17] hover:bg-[#765400] text-white text-xs font-semibold rounded-full shadow-2xs transition-all inline-flex items-center gap-1.5"
            >
              <ShieldCheck size={14} />
              <span>Reports Portal</span>
            </Link>
          )}

          {/* Saved / Bookmarks Icon */}
          <Link
            to="/saved"
            aria-label="Saved Collection"
            title="Saved Collection"
            className="text-[#1D1C15] hover:text-[#006375] transition-colors p-2 rounded-full hover:bg-[#F5EFE6] cursor-pointer relative"
          >
            <Bookmark size={20} strokeWidth={1.8} className={location.pathname === '/saved' ? 'fill-[#006375] text-[#006375]' : ''} />
            {savedCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#936C17] text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-in fade-in zoom-in">
                {savedCount > 9 ? '9+' : savedCount}
              </span>
            )}
          </Link>

          {/* Profile / Log In */}
          {token ? (
            <Link
              to="/profile"
              aria-label="User Profile"
              title={`My Profile (${user?.name || 'Voyager'})`}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer border shadow-2xs relative ${
                location.pathname === '/profile'
                  ? "bg-[#006375] text-white border-[#006375] shadow-xs"
                  : "bg-[#F5EFE6] text-[#1D1C15] border-[#E7E2D7] hover:border-[#006375] hover:text-[#006375] hover:bg-white"
              }`}
            >
              {user?.image && !avatarError ? (
                <img
                  src={user.image}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : user?.name ? (
                <span className="font-bold text-xs font-serif text-[#006375]">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <User size={19} strokeWidth={1.8} />
              )}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
            </Link>
          ) : (
            <Link
              to="/login"
              className="px-5 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-[13px] font-semibold rounded-full shadow-2xs transition-all active:scale-95"
            >
              Log In
            </Link>
          )}
        </div>

        {/* Mobile Header Actions */}
        <div className="flex md:hidden items-center gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="px-2.5 py-1 bg-[#936C17] text-white text-[11px] font-bold rounded-md"
            >
              Admin
            </Link>
          )}
          {isReportsManager && (
            <Link
              to="/admin"
              className="px-2.5 py-1 bg-[#936C17] text-white text-[11px] font-bold rounded-md"
            >
              Reports
            </Link>
          )}

          <Link
            to="/saved"
            aria-label="Saved Collection"
            className="text-[#1D1C15] p-1.5 relative"
          >
            <Bookmark size={19} strokeWidth={1.8} className={location.pathname === '/saved' ? 'fill-[#006375] text-[#006375]' : ''} />
            {savedCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-[#936C17] text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                {savedCount > 9 ? '9+' : savedCount}
              </span>
            )}
          </Link>

          {token ? (
            <Link
              to="/profile"
              aria-label="Profile"
              className={`w-8 h-8 rounded-full flex items-center justify-center border text-xs overflow-hidden ${
                location.pathname === '/profile'
                  ? "bg-[#006375] text-white border-[#006375]"
                  : "bg-[#F5EFE6] text-[#1D1C15] border-[#E7E2D7]"
              }`}
            >
              {user?.image && !avatarError ? (
                <img
                  src={user.image}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : user?.name ? (
                <span className="font-bold text-[11px] text-[#006375]">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <User size={15} strokeWidth={1.8} />
              )}
            </Link>
          ) : (
            <Link
              to="/login"
              className="px-3.5 py-1.5 bg-[#006375] text-white text-xs font-semibold rounded-full"
            >
              Log In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-[#1D1C15] p-1.5 cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFF9EE] border-b border-[#E7E2D7] px-6 py-4 space-y-3">
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 bg-[#936C17]/10 text-[#936C17] font-semibold text-sm rounded-xl flex items-center gap-2"
            >
              <ShieldCheck size={16} />
              <span>Admin Portal</span>
            </Link>
          )}

          {isReportsManager && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 bg-[#936C17]/10 text-[#936C17] font-semibold text-sm rounded-xl flex items-center gap-2"
            >
              <ShieldCheck size={16} />
              <span>Reports Portal</span>
            </Link>
          )}

          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={(e) => {
                handleLinkClick(link.href, e);
                setMobileMenuOpen(false);
              }}
              className="block text-[15px] font-medium text-[#1D1C15] py-1.5 hover:text-[#006375]"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-[#E7E2D7]">
            {token ? (
              <div className="flex items-center justify-between py-1.5">
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[14px] font-semibold text-[#006375] flex items-center gap-2"
                >
                    <span className="w-6 h-6 rounded-full bg-[#006375] text-white text-xs flex items-center justify-center font-bold overflow-hidden">
                      {user?.image && !avatarError ? (
                        <img
                          src={user.image}
                          alt={user.name}
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        user?.name ? user.name[0].toUpperCase() : 'U'
                      )}
                    </span>
                    <span>{user?.name || 'Voyager Profile'}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <LogOut size={13} />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 bg-[#006375] text-white text-center text-sm font-semibold rounded-xl flex items-center justify-center shadow-xs"
              >
                Log In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
