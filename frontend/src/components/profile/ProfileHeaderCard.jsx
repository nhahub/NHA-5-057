import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, AlertCircle, Edit3, LogOut, ShieldCheck } from 'lucide-react';
import SignOutConfirmModal from '../modals/SignOutConfirmModal';

const ProfileHeaderCard = ({ user = {}, handleLogout }) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const {
    name = '',
    image = null,
    role = 'Verified Slow Voyager',
    isAdmin = false,
    isReporter = false,
    isStaff = false,
    bio = '',
    location = '',
    joined = 'Nov 2026',
  } = user;

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [image]);

  const initial = name ? name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-24 sm:-mt-28 relative z-20 mb-4">
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#EFE8DA] shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6 flex-1">
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0 bg-[#006375] text-white flex items-center justify-center text-3xl font-serif">
            {image && !imgError ? (
              <img
                src={image}
                alt={name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initial}</span>
            )}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-md bg-white/95 shadow-xs text-[9px] font-bold text-[#006375] tracking-wider uppercase">
              ACTIVE
            </div>
          </div>

          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-[28px] font-bold text-[#1D1C15] tracking-tight">{name}</h1>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${
                isAdmin || isReporter || isStaff
                  ? 'bg-[#765400]/10 text-[#765400] border-[#765400]/30'
                  : 'bg-[#F5EFE6] text-[#3E484C] border-[#EAE3D5]'
              }`}>
                <span className={`w-2 h-2 rounded-full ${isAdmin || isReporter || isStaff ? 'bg-[#765400]' : 'bg-[#006375]'}`} />
                <span>{role}</span>
              </span>
            </div>

            {bio ? (
              <p className="text-xs sm:text-sm text-[#3E484C] max-w-2xl leading-relaxed">{bio}</p>
            ) : (
              <div className="py-2 px-3.5 bg-[#FFF9EE] border border-dashed border-[#765400]/40 rounded-xl inline-flex items-center gap-2 text-xs text-[#765400]">
                <AlertCircle size={14} className="text-[#765400] shrink-0" />
                <span>No bio added yet • Please add your bio from Edit Profile</span>
                <Link to="/profile/edit" className="font-semibold text-[#006375] hover:underline underline-offset-2 ml-1">
                  + Add Bio
                </Link>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#765400] pt-1">
              <div className="flex items-center gap-1.5">
                <MapPin size={14} className="text-[#006375]" />
                {location ? (
                  <span className="text-[#3E484C]">{location}</span>
                ) : (
                  <Link to="/profile/edit" className="text-[#765400] hover:underline underline-offset-2 italic">
                    Location not specified • Add Location
                  </Link>
                )}
              </div>
              <span className="text-[#BEC8CC]">•</span>
              <div className="flex items-center gap-1.5 text-[#765400]">
                <Calendar size={14} className="text-[#765400]" />
                <span>{joined}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 self-stretch sm:self-auto shrink-0 flex-wrap">
          {(isAdmin || isReporter || isStaff) && (
            <Link
              to="/admin"
              className="flex-1 sm:flex-none px-4 sm:px-5 py-2.5 bg-[#765400] hover:bg-[#765400] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck size={16} />
              <span>{isReporter ? 'Reporter Portal' : 'Admin Portal'}</span>
            </Link>
          )}
          <Link
            to="/profile/edit"
            className="flex-1 sm:flex-none px-4 sm:px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Edit3 size={15} />
            <span>Edit Profile</span>
          </Link>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="w-10 h-10 bg-[#F5EFE6] hover:bg-red-50 hover:text-red-600 text-[#3E484C] hover:border-red-200 rounded-xl border border-[#E7E2D7] shadow-xs transition-all inline-flex items-center justify-center cursor-pointer shrink-0"
            title="Sign Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
      <SignOutConfirmModal
        isOpen={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          handleLogout();
        }}
      />
    </div>
  );
};

export default ProfileHeaderCard;
