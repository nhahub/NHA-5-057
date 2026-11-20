import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Compass, 
  Sun, 
  Award, 
  Bookmark, 
  Globe, 
  ExternalLink,
  Users,
  ChevronRight,
  Clock,
  CreditCard
} from 'lucide-react';
import { MY_JOURNEY_DATA } from '../data/tripPlannerData';
import PreferencesModal from '../components/trip-planner/PreferencesModal';

export default function MyJourney() {
  const navigate = useNavigate();
  const data = MY_JOURNEY_DATA;
  const [wishlistSaved, setWishlistSaved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="w-full bg-[#FFF9EE] py-6 sm:py-10 px-4 sm:px-8 lg:px-14 max-w-[1440px] mx-auto text-[#1D1C15] space-y-12">
      
      {/* Top Confirmed Itinerary Alert Banner */}
      <div className="bg-[#FFFDF9] border border-[#CEE7EB] rounded-2xl px-5 py-3 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-[#006375] font-semibold">
          <span className="w-2 h-2 rounded-full bg-[#006375]"></span>
          <span className="uppercase tracking-wider font-bold">CONFIRMED ITINERARY:</span>
          <span className="text-[#1D1C15] font-medium">{data.notification}</span>
        </div>

        <button 
          type="button"
          onClick={() => navigate('/trips/adventure')}
          className="text-[#006375] hover:text-[#004d5b] font-semibold flex items-center gap-1 cursor-pointer"
        >
          <span>{data.notificationAction}</span>
          <ArrowRight size={13} />
        </button>
      </div>

      {/* Main Header with User Dossier Profile */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#E7E2D7]">
        <div>
          <span className="text-xs font-bold tracking-widest text-[#936C17] uppercase block mb-1">
            {data.tag}
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#1D1C15] tracking-tight">
            {data.title}
          </h1>
          <p className="text-sm text-[#626053] mt-2 max-w-2xl leading-relaxed">
            {data.subtitle}
          </p>
        </div>

        {/* User Card */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-3.5 rounded-2xl shadow-2xs flex items-center gap-3.5 self-start md:self-auto shrink-0">
          <img 
            src={data.user.avatar} 
            alt={data.user.name} 
            className="w-12 h-12 rounded-full object-cover border border-[#E7E2D7]"
          />
          <div className="text-xs">
            <span className="font-bold text-[#1D1C15] text-sm block">
              {data.user.greeting}
            </span>
            <span className="text-[#888577] font-medium">
              {data.user.tier}
            </span>
          </div>
        </div>
      </div>

      {/* Section 1: Living Ledger & Pillars */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#006375]"></span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15]">
              Living Ledger & Pillars
            </h2>
          </div>
          <span className="text-xs font-mono tracking-widest text-[#888577] uppercase">
            YOUR TRAVEL STORY
          </span>
        </div>

        {/* 4 Cards Grid (2x2) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Card 1: Your Travel DNA */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-6 shadow-xs flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-bold text-[#006375] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={14} />
                  {data.travelDNA.tag}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#F5EFE6] text-[#936C17] font-bold text-[11px]">
                  {data.travelDNA.badge}
                </span>
              </div>

              <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                {data.travelDNA.title}
              </h3>
              <p className="text-xs text-[#626053] mt-1 mb-6">
                {data.travelDNA.description}
              </p>

              {/* Progress bars */}
              <div className="space-y-4">
                {data.travelDNA.metrics.map((m) => (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#1D1C15]">{m.label}</span>
                      <span className="text-[#006375] font-serif">{m.value}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#F5EFE6] overflow-hidden">
                      <div 
                        className="h-full bg-[#006375] rounded-full transition-all duration-500"
                        style={{ width: `${m.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button 
              type="button"
              className="text-xs font-bold text-[#006375] hover:text-[#004d5b] flex items-center gap-1 cursor-pointer pt-4 border-t border-[#E7E2D7]/60"
            >
              <span>{data.travelDNA.linkText}</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {/* Card 2: Your Egypt Passport */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-6 shadow-xs flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-bold text-[#936C17] uppercase tracking-wider flex items-center gap-1.5">
                  <Award size={14} />
                  {data.passport.tag}
                </span>

                <div className="flex items-center gap-4 text-xs font-medium">
                  {data.passport.stats.map((s) => (
                    <div key={s.label} className="text-right">
                      <span className="font-bold font-serif text-[#1D1C15] text-sm block">{s.value}</span>
                      <span className="text-[10px] text-[#888577]">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                {data.passport.title}
              </h3>
              <p className="text-xs text-[#626053] mt-1 mb-6">
                {data.passport.description}
              </p>

              {/* Passport Stamps */}
              <div className="grid grid-cols-3 gap-3">
                {data.passport.stamps.map((stamp) => (
                  <div key={stamp.city} className="bg-[#FFF9EE] border border-[#E7E2D7] rounded-xl p-3 text-center space-y-1">
                    <span className="text-[10px] font-mono text-[#888577] block">{stamp.date}</span>
                    <span className="text-xs font-bold text-[#1D1C15] block truncate">{stamp.city}</span>
                    <span className="text-[10px] text-[#006375] font-medium block truncate">{stamp.tag}</span>
                  </div>
                ))}
              </div>
            </div>

            <button 
              type="button"
              className="text-xs font-bold text-[#006375] hover:text-[#004d5b] flex items-center gap-1 cursor-pointer pt-4 border-t border-[#E7E2D7]/60"
            >
              <span>{data.passport.linkText}</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {/* Card 3: Level 08 — Egypt Storyteller */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-6 shadow-xs flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-bold text-[#006375] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={14} />
                  {data.trajectory.tag}
                </span>
                <span className="text-[#006375] font-bold text-xs">
                  {data.trajectory.progressBadge}
                </span>
              </div>

              <div className="flex items-baseline justify-between mb-1">
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                  {data.trajectory.title}
                </h3>
                <span className="text-xs font-mono text-[#888577]">{data.trajectory.xp}</span>
              </div>

              <p className="text-xs text-[#626053] mb-6">
                {data.trajectory.note}
              </p>

              {/* XP Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-[11px] text-[#888577]">
                  <span>{data.trajectory.currentRank}</span>
                  <span className="text-[#936C17] font-semibold">{data.trajectory.pendingXp}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-[#F5EFE6] overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#006375] to-[#936C17] rounded-full"
                    style={{ width: '82%' }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-[#888577] font-mono">
                  <span>{data.trajectory.minXpLabel}</span>
                  <span>{data.trajectory.maxXpLabel}</span>
                </div>
              </div>
            </div>

            <button 
              type="button"
              className="text-xs font-bold text-[#006375] hover:text-[#004d5b] flex items-center gap-1 cursor-pointer pt-4 border-t border-[#E7E2D7]/60"
            >
              <span>{data.trajectory.linkText}</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {/* Card 4: Recent Milestone */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-6 shadow-xs flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-bold text-[#936C17] uppercase tracking-wider flex items-center gap-1.5">
                  <Award size={14} />
                  {data.milestone.tag}
                </span>
                <span className="text-[#888577] text-xs">
                  {data.milestone.date}
                </span>
              </div>

              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#936C17]/20 to-[#936C17]/5 text-[#936C17] border border-[#936C17]/30 flex items-center justify-center shrink-0">
                  <Sun size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                    {data.milestone.title}
                  </h3>
                  <p className="text-xs text-[#626053] mt-1 leading-relaxed">
                    {data.milestone.description}
                  </p>
                </div>
              </div>

              {/* Badges streak */}
              <div className="bg-[#FFF9EE] border border-[#E7E2D7] p-3 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((b) => (
                    <span 
                      key={b}
                      className="w-6 h-6 rounded-full bg-[#006375] text-white flex items-center justify-center text-[10px] font-bold"
                    >
                      {b}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-bold text-[#006375]">
                  {data.milestone.badgesNote}
                </span>
              </div>
            </div>

            <button 
              type="button"
              className="text-xs font-bold text-[#006375] hover:text-[#004d5b] flex items-center gap-1 cursor-pointer pt-4 border-t border-[#E7E2D7]/60"
            >
              <span>{data.milestone.linkText}</span>
              <ArrowRight size={13} />
            </button>
          </div>

        </div>
      </section>

      {/* Section 2: Curated Spotlight For You */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#936C17]"></span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15]">
              Curated Spotlight For You
            </h2>
          </div>
          <span className="text-xs font-mono tracking-widest text-[#888577] uppercase">
            ENCOUNTER FOR YOU
          </span>
        </div>

        {/* Featured Alexandria Walk Card */}
        <div className="bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            
            {/* Image Side */}
            <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto bg-[#E7E2D7]">
              <img 
                src={data.spotlight.image} 
                alt={data.spotlight.title}
                className="w-full h-full object-cover" 
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#E6F3F5] text-[#006375]">
                  {data.spotlight.matchRate}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/90 text-[#1D1C15]">
                  {data.spotlight.paceTag}
                </span>
              </div>
            </div>

            {/* Details Side */}
            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
              <div>
                <span className="text-[11px] font-bold tracking-widest text-[#936C17] uppercase block mb-1">
                  {data.spotlight.tag}
                </span>

                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15] mb-2">
                  {data.spotlight.title}
                </h3>

                <div className="flex items-center gap-4 text-xs font-semibold text-[#626053] mb-4">
                  <span className="flex items-center gap-1">
                    <Clock size={14} className="text-[#006375]" />
                    {data.spotlight.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <CreditCard size={14} className="text-[#006375]" />
                    {data.spotlight.price}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#626053] leading-relaxed mb-6">
                  {data.spotlight.description}
                </p>

                {/* Local Guide Pill */}
                <div className="bg-[#FFF9EE] border border-[#E7E2D7] p-3 rounded-2xl flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-[#CEE7EB] text-[#006375] font-bold text-xs flex items-center justify-center">
                    YM
                  </span>
                  <div className="text-xs">
                    <span className="font-bold text-[#1D1C15] block">{data.spotlight.guide}</span>
                    <span className="text-[#888577]">{data.spotlight.guideRole}</span>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E7E2D7]">
                <button
                  type="button"
                  onClick={() => navigate('/experiences/dahab-sunset-escape')}
                  className="px-6 py-3 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>{data.spotlight.primaryBtn}</span>
                  <ArrowRight size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => setWishlistSaved(!wishlistSaved)}
                  className={`px-5 py-3 border font-semibold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                    wishlistSaved 
                      ? 'bg-[#E6F3F5] text-[#006375] border-[#006375]' 
                      : 'bg-white border-[#E7E2D7] text-[#1D1C15] hover:bg-[#F5EFE6]'
                  }`}
                >
                  <Bookmark size={14} fill={wishlistSaved ? 'currentColor' : 'none'} />
                  <span>{wishlistSaved ? 'Saved in Wishlist' : data.spotlight.secondaryBtn}</span>
                </button>
              </div>

            </div>

          </div>
        </div>

        {/* Synchronous Travelers Row */}
        <div className="pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-[#936C17] uppercase block">
                SYNCHRONOUS TRAVELERS
              </span>
              <h3 className="text-base font-serif font-bold text-[#1D1C15]">
                Wanderers Sharing Your Travel DNA
              </h3>
            </div>

            <button 
              type="button"
              className="text-xs font-semibold text-[#006375] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Community Hall</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.wanderers.map((w) => (
              <div 
                key={w.id}
                className="bg-[#FFFDF9] border border-[#E7E2D7] rounded-2xl p-5 shadow-2xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-8 h-8 rounded-full bg-[#E6F3F5] text-[#006375] font-bold text-xs flex items-center justify-center">
                      {w.initials}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-[#1D1C15]">{w.name}</h4>
                      <span className="text-[10px] text-[#888577]">{w.location}</span>
                    </div>
                  </div>

                  <p className="text-xs italic text-[#626053] leading-relaxed">
                    {w.quote}
                  </p>
                </div>

                <span className="text-[10px] text-[#006375] font-medium pt-3 border-t border-[#E7E2D7]/60 block">
                  {w.meta}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Keep Exploring Egypt */}
      <section className="bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] p-8 sm:p-12 text-center shadow-xs space-y-6">
        <div className="w-14 h-14 rounded-full bg-[#E6F3F5] text-[#006375] flex items-center justify-center mx-auto">
          <Compass size={28} strokeWidth={1.8} />
        </div>

        <div className="max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">
            {data.keepExploring.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#626053] leading-relaxed">
            {data.keepExploring.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/experiences/dahab-sunset-escape')}
            className="py-3.5 px-6 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={15} />
            <span>{data.keepExploring.primaryBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="py-3.5 px-6 bg-white hover:bg-[#F5EFE6] border border-[#E7E2D7] text-[#1D1C15] font-semibold text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer"
          >
            <Globe size={15} />
            <span>{data.keepExploring.secondaryBtn}</span>
          </button>
        </div>

        <p className="text-[11px] text-[#888577] pt-4 border-t border-[#E7E2D7]/60">
          {data.keepExploring.footerNote}
        </p>
      </section>

      {/* Preferences Modal */}
      <PreferencesModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
