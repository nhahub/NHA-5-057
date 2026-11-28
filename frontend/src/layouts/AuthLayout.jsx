import React from 'react';
import { Link, Outlet } from 'react-router-dom';

export default function AuthLayout({
  children,
  eyebrow = 'FROM MEMORY TO EXPERIENCE',
  title = 'Welcome to ECHO Egypt',
  subtitle = 'Sign in to save your stories, or create an account to find your Travel DNA.',
}) {
  return (
    <div className="min-h-screen bg-[#FFF9EE] grid grid-cols-1 lg:grid-cols-2 font-sans text-[#1D1C15] selection:bg-[#006375] selection:text-white">
      {/* Left Editorial Panel with Pyramids Backdrop */}
      <aside className="relative hidden lg:flex flex-col justify-between p-12 xl:p-16 overflow-hidden bg-[#1D1C15] shadow-[12px_0_36px_rgba(29,28,21,0.22)]">
        <img
          src="/hero-pyramids.jpg"
          alt="Pyramids of Giza, Egypt"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#12110C]/92 via-[#1D1C15]/58 to-[#12110C]/65 shadow-[inset_0_0_100px_rgba(12,11,8,0.7),inset_-24px_0_48px_rgba(12,11,8,0.45)]" />

        <div className="relative z-10">
          <Link
            to="/home"
            className="text-[34px] font-serif italic font-bold tracking-wider hover:opacity-90 transition-opacity inline-flex items-center select-none"
          >
            <span className="text-[#FFF9EE]">EC</span>
            <span className="text-[#D6A84F]">HO</span>
          </Link>
        </div>

        <div className="relative z-10 space-y-4 max-w-xl">
          <span className="block text-[11px] font-bold tracking-[0.2em] text-[#D6A84F] uppercase">
            {eyebrow}
          </span>
          <h2 className="text-3xl xl:text-[40px] font-serif font-bold text-[#FFF9EE] leading-[1.18] tracking-tight">
            Egypt told through living oral histories and authentic local hosts.
          </h2>
          <p className="text-sm xl:text-[15px] text-[#F5EFE6]/90 leading-relaxed max-w-lg">
            Save your stories, discover your Travel DNA, and turn real traveler memories into personalized journeys.
          </p>
        </div>

        <div className="relative z-10 text-xs font-medium text-[#E7E2D7]/85 tracking-wide">
          Siwa Oasis • Aswan • Old Cairo • Dahab
        </div>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="flex flex-col items-center justify-center px-5 py-10 sm:px-10 lg:px-14 bg-[#FFF9EE]">
        {/* Mobile Brand Header */}
        <div className="lg:hidden mb-6 text-center">
          <Link
            to="/home"
            className="text-3xl font-serif italic font-bold tracking-wider inline-flex items-center select-none"
          >
            <span className="text-[#1D1C15]">EC</span>
            <span className="text-[#B47B10]">HO</span>
          </Link>
        </div>

        <div className="w-full max-w-[480px] bg-[#FFFDF9] rounded-[24px] shadow-[0_12px_40px_rgba(29,28,21,0.06)] p-6 sm:p-9 border border-[#E7E2D7]">
          <div className="mb-5 space-y-1.5">
            <span className="block text-[11px] font-bold tracking-[0.18em] text-[#936C17] uppercase">
              {eyebrow}
            </span>
            <h1 className="text-2xl sm:text-[28px] font-serif font-bold text-[#1D1C15] tracking-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-[13px] text-[#446271] leading-relaxed">
              {subtitle}
            </p>
          </div>

          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}

