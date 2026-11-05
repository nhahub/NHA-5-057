const clsx = (...classes) => classes.filter(Boolean).join(' ');
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Bookmark, Bell, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Discover', href: '/discover' },
    { label: 'Experiences', href: '/experiences' },
    { label: 'Memories', href: '/memories' },
    { label: 'Map', href: '/map' },
    { label: 'Community', href: '/community' },
  ];

  return (
    <header className="w-full bg-[#FFF9EE] border-b border-[#E7E2D7] sticky top-0 z-50">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 h-[72px] flex items-center justify-between">
        
        {/* Left: ECHO Brand Logo */}
        <div className="flex items-center gap-10">
          <Link 
            to="/" 
            className="text-2xl font-serif font-bold tracking-widest text-[#1D1C15] hover:opacity-90 transition-opacity"
          >
            ECHO
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="text-[14px] font-medium text-[#1D1C15] hover:text-[#006375] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Actions, Icons & Buttons */}
        <div className="hidden md:flex items-center gap-5">
          {/* Action Icons */}
          <button 
            type="button" 
            aria-label="Search"
            className="text-[#1D1C15] hover:text-[#006375] transition-colors p-1.5 cursor-pointer"
          >
            <Search size={18} strokeWidth={1.8} />
          </button>

          <button 
            type="button" 
            aria-label="Bookmarks"
            className="text-[#1D1C15] hover:text-[#006375] transition-colors p-1.5 cursor-pointer"
          >
            <Bookmark size={18} strokeWidth={1.8} />
          </button>

          <button 
            type="button" 
            aria-label="Notifications"
            className="text-[#1D1C15] hover:text-[#006375] transition-colors p-1.5 relative cursor-pointer"
          >
            <Bell size={18} strokeWidth={1.8} />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#765400] rounded-full"></span>
          </button>

          {/* Divider */}
          <div className="w-[1px] h-4 bg-[#E7E2D7] mx-1"></div>

          {/* Login Link */}
          <Link
            to="/login"
            className="text-[14px] font-medium text-[#1D1C15] hover:text-[#006375] transition-colors px-2"
          >
            Login
          </Link>

          {/* Start Exploring Teal Button */}
          <Link
            to="/experiences"
            className="bg-[#006375] hover:bg-[#004f5e] text-white text-[13px] font-medium px-5 py-2.5 rounded-full transition-all shadow-xs inline-flex items-center justify-center cursor-pointer"
          >
            Start Exploring
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-3">
          <Link
            to="/login"
            className="bg-[#006375] text-white text-xs font-medium px-3.5 py-1.5 rounded-full"
          >
            Login
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-[#1D1C15] p-2"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFF9EE] border-b border-[#E7E2D7] px-6 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-[15px] font-medium text-[#1D1C15] py-1.5"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#E7E2D7] flex items-center justify-between">
            <span className="text-sm font-medium text-[#1D1C15]">Start Exploring</span>
            <Link
              to="/experiences"
              onClick={() => setMobileMenuOpen(false)}
              className="bg-[#006375] text-white text-xs font-semibold px-4 py-2 rounded-full"
            >
              Explore Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
