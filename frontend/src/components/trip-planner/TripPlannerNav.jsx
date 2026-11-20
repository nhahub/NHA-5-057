import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, Layers, Sliders, Calendar, CheckCircle2, UserCheck } from 'lucide-react';

export default function TripPlannerNav({ onOpenModal }) {
  const location = useLocation();

  const screens = [
    {
      id: 'frame-1',
      number: '1',
      label: 'Dahab Escape',
      path: '/experiences/dahab-sunset-escape',
      icon: Sparkles
    },
    {
      id: 'frame-2',
      number: '2',
      label: 'Preferences Modal',
      isModal: true,
      icon: Sliders
    },
    {
      id: 'frame-3',
      number: '3',
      label: 'Build Experience',
      path: '/trips/build',
      icon: Layers
    },
    {
      id: 'frame-4',
      number: '4',
      label: 'Day Adventure',
      path: '/trips/adventure',
      icon: Calendar
    },
    {
      id: 'frame-5',
      number: '5',
      label: 'Saved to Journey',
      path: '/trips/saved',
      icon: CheckCircle2
    },
    {
      id: 'frame-6',
      number: '6',
      label: 'My Journey',
      path: '/trips',
      icon: UserCheck
    }
  ];

  return (
    <div className="w-full bg-[#FFFDF9] border border-[#E7E2D7] rounded-2xl p-2.5 sm:p-3 mb-6 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        
        {/* Section Title */}
        <div className="flex items-center gap-2 pl-1">
          <span className="w-2 h-2 rounded-full bg-[#006375] animate-pulse"></span>
          <span className="text-[11px] font-bold tracking-wider text-[#006375] uppercase">
            Section 03 · Trip Planner Figma Frames:
          </span>
        </div>

        {/* 6 Frames Switcher Chips */}
        <div className="flex items-center flex-wrap gap-1.5">
          {screens.map((screen) => {
            const IconComponent = screen.icon;
            const isActive = !screen.isModal && (location.pathname === screen.path || 
              (screen.path === '/trips' && location.pathname === '/my-journey') ||
              (screen.path === '/experiences/dahab-sunset-escape' && location.pathname === '/experiences'));

            if (screen.isModal) {
              return (
                <button
                  key={screen.id}
                  type="button"
                  onClick={onOpenModal}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E6F3F5] text-[#006375] hover:bg-[#CEE7EB] transition-all cursor-pointer flex items-center gap-1.5 border border-[#CEE7EB]"
                  title="Click to preview the Preferences Modal"
                >
                  <span className="w-4 h-4 rounded-full bg-[#006375] text-white text-[10px] flex items-center justify-center font-bold">
                    {screen.number}
                  </span>
                  <span>{screen.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={screen.id}
                to={screen.path}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-[#006375] text-white shadow-xs'
                    : 'bg-[#F5EFE6] text-[#1D1C15] hover:bg-[#E7E2D7]'
                }`}
              >
                <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                  isActive ? 'bg-white text-[#006375]' : 'bg-[#E7E2D7] text-[#1D1C15]'
                }`}>
                  {screen.number}
                </span>
                <span>{screen.label}</span>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}
