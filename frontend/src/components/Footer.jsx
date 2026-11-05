const clsx = (...classes) => classes.filter(Boolean).join(' ');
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
            <h3 className="text-xl md:text-2xl font-serif font-bold text-white tracking-tight">
              ECHO Egypt
            </h3>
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
                <Link to="/discover" className="hover:text-white transition-colors">
                  Discover
                </Link>
              </li>
              <li>
                <Link to="/experiences" className="hover:text-white transition-colors">
                  Experiences
                </Link>
              </li>
              <li>
                <Link to="/memories" className="hover:text-white transition-colors">
                  Memories
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-white transition-colors">
                  Map
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-white transition-colors">
                  Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Personal & Passport */}
          <div className="space-y-3 lg:pt-7">
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/saved" className="hover:text-white transition-colors">
                  Saved
                </Link>
              </li>
              <li>
                <Link to="/trips" className="hover:text-white transition-colors">
                  Trips
                </Link>
              </li>
              <li>
                <Link to="/travel-dna" className="hover:text-white transition-colors">
                  Travel DNA
                </Link>
              </li>
              <li>
                <Link to="/passport" className="hover:text-white transition-colors">
                  Egypt Passport
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Travelers & Community */}
          <div className="space-y-3 lg:pt-7">
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/travelers" className="hover:text-white transition-colors">
                  Travelers
                </Link>
              </li>
              <li>
                <Link to="/travelers/similar" className="hover:text-white transition-colors">
                  Similar Travelers
                </Link>
              </li>
              <li>
                <Link to="/memories/create" className="hover:text-white transition-colors">
                  Create Memory
                </Link>
              </li>
              <li>
                <Link to="/experiences/share" className="hover:text-white transition-colors">
                  Share Experiences
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: BUSINESS & SUPPORT */}
          <div className="space-y-6">
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-[#C89B3C] tracking-wider uppercase">
                BUSINESS
              </h4>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <Link to="/business" className="hover:text-white transition-colors">
                    Business
                  </Link>
                </li>
                <li>
                  <Link to="/business/list-experience" className="hover:text-white transition-colors">
                    List Your Experience
                  </Link>
                </li>
                <li>
                  <Link to="/business/dashboard" className="hover:text-white transition-colors">
                    Business Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-semibold text-[#C89B3C] tracking-wider uppercase">
                SUPPORT
              </h4>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <Link to="/help" className="hover:text-white transition-colors">
                    Help
                  </Link>
                </li>
                <li>
                  <Link to="/safety" className="hover:text-white transition-colors">
                    Safety
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-white transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-white transition-colors">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7A756D] gap-4">
          <p>
            © ECHO Egypt — Experience Egypt Through Real Memories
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
