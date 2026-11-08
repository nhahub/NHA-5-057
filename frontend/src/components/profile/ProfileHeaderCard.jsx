import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, AlertCircle, Edit3, LogOut } from 'lucide-react';

const ProfileHeaderCard = ({
  user,
  handleLogout,
}) => {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-24 sm:-mt-28 relative z-20 mb-4">
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#EFE8DA] shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        
        {/* Left: Avatar & Info */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6 flex-1">
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0 bg-[#006375] text-white flex items-center justify-center text-3xl font-serif">
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{user.name.charAt(0).toUpperCase()}</span>
            )}
            {/* White Badge Pill at Avatar Base */}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-md bg-white/95 backdrop-blur-xs shadow-xs text-[9px] font-bold text-[#006375] tracking-wider uppercase">
              ACTIVE
            </div>
          </div>

          <div className="space-y-2 flex-1">
            {/* Name & Badge Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-[28px] font-bold text-[#1D1C15] tracking-tight">
                {user.name}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5EFE6] text-[#446271] text-xs font-medium rounded-full border border-[#EAE3D5]">
                <span className="w-2 h-2 rounded-full bg-[#006375]"></span>
                <span>{user.role}</span>
              </span>
            </div>

            {/* Bio (Dynamic: Text if entered, or Alert Message if not yet entered) */}
            {user.bio ? (
              <p className="text-xs sm:text-sm text-[#446271] max-w-2xl leading-relaxed">
                {user.bio}
              </p>
            ) : (
              <div className="py-2 px-3.5 bg-[#FFF9EE] border border-dashed border-[#936C17]/40 rounded-xl inline-flex items-center gap-2 text-xs text-[#765400]">
                <AlertCircle size={14} className="text-[#936C17] shrink-0" />
                <span>No bio added yet • Please add your bio from Edit Profile</span>
                <Link
                  to="/profile/edit"
                  className="font-semibold text-[#006375] hover:underline underline-offset-2 ml-1"
                >
                  + Add Bio
                </Link>
              </div>
            )}

            {/* Metadata Row: Location & Joined */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#765400] pt-1">
              <div className="flex items-center gap-1.5">
                <MapPin size={14} className="text-[#006375]" />
                {user.location ? (
                  <span className="text-[#446271]">{user.location}</span>
                ) : (
                  <Link
                    to="/profile/edit"
                    className="text-[#936C17] hover:text-[#765400] hover:underline underline-offset-2 italic font-medium inline-flex items-center gap-1"
                  >
                    <span>Location not specified • Add Location</span>
                  </Link>
                )}
              </div>
              <span className="text-[#BEC8CC]">•</span>
              <div className="flex items-center gap-1.5 text-[#765400]">
                <Calendar size={14} className="text-[#936C17]" />
                <span>{user.joined}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 self-stretch sm:self-auto shrink-0">
          {/* 1. Edit Profile */}
          <Link
            to="/profile/edit"
            className="flex-1 sm:flex-none px-4 sm:px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Edit3 size={15} />
            <span>Edit Profile</span>
          </Link>

          {/* 2. Sign Out Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="w-10 h-10 bg-[#F5EFE6] hover:bg-red-50 hover:text-red-600 text-[#446271] hover:border-red-200 rounded-xl border border-[#E7E2D7] shadow-xs transition-all inline-flex items-center justify-center cursor-pointer shrink-0"
            title="Sign Out"
          >
            <LogOut size={16} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default ProfileHeaderCard;

