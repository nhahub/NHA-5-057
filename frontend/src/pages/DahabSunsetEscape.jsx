import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  ShieldCheck, 
  Star, 
  MapPin, 
  Bookmark, 
  Share2, 
  Camera, 
  Waves, 
  CreditCard, 
  Heart, 
  Home, 
  Utensils, 
  Compass, 
  Car, 
  HeartHandshake, 
  ArrowRight,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { DAHAB_SUNSET_ESCAPE_DATA } from '../data/tripPlannerData';
import PreferencesModal from '../components/trip-planner/PreferencesModal';

export default function DahabSunsetEscape() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const data = DAHAB_SUNSET_ESCAPE_DATA;

  // Icon map for metric cards
  const metricIconMap = {
    Camera: Camera,
    Waves: Waves,
    CreditCard: CreditCard,
    Heart: Heart
  };

  // Icon map for breakdown cards
  const breakdownIconMap = {
    ShieldCheck: ShieldCheck,
    Home: Home,
    Utensils: Utensils,
    Compass: Compass,
    Car: Car,
    HeartHandshake: HeartHandshake
  };

  return (
    <div className="w-full bg-[#FFF9EE] py-6 sm:py-10 px-4 sm:px-8 lg:px-14 max-w-[1440px] mx-auto text-[#1D1C15]">
      {/* Top Breadcrumbs & Calibration status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs mb-8">
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-[#888577]">
          {data.breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb}>
              {idx > 0 && <ChevronRight size={13} className="text-[#888577]/60" />}
              <span className={idx === data.breadcrumbs.length - 1 ? 'text-[#1D1C15] font-semibold' : 'hover:text-[#006375] cursor-pointer'}>
                {crumb}
              </span>
            </React.Fragment>
          ))}
        </nav>

        <div className="inline-flex items-center gap-1.5 bg-[#E6F3F5] text-[#006375] px-3.5 py-1.5 rounded-full font-medium text-xs self-start md:self-auto border border-[#CEE7EB]">
          <Sparkles size={14} className="text-[#006375]" />
          <span>{data.calibrationBadge}</span>
        </div>
      </div>

      {/* Main Hero Card */}
      <div className="bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] p-5 sm:p-7 shadow-xs mb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          
          {/* Left Hero Image with Badges */}
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#E7E2D7]">
            <img 
              src={data.heroImage} 
              alt={data.title}
              className="w-full h-full object-cover"
            />
            {/* Top overlaid badges */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-md text-[#1D1C15] shadow-xs">
                <Sparkles size={13} className="text-[#006375]" />
                Synthesized Itinerary
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-md text-[#936C17] shadow-xs">
                <ShieldCheck size={13} className="text-[#936C17]" />
                Verified Native Host
              </span>
            </div>
          </div>

          {/* Right Hero Details */}
          <div className="lg:col-span-6 flex flex-col justify-between h-full space-y-5">
            <div>
              {/* Match Score & DNA Code */}
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6F3F5] text-[#006375]">
                  <Star size={13} className="fill-[#006375]" />
                  {data.resonanceScore}
                </span>
                <span className="text-xs font-mono tracking-widest text-[#888577]">
                  {data.dnaCode}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight mb-2">
                {data.title}
              </h1>

              {/* Location & Time */}
              <div className="flex items-center gap-2 text-sm text-[#626053] font-medium mb-4">
                <MapPin size={16} className="text-[#006375] shrink-0" />
                <span>{data.location} · {data.duration} · {data.hostType}</span>
              </div>

              {/* Atmospheric Quote */}
              <blockquote className="border-l-2 border-[#006375] pl-4 py-1 italic text-sm text-[#55534A] leading-relaxed mb-5">
                "{data.quote}"
              </blockquote>

              {/* Tag Chips */}
              <div className="flex flex-wrap gap-2">
                {data.tags.map((tag) => (
                  <span 
                    key={tag}
                    className="px-3 py-1 bg-[#F5EFE6] text-[#1D1C15] text-xs font-medium rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Actions & CTA */}
            <div className="pt-4 border-t border-[#E7E2D7] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsSaved(!isSaved)}
                  aria-label="Save this trip"
                  className={`p-2.5 rounded-full border transition-all cursor-pointer ${
                    isSaved 
                      ? 'bg-[#006375] text-white border-[#006375]' 
                      : 'bg-white border-[#E7E2D7] text-[#1D1C15] hover:bg-[#F5EFE6]'
                  }`}
                >
                  <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  aria-label="Share trip"
                  className="p-2.5 rounded-full bg-white border border-[#E7E2D7] text-[#1D1C15] hover:bg-[#F5EFE6] transition-all cursor-pointer"
                >
                  <Share2 size={18} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="px-6 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-sm font-semibold rounded-full shadow-xs transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>Add to My Trip</span>
                <ArrowRight size={16} />
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* Section 1: Why This Matches You */}
      <section className="mb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-[#006375] uppercase mb-1">
              <Sparkles size={14} />
              <span>{data.whyMatches.tag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">
              {data.whyMatches.title}
            </h2>
            <p className="text-sm text-[#626053] mt-1 max-w-2xl">
              {data.whyMatches.subtitle}
            </p>
          </div>

          <div className="flex items-baseline gap-2 bg-[#E6F3F5] px-4 py-2 rounded-2xl border border-[#CEE7EB] self-start md:self-auto">
            <span className="text-3xl font-bold text-[#006375] font-serif">
              {data.whyMatches.compositeScore}
            </span>
            <span className="text-xs font-semibold text-[#006375] uppercase tracking-wider">
              {data.whyMatches.compositeLabel}
            </span>
          </div>
        </div>

        {/* 4 Alignment Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.whyMatches.metrics.map((metric) => {
            const IconComponent = metricIconMap[metric.icon] || Sparkles;
            return (
              <div 
                key={metric.id}
                className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E6F3F5] text-[#006375] flex items-center justify-center">
                      <IconComponent size={20} />
                    </div>
                    <span className="text-xl font-bold text-[#006375] font-serif">
                      {metric.score}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold tracking-wider text-[#1D1C15] uppercase mb-2">
                    {metric.title}
                  </h3>
                  <p className="text-xs text-[#626053] leading-relaxed">
                    {metric.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Experience Breakdown */}
      <section className="mb-14">
        <div className="mb-6">
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-[#006375] uppercase mb-1">
            <Sparkles size={14} />
            <span>{data.breakdown.tag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">
            {data.breakdown.title}
          </h2>
          <p className="text-sm text-[#626053] mt-1 max-w-2xl">
            {data.breakdown.subtitle}
          </p>
        </div>

        {/* 6 Cards Grid (3 columns on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.breakdown.cards.map((card) => {
            const IconComponent = breakdownIconMap[card.icon] || Sparkles;
            return (
              <div 
                key={card.id}
                className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs text-[#888577] font-mono uppercase tracking-wider">
                    <div className="w-8 h-8 rounded-lg bg-[#F5EFE6] text-[#006375] flex items-center justify-center">
                      <IconComponent size={16} />
                    </div>
                    <span>{card.code}</span>
                  </div>

                  <h3 className="text-lg font-bold font-serif text-[#1D1C15] mb-2">
                    {card.title}
                  </h3>

                  <p className="text-xs text-[#626053] leading-relaxed mb-4">
                    {card.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-[#E7E2D7]/60">
                  {card.chips.map((chip) => (
                    <span 
                      key={chip}
                      className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#F5EFE6] text-[#55534A]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Bottom Economics Banner */}
      <section className="bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] p-6 sm:p-9 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left summary & Fair-Trade info */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#006375]">
              <ShieldCheck size={15} />
              <span>{data.economics.tag}</span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-bold font-serif text-[#1D1C15]">
                {data.economics.price.toLocaleString()}
              </span>
              <span className="text-lg font-semibold text-[#888577]">
                {data.economics.priceUnit}
              </span>
            </div>

            <p className="text-sm text-[#626053] leading-relaxed max-w-xl">
              {data.economics.allocationText}
            </p>

            <button 
              type="button" 
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006375] hover:underline cursor-pointer"
            >
              <span>{data.economics.reviewsText}</span>
              <ExternalLink size={12} />
            </button>
          </div>

          {/* Right cost breakdown & CTAs */}
          <div className="lg:col-span-5 bg-[#F5EFE6]/70 rounded-2xl p-5 border border-[#E7E2D7] space-y-4">
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="w-full py-3.5 px-6 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-sm rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>I Want This Experience</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => navigate('/trips/build')}
                className="w-full py-2.5 px-4 bg-white hover:bg-[#FFF9EE] border border-[#E7E2D7] text-[#1D1C15] font-medium text-xs rounded-xl transition-all cursor-pointer text-center"
              >
                Explore Alternative Stays
              </button>
            </div>

            {/* Micro Breakdown Table */}
            <div className="pt-3 border-t border-[#E7E2D7] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#888577] font-semibold uppercase tracking-wider pb-1">
                <span>Cost Breakdown</span>
                <span>{data.economics.totalCost}</span>
              </div>
              {data.economics.breakdown.map((item) => (
                <div key={item.label} className="flex justify-between text-[#626053]">
                  <span>{item.label}</span>
                  <span className="font-medium text-[#1D1C15]">{item.cost}</span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-[#888577] text-center pt-1 border-t border-[#E7E2D7]/60">
              {data.economics.bestTime}
            </p>
          </div>

        </div>
      </section>

      {/* Preferences Modal (Opens on I Want This Experience or Add to My Trip) */}
      <PreferencesModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
