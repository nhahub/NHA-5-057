import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, Mail, Compass, Bookmark, Sparkles, LogOut, 
  Calendar, ShieldCheck, ArrowRight, Camera
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser({ name: 'Explorer', email: 'traveler@echoegypt.com' });
      }
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Top Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 mb-1.5">
            <span className="w-5 h-[1.5px] bg-[#765400]"></span>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#765400] uppercase">
              TRAVELER DASHBOARD
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif text-[#1D1C15] tracking-tight">
            Welcome back, {user?.name || 'Explorer'}!
          </h1>
          <p className="text-sm text-[#3E484C] mt-1">
            Manage your ECHO Egypt profile, your Travel DNA, and saved memories.
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: User Profile Card */}
          <div className="bg-white rounded-2xl p-6 border border-[#EFE8DA] shadow-xs flex flex-col items-center text-center">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full bg-[#006375] text-white flex items-center justify-center text-3xl font-serif font-bold mb-4 shadow-sm relative group">
              {user?.image ? (
                <img src={user.image} alt={user.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span>{user?.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>
              )}
            </div>

            <h2 className="text-xl font-bold text-[#1D1C15]">
              {user?.name || 'Explorer'}
            </h2>
            <p className="text-xs text-[#3E484C] mt-0.5 mb-3 flex items-center justify-center gap-1.5">
              <Mail size={13} className="text-[#765400]" />
              <span>{user?.email || 'traveler@echoegypt.com'}</span>
            </p>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F9F3E8] text-[#765400] text-xs font-semibold rounded-full border border-[#E7E2D7] mb-6">
              <ShieldCheck size={13} />
              <span className="capitalize">{user?.role || 'Traveler'} Member</span>
            </span>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full mt-auto py-2.5 px-4 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Right Columns: Stats & Quick Actions (Spans 2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Stat 1: Travel DNA */}
              <div className="bg-white rounded-2xl p-5 border border-[#EFE8DA] shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#006375]/10 text-[#006375] flex items-center justify-center mb-3">
                  <Sparkles size={20} />
                </div>
                <h3 className="text-xs font-semibold text-[#8A857C] uppercase tracking-wider">Travel DNA</h3>
                <p className="text-lg font-bold text-[#1D1C15] mt-1">Culture Seeker</p>
                <p className="text-[11px] text-[#3E484C] mt-0.5">Heritage & History</p>
              </div>

              {/* Stat 2: Saved Trips */}
              <div className="bg-white rounded-2xl p-5 border border-[#EFE8DA] shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#765400]/10 text-[#765400] flex items-center justify-center mb-3">
                  <Bookmark size={20} />
                </div>
                <h3 className="text-xs font-semibold text-[#8A857C] uppercase tracking-wider">Saved Trips</h3>
                <p className="text-lg font-bold text-[#1D1C15] mt-1">3 Places</p>
                <p className="text-[11px] text-[#3E484C] mt-0.5">Cairo, Luxor, Aswan</p>
              </div>

              {/* Stat 3: Passport Level */}
              <div className="bg-white rounded-2xl p-5 border border-[#EFE8DA] shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#006375]/10 text-[#006375] flex items-center justify-center mb-3">
                  <Compass size={20} />
                </div>
                <h3 className="text-xs font-semibold text-[#8A857C] uppercase tracking-wider">Passport Level</h3>
                <p className="text-lg font-bold text-[#1D1C15] mt-1">Gold Explorer</p>
                <p className="text-[11px] text-[#3E484C] mt-0.5">Level 2 Member</p>
              </div>

            </div>

            {/* Quick Actions & Explore Banner */}
            <div className="bg-white rounded-2xl p-6 border border-[#EFE8DA] shadow-xs">
              <h3 className="text-base font-bold text-[#1D1C15] mb-2">
                Continue Your Journey Through Egypt
              </h3>
              <p className="text-xs sm:text-sm text-[#3E484C] mb-5 leading-relaxed">
                Discover curated experiences, connect with authentic local stories, and record your memories across the Nile.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/experiences"
                  className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2"
                >
                  <span>Explore Experiences</span>
                  <ArrowRight size={14} />
                </Link>

                <Link
                  to="/memories"
                  className="px-5 py-2.5 bg-[#F9F3E8] hover:bg-[#EFE8DA] text-[#1D1C15] text-xs sm:text-sm font-medium rounded-full border border-[#E7E2D7] transition-all"
                >
                  Browse Real Memories
                </Link>
              </div>
            </div>

          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
};

export default Profile;

