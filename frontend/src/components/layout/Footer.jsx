import { Link } from 'react-router-dom';
import { Headphones } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="w-full bg-[#1D1C15] text-[#A39E93] pt-8 pb-6 border-t border-[#2A2923]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 border-b border-[#2C2A24] pb-7">
          {/* Brand */}
          <div className="sm:col-span-2 flex flex-col items-start space-y-2.5">
            <Link to="/home" className="inline-flex items-center gap-2.5 group focus:outline-hidden" title="ECHO Egypt Home">
              <img src="/echo-logo.svg" alt="ECHO Egypt" className="h-11 w-auto object-contain" />
            </Link>
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[#C89B3C] uppercase">
              Experience Egypt Through Real Memories
            </span>
            <p className="text-xs text-[#9A958A] leading-relaxed max-w-sm">
              Discover Egypt through real memories, meaningful experiences, and stories from travelers who lived them.
            </p>
          </div>

          {/* Explore */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-semibold text-[#C89B3C] tracking-wider uppercase">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/home" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/experiences" className="hover:text-white transition-colors">Explore Experiences</Link></li>
              <li><Link to="/stays-and-places" className="hover:text-white transition-colors">Stays & Places</Link></li>
              <li><Link to="/memories" className="hover:text-white transition-colors">Traveler Memories</Link></li>
              <li><Link to="/ai-curator" className="hover:text-white transition-colors">AI Trip Curator</Link></li>
            </ul>
          </div>

          {/* Voyager */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-semibold text-[#C89B3C] tracking-wider uppercase">Voyager</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/trips" className="hover:text-white transition-colors">My Trips</Link></li>
              <li><Link to="/saved" className="hover:text-white transition-colors">Saved Places</Link></li>
              <li><Link to="/profile" className="hover:text-white transition-colors">My Profile</Link></li>
            </ul>
          </div>

          {/* Help & Support */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-semibold text-[#C89B3C] tracking-wider uppercase">Help & Support</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/support" className="hover:text-white transition-colors">Support Center</Link></li>
              <li><Link to="/reports" className="hover:text-white transition-colors">Report an Issue</Link></li>
            </ul>
            <Link
              to="/support"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#C89B3C]/35 bg-[#C89B3C]/12 px-3.5 py-1.5 text-[11px] font-semibold text-[#E6C578] hover:bg-[#C89B3C]/22 transition-colors"
            >
              <Headphones className="size-3.5" />
              <span>Contact Support</span>
            </Link>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7A756D] gap-3 text-center sm:text-left">
          <p>© {new Date().getFullYear()} ECHO Egypt — Experience Egypt Through Real Memories</p>
          <div className="flex items-center gap-4">
            <Link to="/support" className="hover:text-white transition-colors">Support</Link>
            <Link to="/login" className="hover:text-white transition-colors">Sign In / Account</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
