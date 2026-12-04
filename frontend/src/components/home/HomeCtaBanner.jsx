import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const HomeCtaBanner = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  return (
    <section className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
      <div className="bg-[#F5EFE6] rounded-2xl border border-[#E7E2D7] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-xs">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-white text-[#765400] flex items-center justify-center shrink-0 shadow-2xs border border-[#E7E2D7]">
            <Sparkles size={22} />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#1D1C15]">
              Traveled through Egypt recently?
            </h3>
            <p className="text-xs sm:text-sm text-[#3E484C]">
              Leave your imprint. Your quiet memory can fund local hosts and guide fellow wanderers.
            </p>
          </div>
        </div>

        <Link
          to={token ? "/profile" : "/login"}
          className="px-6 py-3 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all shrink-0 cursor-pointer"
        >
          {token ? "Share in Your Archive" : "Join & Share Memory"}
        </Link>
      </div>
    </section>
  );
};

export default HomeCtaBanner;

