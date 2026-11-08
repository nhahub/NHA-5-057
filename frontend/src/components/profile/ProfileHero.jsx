import React from 'react';
import { 
  MapPin, ChevronDown, Check, RefreshCw, Sun, 
  CloudSun, Cloud, CloudRain, Thermometer 
} from 'lucide-react';

const ProfileHero = ({
  selectedCity,
  tourismCities,
  cityDropdownOpen,
  setCityDropdownOpen,
  cityDropdownRef,
  handleSelectCity,
  weatherLoading,
  weatherData,
  dossierNumber,
}) => {
  return (
    <section className="relative w-full h-84 sm:h-[420px] md:h-[500px] lg:h-[540px] bg-[#2C2A24] overflow-hidden transition-all duration-700">
      <img
        src={selectedCity.heroImage}
        alt={selectedCity.imageAlt}
        className="w-full h-full object-cover opacity-85 brightness-95 transition-all duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-black/40"></div>

      {/* Top Banner Badges (Dossier & Tourism City Selector & Real-time Live Weather) */}
      <div className="absolute top-5 left-0 right-0 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-white z-30">
        <div className="px-3.5 py-1.5 bg-[#1D1C15]/75 backdrop-blur-md rounded-full border border-white/20 flex items-center gap-2 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#FFDEA6]"></span>
          <span className="text-[11px] font-semibold tracking-wider uppercase text-[#FFF9EE]">
            {dossierNumber}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-right">
          {/* Tourism Sanctuary Dropdown Selector */}
          <div ref={cityDropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setCityDropdownOpen((prev) => !prev)}
              className="px-3.5 py-1.5 bg-[#1D1C15]/75 hover:bg-[#1D1C15]/95 backdrop-blur-md rounded-full border border-white/20 hover:border-[#FFDEA6]/50 flex items-center gap-2 shadow-xs text-white transition-all cursor-pointer"
              title="Switch Egyptian Tourism Sanctuary"
            >
              <MapPin size={13} className="text-[#FFDEA6] shrink-0" />
              <span className="text-[11px] font-medium tracking-[0.1em] text-[#FFDEA6] uppercase">
                {selectedCity.name}
              </span>
              <ChevronDown
                size={13}
                className={`text-[#FFF9EE]/70 transition-transform duration-200 ${
                  cityDropdownOpen ? 'rotate-180 text-[#FFDEA6]' : ''
                }`}
              />
            </button>

            {/* Dropdown Options */}
            {cityDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-[#1D1C15]/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-2 z-50 text-left animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-[0.18em] text-[#FFDEA6] uppercase">
                    Select Tourism Sanctuary
                  </span>
                  <span className="text-[10px] text-white/50">{tourismCities.length} Destinations</span>
                </div>

                <div className="space-y-1 max-h-72 overflow-y-auto scrollbar-thin">
                  {tourismCities.map((city) => {
                    const isSelected = selectedCity.id === city.id;
                    return (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => handleSelectCity(city)}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#006375] text-white shadow-xs'
                            : 'text-[#FFF9EE]/85 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs font-semibold flex items-center gap-1.5">
                            <span>{city.name}</span>
                          </div>
                          <div className={`text-[10px] ${isSelected ? 'text-[#FFDEA6]' : 'text-white/60'}`}>
                            {city.coords} • {city.tagline}
                          </div>
                        </div>

                        {isSelected && (
                          <Check size={14} className="text-[#FFDEA6] shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Real-time Weather Badge */}
          <div className="px-3.5 py-1.5 bg-[#1D1C15]/75 backdrop-blur-md rounded-full border border-white/20 flex items-center gap-2 shadow-xs text-white">
            {weatherLoading ? (
              <RefreshCw size={13} className="text-[#FFDEA6] animate-spin shrink-0" />
            ) : weatherData.code === 0 ? (
              <Sun size={14} className="text-[#FFDEA6] shrink-0" />
            ) : weatherData.code === 1 || weatherData.code === 2 ? (
              <CloudSun size={14} className="text-[#FFDEA6] shrink-0" />
            ) : weatherData.code === 3 ? (
              <Cloud size={14} className="text-[#ADECFF] shrink-0" />
            ) : [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherData.code) ? (
              <CloudRain size={14} className="text-[#ADECFF] shrink-0" />
            ) : (
              <Thermometer size={14} className="text-[#FFDEA6] shrink-0" />
            )}
            <span className="text-[11px] font-semibold tracking-wider uppercase text-[#FFF9EE]">
              {weatherData.temp !== null ? `${weatherData.temp}°C` : '...'} • {weatherData.condition}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProfileHero;

