import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronRight, 
  ShieldCheck, 
  Star, 
  Trash2, 
  Clock, 
  ArrowRight, 
  Plus, 
  Check, 
  Wrench, 
  UserPlus, 
  Sliders, 
  ArrowUpDown, 
  Sparkles,
  MapPin,
  Moon
} from 'lucide-react';
import { BUILD_YOUR_EXPERIENCE_DATA } from '../data/tripPlannerData';
import PreferencesModal from '../components/trip-planner/PreferencesModal';

export default function BuildYourExperience() {
  const navigate = useNavigate();
  const data = BUILD_YOUR_EXPERIENCE_DATA;

  // Controlled state for active modules
  const [activeModules, setActiveModules] = useState(data.modules);
  // Controlled state for added photo spots
  const [addedSpots, setAddedSpots] = useState([]);
  const [saveDraftToast, setSaveDraftToast] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Toggle module removal / restore
  const handleRemoveModule = (id) => {
    setActiveModules((prev) => prev.filter((m) => m.id !== id));
  };

  // Toggle secret photo spots
  const handleToggleSpot = (spot) => {
    if (addedSpots.some((s) => s.id === spot.id)) {
      setAddedSpots((prev) => prev.filter((s) => s.id !== spot.id));
    } else {
      setAddedSpots((prev) => [...prev, spot]);
    }
  };

  // Calculate dynamic totals
  const modulesTotal = activeModules.reduce((sum, item) => sum + item.price, 0);
  const spotsTotal = addedSpots.reduce((sum, item) => sum + item.price, 0);
  const totalCalculated = modulesTotal + spotsTotal;
  const targetCap = data.sidebar.targetCap;
  const marginRemaining = Math.max(0, targetCap - totalCalculated);
  const gaugePercent = Math.min(100, Math.round((totalCalculated / targetCap) * 100));

  // Category breakdown for sidebar
  const accommodationCost = activeModules.find((m) => m.costCategory === 'accommodation')?.price || 0;
  const foodCost = activeModules.find((m) => m.costCategory === 'food')?.price || 0;
  const transitCost = activeModules.find((m) => m.costCategory === 'transit')?.price || 0;
  const curatedCost = (activeModules.find((m) => m.costCategory === 'curated')?.price || 0) + spotsTotal;

  const handleSaveDraft = () => {
    setSaveDraftToast(true);
    setTimeout(() => setSaveDraftToast(false), 2500);
  };

  return (
    <div className="w-full bg-[#FFF9EE] py-6 sm:py-10 px-4 sm:px-8 lg:px-14 max-w-[1440px] mx-auto text-[#1D1C15]">
      {/* Toast Notification */}
      {saveDraftToast && (
        <div className="fixed top-20 right-6 z-50 bg-[#006375] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-sm animate-in fade-in slide-in-from-top-4">
          <Check size={18} />
          <span>Draft configuration saved to your travel notes!</span>
        </div>
      )}

      {/* Top Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#888577] mb-6">
        {data.breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={crumb}>
            {idx > 0 && <ChevronRight size={13} className="text-[#888577]/60" />}
            <span className={idx === data.breadcrumbs.length - 1 ? 'text-[#1D1C15] font-semibold' : 'hover:text-[#006375] cursor-pointer'}>
              {crumb}
            </span>
          </React.Fragment>
        ))}
      </nav>

      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E7E2D7]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#006375] uppercase mb-1.5">
            <span className="w-2 h-2 rounded-full bg-[#006375]"></span>
            <span>{data.badge}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
            {data.title}
          </h1>
          <p className="text-sm text-[#626053] mt-2 max-w-3xl leading-relaxed">
            {data.subtitle}
          </p>
        </div>

        {/* Assigned Bedouin Host Badge */}
        <div className="inline-flex items-center gap-2 bg-[#FFFDF9] border border-[#E7E2D7] px-4 py-2.5 rounded-2xl shadow-2xs self-start lg:self-auto shrink-0">
          <ShieldCheck size={18} className="text-[#006375]" />
          <div className="text-xs">
            <span className="font-semibold text-[#1D1C15] block">{data.verifiedGuide}</span>
          </div>
        </div>
      </div>

      {/* 4 Meta Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {data.metaStats.map((stat) => (
          <div key={stat.label} className="bg-[#FFFDF9] border border-[#E7E2D7] p-4 rounded-2xl shadow-2xs">
            <span className="text-[11px] font-bold tracking-wider text-[#888577] uppercase block mb-1">
              {stat.label}
            </span>
            <span className="text-base sm:text-lg font-bold font-serif text-[#1D1C15] block">
              {stat.value}
            </span>
            <span className="text-xs text-[#626053] block">
              {stat.sub}
            </span>
          </div>
        ))}
      </div>

      {/* Main Grid: Left Modules & Right Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (8 cols): Active Voyage Modules */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-[#1D1C15]">
              Active Voyage Modules
            </h2>
            <span className="text-xs font-semibold text-[#888577]">
              {activeModules.length} of {data.modules.length} Modular Sequences Activated
            </span>
          </div>

          {/* Module Cards */}
          <div className="space-y-4">
            {activeModules.map((module) => (
              <div 
                key={module.id}
                className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 shadow-xs transition-all hover:border-[#006375]/40"
              >
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  
                  {/* Thumbnail Image */}
                  <div className="w-full sm:w-44 h-32 rounded-xl overflow-hidden bg-[#E7E2D7] shrink-0 relative">
                    <img 
                      src={module.image} 
                      alt={module.title}
                      className="w-full h-full object-cover" 
                    />
                    {module.badge && (
                      <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        module.badgeColor === 'teal' ? 'bg-[#006375] text-white' :
                        module.badgeColor === 'amber' ? 'bg-[#936C17] text-white' :
                        'bg-white/90 text-[#1D1C15]'
                      }`}>
                        {module.badge}
                      </span>
                    )}
                    {module.rating && (
                      <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/90 text-[#1D1C15] flex items-center gap-1">
                        <Star size={11} className="fill-[#936C17] text-[#936C17]" />
                        {module.rating}
                      </span>
                    )}
                  </div>

                  {/* Module Content */}
                  <div className="flex-1 flex flex-col justify-between h-full space-y-2">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#888577] mb-1 font-medium">
                        <span>{module.category}</span>
                        <div className="text-right">
                          <span className="text-lg font-bold font-serif text-[#006375]">
                            {module.price.toLocaleString()} EGP
                          </span>
                          {module.unit && <span className="text-[11px] text-[#888577] ml-1">{module.unit}</span>}
                        </div>
                      </div>

                      <h3 className="text-base sm:text-lg font-serif font-bold text-[#1D1C15]">
                        {module.title}
                      </h3>

                      <p className="text-xs text-[#626053] leading-relaxed mt-1">
                        {module.description}
                      </p>
                    </div>

                    {/* Bottom Actions Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7E2D7]/60">
                      <div className="flex items-center gap-3 text-xs">
                        {module.actions.map((act) => (
                          act === 'Remove' ? (
                            <button
                              key={act}
                              type="button"
                              onClick={() => handleRemoveModule(module.id)}
                              className="text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                            >
                              Remove
                            </button>
                          ) : (
                            <button
                              key={act}
                              type="button"
                              className="text-[#626053] hover:text-[#006375] font-medium flex items-center gap-1 cursor-pointer"
                            >
                              {act === 'Reorder' && <ArrowUpDown size={12} />}
                              {act === 'Edit Timing' && <Clock size={12} />}
                              {act === 'Customize Menu' && <Sliders size={12} />}
                              <span>{act}</span>
                            </button>
                          )
                        ))}
                      </div>

                      {module.tag && (
                        <span className="text-[11px] text-[#888577] font-medium">
                          {module.tag}
                        </span>
                      )}
                    </div>

                  </div>

                </div>
              </div>
            ))}
          </div>

          {/* Recommended Secret Photo Spots */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#936C17]" />
                <h3 className="text-sm font-bold font-serif text-[#1D1C15]">
                  Recommended Secret Photo Spots
                </h3>
              </div>
              <span className="text-xs text-[#936C17] font-medium">
                Curated by Fellow Voyagers
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.recommendedSpots.map((spot) => {
                const isAdded = addedSpots.some((s) => s.id === spot.id);
                return (
                  <div 
                    key={spot.id}
                    className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isAdded 
                        ? 'bg-[#E6F3F5] border-[#006375]' 
                        : 'bg-white border-[#E7E2D7] hover:border-[#006375]/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#F5EFE6] text-[#006375] flex items-center justify-center shrink-0">
                        {spot.icon === 'MapPin' ? <MapPin size={16} /> : <Moon size={16} />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#1D1C15]">{spot.title}</h4>
                        <p className="text-[11px] text-[#626053]">{spot.note}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleSpot(spot)}
                      aria-label={isAdded ? "Remove spot" : "Add spot"}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        isAdded 
                          ? 'bg-[#006375] text-white' 
                          : 'border border-[#E7E2D7] text-[#1D1C15] hover:bg-[#F5EFE6]'
                      }`}
                    >
                      {isAdded ? <Check size={14} /> : <Plus size={14} />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Custom Experience or Local Workshop Button */}
          <button
            type="button"
            className="w-full py-4 border-2 border-dashed border-[#E7E2D7] hover:border-[#006375] bg-[#F5EFE6]/40 hover:bg-[#F5EFE6] rounded-2xl text-xs font-semibold text-[#626053] hover:text-[#006375] transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
          >
            <Plus size={18} className="text-[#006375]" />
            <span className="font-bold">Add Custom Experience or Local Workshop</span>
            <span className="text-[11px] text-[#888577]">Kite-surfing intro, Bedouin bread-making, or free diving discovery</span>
          </button>
        </div>

        {/* Right Sidebar (4 cols): Budget & Checkout */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          
          {/* Main Budget Card */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E2D7]">
              <div>
                <span className="text-[11px] font-bold text-[#888577] tracking-wider uppercase block">
                  {data.sidebar.budgetTitle}
                </span>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                  {data.sidebar.budgetHeading}
                </h3>
              </div>

              {/* Radial gauge pill */}
              <div className="w-12 h-12 rounded-full border-4 border-[#006375] flex items-center justify-center text-xs font-bold text-[#006375]">
                {gaugePercent}%
              </div>
            </div>

            {/* Categories breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-[#626053]">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#006375]"></span>
                  Accommodation
                </span>
                <span className="font-semibold text-[#1D1C15]">{accommodationCost.toLocaleString()} EGP</span>
              </div>
              <div className="flex justify-between items-center text-[#626053]">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#936C17]"></span>
                  Food & Culinary
                </span>
                <span className="font-semibold text-[#1D1C15]">{foodCost.toLocaleString()} EGP</span>
              </div>
              <div className="flex justify-between items-center text-[#626053]">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-600"></span>
                  Curated Experiences
                </span>
                <span className="font-semibold text-[#1D1C15]">{curatedCost.toLocaleString()} EGP</span>
              </div>
              <div className="flex justify-between items-center text-[#626053]">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-700"></span>
                  Transit Logistics
                </span>
                <span className="font-semibold text-[#1D1C15]">{transitCost.toLocaleString()} EGP</span>
              </div>
            </div>

            {/* Total Calculated */}
            <div className="pt-4 border-t border-[#E7E2D7] flex items-baseline justify-between">
              <div>
                <span className="text-xs text-[#888577] block">Total Calculated</span>
                <span className="text-2xl font-bold font-serif text-[#1D1C15]">
                  {totalCalculated.toLocaleString()} EGP
                </span>
              </div>
              <span className="text-[11px] text-[#888577]">
                Target: {targetCap.toLocaleString()} EGP / traveler
              </span>
            </div>

            {/* Margin pill */}
            <div className="flex items-center justify-between bg-[#E6F3F5] text-[#006375] px-3.5 py-2 rounded-xl text-xs font-semibold">
              <span>Budget Allocation Margin</span>
              <span className="flex items-center gap-1">
                <ShieldCheck size={14} />
                {marginRemaining.toLocaleString()} EGP Left
              </span>
            </div>

            {/* Dynamic Rebalancer Callout */}
            <div className="bg-[#FFF9EE] border border-[#E7E2D7] p-3 rounded-xl text-[11px] text-[#626053] flex items-start gap-2 leading-relaxed">
              <Wrench size={14} className="text-[#936C17] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#936C17] block mb-0.5 uppercase tracking-wider">
                  DYNAMIC REBALANCER
                </span>
                {data.sidebar.dynamicRebalancerText}
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => navigate('/trips/adventure')}
                className="w-full py-3.5 px-6 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Turn Into My Journey</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={handleSaveDraft}
                className="w-full py-2.5 px-4 bg-white hover:bg-[#F5EFE6] border border-[#E7E2D7] text-[#1D1C15] font-semibold text-xs rounded-xl transition-all cursor-pointer text-center"
              >
                Save Draft Configuration
              </button>
            </div>

            {/* Fair-Trade Pledge note */}
            <p className="text-[11px] text-[#888577] leading-relaxed pt-2 border-t border-[#E7E2D7]/60">
              {data.sidebar.pledgeText}
            </p>
          </div>

          {/* Equitable Split Widget */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-4 shadow-2xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <span className="w-8 h-8 rounded-full bg-[#CEE7EB] text-[#006375] flex items-center justify-center text-[11px] font-bold border-2 border-white">
                  You
                </span>
                <span className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#936C17] flex items-center justify-center text-[11px] font-bold border-2 border-white">
                  MA
                </span>
              </div>
              <div className="text-xs">
                <span className="font-bold text-[#1D1C15] block">Equitable Split</span>
                <span className="text-[#888577]">{data.sidebar.splitText}</span>
              </div>
            </div>

            <button
              type="button"
              className="text-xs font-semibold text-[#006375] hover:underline cursor-pointer flex items-center gap-1"
            >
              <UserPlus size={13} />
              <span>Invite</span>
            </button>
          </div>

        </div>

      </div>

      {/* Preferences Modal */}
      <PreferencesModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
