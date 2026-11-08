import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function AuthLayout({
  children,
  eyebrow = 'FROM MEMORY TO EXPERIENCE',
  title = 'Welcome to ECHO Egypt',
  subtitle = 'Sign in to save your stories, or create an account to find your Travel DNA.',
}) {
  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans text-[#1D1C15] selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12 bg-[#FFF9EE]">
        {/* Editorial Header */}
        <div className="text-center mb-6 max-w-xl">
          <div className="inline-flex items-center gap-2 mb-1.5">
            <span className="w-5 h-[1.5px] bg-[#765400]" />
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-[#765400] uppercase">
              {eyebrow}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif text-[#1D1C15] tracking-tight mb-1.5">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-[#3E484C] max-w-md mx-auto leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Auth Content Card */}
        <div className="w-full max-w-[480px] bg-[#FFF9EE] rounded-2xl sm:rounded-[22px] shadow-[0_10px_35px_rgba(29,28,21,0.06)] p-5 sm:p-7 border border-[#EFE8DA]">
          {children || <Outlet />}
        </div>
      </main>

      <Footer />
    </div>
  );
}

