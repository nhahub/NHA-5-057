import clsx from 'clsx';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, ShieldCheck, User } from 'lucide-react';
import SignOutConfirmModal from '../SignOutConfirmModal';

// Maintenance & announcement banners rendered above the main navbar.
export function NavbarBanners({ platformSettings, isAdmin }) {
  return (
    <>
      {platformSettings?.maintenanceMode?.enabled && !isAdmin && (
        <div className="w-full bg-rose-600 px-4 py-2 text-center text-xs font-semibold text-white shadow-xs">
          ⚠️ {platformSettings.maintenanceMode.message || 'Scheduled platform maintenance is currently in progress.'}
        </div>
      )}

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
            <a href={platformSettings.announcementBanner.link} className="underline font-bold hover:opacity-90 inline-flex items-center gap-0.5">
              Details →
            </a>
          )}
        </div>
      )}
    </>
  );
}

// User avatar image / initial fallback used in desktop, mobile header, and drawer.
export function NavbarAvatar({ user, avatarError, onError, iconSize = 19, textClass = 'text-xs' }) {
  if (user?.image && !avatarError) {
    return (
      <img
        src={user.image}
        alt={user.name}
        referrerPolicy="no-referrer"
        onError={onError}
        className="w-full h-full rounded-full object-cover"
      />
    );
  }
  if (user?.name) {
    return <span className={`font-bold font-serif text-[#006375] ${textClass}`}>{user.name.charAt(0).toUpperCase()}</span>;
  }
  return <User size={iconSize} strokeWidth={1.8} />;
}

// Collapsible mobile navigation drawer.
export function NavbarMobileDrawer({
  navLinks,
  isAdmin,
  isReportsManager,
  token,
  user,
  avatarError,
  onAvatarError,
  onLinkClick,
  onClose,
  onLogout,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  return (
    <div className="lg:hidden bg-[#FFF9EE] border-b border-[#E7E2D7] px-6 py-4 space-y-3">
      {isAdmin && (
        <Link to="/admin" onClick={onClose} className="py-2 px-3 bg-[#936C17]/10 text-[#936C17] font-semibold text-sm rounded-xl flex items-center gap-2">
          <ShieldCheck size={16} /><span>Admin Portal</span>
        </Link>
      )}
      {isReportsManager && (
        <Link to="/admin" onClick={onClose} className="py-2 px-3 bg-[#936C17]/10 text-[#936C17] font-semibold text-sm rounded-xl flex items-center gap-2">
          <ShieldCheck size={16} /><span>Reports Portal</span>
        </Link>
      )}

      {navLinks.map((link) => (
        <Link
          key={link.label}
          to={link.href}
          onClick={(e) => {
            onLinkClick(link.href, e);
            onClose();
          }}
          className="block text-[15px] font-medium text-[#1D1C15] py-1.5 hover:text-[#006375]"
        >
          {link.label}
        </Link>
      ))}

      <div className="pt-2 border-t border-[#E7E2D7]">
        {token ? (
          <div className="flex items-center justify-between py-1.5">
            <Link to="/profile" onClick={onClose} className="text-[14px] font-semibold text-[#006375] flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#006375] text-white text-xs flex items-center justify-center font-bold overflow-hidden">
                <NavbarAvatar user={user} avatarError={avatarError} onError={onAvatarError} iconSize={13} textClass="text-xs text-white" />
              </span>
              <span>{user?.name || 'Voyager Profile'}</span>
            </Link>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <LogOut size={13} /><span>Sign Out</span>
            </button>
          </div>
        ) : (
          <Link to="/login" onClick={onClose} className="w-full py-2.5 bg-[#006375] text-white text-center text-sm font-semibold rounded-xl flex items-center justify-center shadow-xs">
            Log In
          </Link>
        )}
      </div>
      <SignOutConfirmModal
        isOpen={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onLogout();
          onClose();
        }}
      />
    </div>
  );
}
