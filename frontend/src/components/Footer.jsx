import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="w-full bg-[#1D1C15] text-[#A39E93] pt-8 sm:pt-10 pb-6 border-t border-[#2A2923]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-8 border-b border-[#2C2A24] pb-6 sm:grid-cols-2 sm:pb-8 lg:grid-cols-4 xl:grid-cols-6">
          
          {/* Column 1: Brand & About (Spans 2 columns on desktop) */}
          <div className="flex flex-col items-center space-y-2.5 text-center sm:col-span-2 lg:col-span-2">
            <Link 
              to="/home"
              className="inline-block group focus:outline-hidden" 
              title="ECHO Egypt Home"
            >
              <div className="relative">
                {/* Subtle luxury ambient halo behind the golden emblem */}
                <div className="absolute inset-0 bg-[#C89B3C]/15 blur-lg rounded-full scale-75 group-hover:bg-[#C89B3C]/25 transition-all duration-700 pointer-events-none" />
                <img
                  src="/echo-logo.svg"
                  alt="ECHO Egypt"
                  className="relative h-16 sm:h-18 w-auto object-contain mx-auto drop-shadow-[0_4px_16px_rgba(200,155,60,0.25)] group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              </div>
            </Link>

            {/* Tagline with refined letter-spacing and golden accent divider */}
            <div className="flex flex-col items-center gap-1.5 pt-0.5">
              <span className="text-[10px] sm:text-[10.5px] font-semibold tracking-[0.2em] text-[#C89B3C] uppercase font-sans">
                Experience Egypt Through Real Memories
              </span>
              <div className="h-px w-12 bg-gradient-to-r from-transparent via-[#C89B3C]/60 to-transparent" />
            </div>

            {/* Curated Editorial Description */}
            <p className="text-[11.5px] text-[#9A958A] leading-[1.65] max-w-[300px] mx-auto font-sans">
              Discover Egypt through real memories, meaningful experiences, and stories from travelers who lived them.
            </p>
          </div>

          {/* Column 2: EXPLORE */}
          <div className="space-y-2.5 lg:pt-2">
            <h4 className="text-[11px] font-semibold text-[#C89B3C] tracking-wider uppercase">
              EXPLORE
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/home#curated-experiences" className="hover:text-white transition-colors">
                  Curated Experiences
                </a>
              </li>
              <li>
                <a href="/home#traveler-stories" className="hover:text-white transition-colors">
                  Traveler Stories
                </a>
              </li>
              <li>
                <Link to="/home" className="hover:text-white transition-colors">
                  Home Journal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: VOYAGER DOSSIER */}
          <div className="space-y-2.5 lg:pt-2">
            <h4 className="text-[11px] font-semibold text-[#C89B3C] tracking-wider uppercase">
              VOYAGER DOSSIER
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/profile/edit" className="hover:text-white transition-colors">
                  Edit Profile
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: PRESERVATION */}
          <div className="space-y-2.5 lg:pt-2">
            <h4 className="text-[11px] font-semibold text-[#C89B3C] tracking-wider uppercase">
              PRESERVATION
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">
                  Living Chronicles
                </Link>
              </li>
              <li>
                <Link to="/trips" className="hover:text-white transition-colors">
                  Expedition Routes
                </Link>
              </li>
              <li>
                <Link to="/memories" className="hover:text-white transition-colors">
                  Visual Archives
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: LEGAL & TRUST */}
          <div className="space-y-2.5 lg:pt-2">
            <h4 className="text-[11px] font-semibold text-[#C89B3C] tracking-wider uppercase">
              TRUST & LEGAL
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-white transition-colors">
                  Traveler Reports
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">
                  Voyager Codex
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-white transition-colors">
                  Traveler Reports
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7A756D] gap-3">
          <p className="flex items-center gap-2">
            <img src="/echo-logo.svg" alt="ECHO Egypt" className="h-4 w-auto object-contain opacity-85" />
            <span>© ECHO Egypt — Experience Egypt Through Real Memories</span>
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link to="/safety" className="hover:text-white transition-colors">
              Safety
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
