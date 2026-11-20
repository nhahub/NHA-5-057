import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="w-full bg-[#1D1C15] text-[#A39E93] pt-14 pb-10 border-t border-[#2A2923]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 lg:gap-8 pb-12 border-b border-[#2C2A24]">
          
          {/* Column 1: Brand & About (Spans 2 columns on desktop) */}
          <div className="lg:col-span-2 space-y-3">
            <Link to="/" className="inline-block group" title="ECHO Egypt Home">
              <img
                src="/echo-logo.svg"
                alt="ECHO Egypt Logo"
                className="h-20 sm:h-24 w-auto object-contain drop-shadow-[0_2px_20px_rgba(223,172,68,0.3)] group-hover:scale-105 transition-transform duration-300"
              />
            </Link>
            <p className="text-[11px] font-semibold text-[#C89B3C] tracking-wider uppercase">
              Experience Egypt Through Real Memories
            </p>
            <p className="text-xs text-[#8A857C] leading-relaxed max-w-sm pt-1">
              Discover Egypt through real memories, meaningful experiences, and stories from travelers who lived them.
            </p>
          </div>

          {/* Column 2: EXPLORE */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#C89B3C] tracking-wider uppercase">
              EXPLORE
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="/#curated-experiences" className="hover:text-white transition-colors">
                  Curated Experiences
                </a>
              </li>
              <li>
                <a href="/#traveler-stories" className="hover:text-white transition-colors">
                  Traveler Stories
                </a>
              </li>
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home Journal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: VOYAGER DOSSIER */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#C89B3C] tracking-wider uppercase">
              VOYAGER DOSSIER
            </h4>
            <ul className="space-y-2.5 text-xs">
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
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#C89B3C] tracking-wider uppercase">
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
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#C89B3C] tracking-wider uppercase">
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
                <Link to="/profile" className="hover:text-white transition-colors">
                  Voyager Codex
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7A756D] gap-4">
          <p className="flex items-center gap-2">
            <img src="/echo-logo.svg" alt="ECHO Egypt" className="h-5 w-auto object-contain opacity-85" />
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
