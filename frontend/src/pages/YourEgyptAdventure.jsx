import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronRight, 
  Trash2, 
  GripVertical, 
  Plus, 
  ArrowRight, 
  Check, 
  Edit3,
  Sun,
  Moon,
  Compass,
  Sparkles
} from 'lucide-react';
import { YOUR_EGYPT_ADVENTURE_DATA } from '../data/tripPlannerData';
import PreferencesModal from '../components/trip-planner/PreferencesModal';

export default function YourEgyptAdventure() {
  const navigate = useNavigate();
  const data = YOUR_EGYPT_ADVENTURE_DATA;

  // Selected Day Tab
  const [activeTab, setActiveTab] = useState('day1');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Controlled items state for Day 1 and Day 2
  const [day1Sections, setDay1Sections] = useState(data.days.day1.sections);
  const [day2Sections, setDay2Sections] = useState(data.days.day2.sections);

  // Deletion logic
  const handleDeleteItem = (itemId) => {
    if (activeTab === 'day1') {
      setDay1Sections((prev) =>
        prev.map((sec) => ({
          ...sec,
          items: sec.items.filter((item) => item.id !== itemId)
        }))
      );
    } else {
      setDay2Sections((prev) =>
        prev.map((sec) => ({
          ...sec,
          items: sec.items.filter((item) => item.id !== itemId)
        }))
      );
    }
  };

  // Add sample experience
  const handleAddExperience = () => {
    const newItem = {
      id: `custom-${Date.now()}`,
      title: 'Lagoon Twilight Stargazing Walk',
      time: '20:30 – 21:30 · 1 hour · Bedouin guide',
      price: 150,
      type: 'activities',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=300&q=80'
    };

    if (activeTab === 'day1') {
      setDay1Sections((prev) => {
        const next = [...prev];
        next[next.length - 1].items.push(newItem);
        return [...next];
      });
    }
  };

  // Calculate dynamic costs across all items
  const allDay1Items = day1Sections.flatMap((s) => s.items);
  const allDay2Items = day2Sections.flatMap((s) => s.items);
  const allItems = [...allDay1Items, ...allDay2Items];

  const transportTotal = allItems.filter((i) => i.type === 'transport').reduce((a, b) => a + b.price, 0);
  const stayTotal = allItems.filter((i) => i.type === 'stay').reduce((a, b) => a + b.price, 0);
  const foodTotal = allItems.filter((i) => i.type === 'food').reduce((a, b) => a + b.price, 0);
  const activitiesTotal = allItems.filter((i) => i.type === 'activities').reduce((a, b) => a + b.price, 0);
  const grandTotal = transportTotal + stayTotal + foodTotal + activitiesTotal;

  const currentSections = activeTab === 'day1' ? day1Sections : day2Sections;
  const currentHeading = activeTab === 'day1' ? data.days.day1.heading : data.days.day2.heading;
  const currentCallout = activeTab === 'day1' ? data.days.day1.callout : data.days.day2.callout;

  return (
    <div className="w-full bg-[#FFF9EE] py-6 sm:py-10 px-4 sm:px-8 lg:px-14 max-w-[1440px] mx-auto text-[#1D1C15]">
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

      {/* Main Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E7E2D7]">
        <div>
          <span className="text-xs font-bold tracking-widest text-[#936C17] uppercase block mb-1">
            {data.tag}
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
            {data.title}
          </h1>
          <p className="text-sm text-[#626053] mt-1 font-medium">
            {data.subtitle}
          </p>
        </div>

        {/* Edit Trip Button */}
        <button
          type="button"
          onClick={() => navigate('/trips/build')}
          className="px-5 py-2.5 bg-[#F5EFE6] hover:bg-[#E7E2D7] text-[#1D1C15] font-semibold text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto border border-[#E7E2D7]"
        >
          <Edit3 size={14} />
          <span>Edit Trip</span>
        </button>
      </div>

      {/* Day Tabs */}
      <div className="flex items-center gap-8 border-b border-[#E7E2D7] mb-8 text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('day1')}
          className={`pb-3 transition-all cursor-pointer relative ${
            activeTab === 'day1'
              ? 'text-[#006375] font-bold border-b-2 border-[#006375]'
              : 'text-[#888577] hover:text-[#1D1C15]'
          }`}
        >
          Day 1
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('day2')}
          className={`pb-3 transition-all cursor-pointer relative ${
            activeTab === 'day2'
              ? 'text-[#006375] font-bold border-b-2 border-[#006375]'
              : 'text-[#888577] hover:text-[#1D1C15]'
          }`}
        >
          Day 2
        </button>
      </div>

      {/* Main Grid: Left Itinerary & Right Sticky Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (8 cols): Day Timeline */}
        <div className="lg:col-span-8 space-y-7">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">
              {currentHeading}
            </h2>
            <span className="text-xs text-[#888577]">
              Drag to reorder your day
            </span>
          </div>

          {/* Day Sections */}
          <div className="space-y-6">
            {currentSections.map((sec) => (
              <div key={sec.label} className="space-y-3">
                <h3 className="text-xs font-bold tracking-wider text-[#1D1C15] uppercase">
                  {sec.label}
                </h3>

                <div className="space-y-3">
                  {sec.items.map((item) => (
                    <div 
                      key={item.id}
                      className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-4 shadow-xs flex items-center justify-between gap-4 transition-all hover:border-[#006375]/40"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                        {/* Drag Handle */}
                        <div className="text-[#888577] cursor-grab hover:text-[#1D1C15]">
                          <GripVertical size={16} />
                        </div>

                        {/* Thumbnail */}
                        <div className="w-16 h-14 sm:w-20 sm:h-16 rounded-xl overflow-hidden bg-[#E7E2D7] shrink-0">
                          <img 
                            src={item.image} 
                            alt={item.title} 
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Details */}
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-bold text-[#1D1C15] truncate">
                            {item.title}
                          </h4>
                          <p className="text-xs text-[#888577] truncate mt-0.5">
                            {item.time}
                          </p>
                        </div>
                      </div>

                      {/* Price & Trash button */}
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <span className="text-sm font-bold font-serif text-[#006375] block">
                            {item.price === 0 ? 'Included' : `${item.price.toLocaleString()} EGP`}
                          </span>
                          <span className="text-[10px] text-[#888577]">estimate</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="text-[#888577] hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Add Experience Button */}
          <button
            type="button"
            onClick={handleAddExperience}
            className="w-full py-3.5 bg-[#F5EFE6] hover:bg-[#E7E2D7] text-[#1D1C15] font-semibold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-[#E7E2D7]"
          >
            <Plus size={16} />
            <span>+ Add experience</span>
          </button>

          {/* Discovery Note Callout */}
          <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-xs">
            <h4 className="text-xs font-bold text-[#1D1C15] uppercase tracking-wider mb-1">
              Tomorrow, leave room for discovery.
            </h4>
            <p className="text-xs text-[#626053] leading-relaxed">
              {currentCallout}
            </p>
          </div>
        </div>

        {/* Right Sidebar (4 cols): Summary & Save Trip */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] overflow-hidden shadow-xs">
            
            {/* Header Image */}
            <div className="h-44 w-full bg-[#E7E2D7]">
              <img 
                src={data.sidebarImage} 
                alt="Dahab Escape" 
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#936C17] uppercase block mb-1">
                  {data.sidebarSubtitle}
                </span>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                  {data.sidebarTitle}
                </h3>
                <span className="text-xs text-[#888577]">
                  {data.sidebarMeta}
                </span>
              </div>

              {/* Price Breakdown */}
              <div className="pt-3 border-t border-[#E7E2D7] space-y-2 text-xs">
                <div className="flex justify-between text-[#626053]">
                  <span>Transport</span>
                  <span className="font-semibold text-[#1D1C15]">{transportTotal.toLocaleString()} EGP</span>
                </div>
                <div className="flex justify-between text-[#626053]">
                  <span>Stay</span>
                  <span className="font-semibold text-[#1D1C15]">{stayTotal.toLocaleString()} EGP</span>
                </div>
                <div className="flex justify-between text-[#626053]">
                  <span>Food</span>
                  <span className="font-semibold text-[#1D1C15]">{foodTotal.toLocaleString()} EGP</span>
                </div>
                <div className="flex justify-between text-[#626053]">
                  <span>Activities</span>
                  <span className="font-semibold text-[#1D1C15]">{activitiesTotal.toLocaleString()} EGP</span>
                </div>
              </div>

              {/* Grand Total */}
              <div className="pt-4 border-t border-[#E7E2D7]">
                <span className="text-[11px] text-[#888577] block">Total estimated cost</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold font-serif text-[#006375]">
                    {grandTotal.toLocaleString()} EGP
                  </span>
                  <span className="text-xs text-[#888577]">per traveler</span>
                </div>
              </div>

              {/* Save Trip Primary CTA */}
              <button
                type="button"
                onClick={() => navigate('/trips/saved')}
                className="w-full py-3.5 px-6 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Save Trip</span>
                <ArrowRight size={16} />
              </button>

              {/* Disclaimer */}
              <p className="text-[11px] text-[#888577] leading-relaxed pt-2 border-t border-[#E7E2D7]/60 text-center">
                {data.disclaimer}
              </p>
            </div>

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
