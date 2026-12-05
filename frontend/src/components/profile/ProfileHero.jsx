import React from 'react';
import { MapPin, ChevronDown, Check, RefreshCw, Sun, CloudSun, Cloud, CloudRain, Thermometer } from 'lucide-react';

const getWeatherIcon = (code) => {
  if (code === 0) return <Sun size={14} className="text-[#FFDEA6] shrink-0" />;
  if (code === 1 || code === 2) return <CloudSun size={14} className="text-[#FFDEA6] shrink-0" />;
  if (code === 3) return <Cloud size={14} className="text-[#ADECFF] shrink-0" />;
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return <CloudRain size={14} className="text-[#ADECFF] shrink-0" />;
  return <Thermometer size={14} className="text-[#FFDEA6] shrink-0" />;
};

const ProfileHero = ({
  selectedCity, tourismCities, cityDropdownOpen, setCityDropdownOpen,
  cityDropdownRef, handleSelectCity, weatherLoading, weatherData, dossierNumber, coverImage,
}) => {
  const hasCustomCover = Boolean(coverImage);

  return (
    <section
      className={`relative w-full h-[260px] sm:h-[340px] md:h-[400px] lg:h-[440px] overflow-hidden ${
        hasCustomCover
          ? 'bg-[#2C2A24]'
          : 'bg-gradient-to-br from-[#FFF9EE] via-[#FAF0DA] to-[#F2E2BE]'
      }`}
    >
      <img
        src={hasCustomCover ? coverImage : '/echo-logo.svg'}
        alt={hasCustomCover ? 'Traveler profile cover' : 'ECHO Egypt'}
        className={
          hasCustomCover
            ? 'w-full h-full object-cover opacity-85 brightness-95'
            : 'w-full h-full object-contain px-10 pt-14 pb-20 sm:px-16 sm:pt-16 sm:pb-28 md:pb-32 opacity-95'
        }
      />
      <div
        className={`absolute inset-0 ${
          hasCustomCover
            ? 'bg-gradient-to-t from-black/60 via-black/20 to-black/40'
            : 'bg-gradient-to-t from-[#1D1C15]/25 via-transparent to-[#1D1C15]/15'
        }`}
      />

    <div className="absolute top-3 sm:top-5 inset-x-0 max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 text-white z-30">
      <div className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 bg-[#1D1C15]/75 backdrop-blur-md rounded-full border border-white/20 flex items-center gap-1.5 sm:gap-2 shadow-xs">
        <span className="w-2 h-2 rounded-full bg-[#FFDEA6] shrink-0" />
        <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-[#FFF9EE] truncate max-w-[160px] sm:max-w-none">{dossierNumber}</span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 text-right">
        <div ref={cityDropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setCityDropdownOpen(prev => !prev)}
            className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 bg-[#1D1C15]/75 hover:bg-[#1D1C15]/95 backdrop-blur-md rounded-full border border-white/20 flex items-center gap-1.5 sm:gap-2 shadow-xs text-white cursor-pointer"
          >
            <MapPin size={12} className="text-[#FFDEA6] shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.08em] sm:tracking-[0.1em] text-[#FFDEA6] uppercase">{selectedCity.name}</span>
            <ChevronDown size={12} className={`text-[#FFF9EE]/70 transition-transform ${cityDropdownOpen ? 'rotate-180 text-[#FFDEA6]' : ''}`} />
          </button>

          {cityDropdownOpen && (
            <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-1.5rem))] bg-[#1D1C15]/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-2 z-50 text-left animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center justify-between text-[10px]">
                <span className="font-bold tracking-[0.18em] text-[#FFDEA6] uppercase">Select Tourism Sanctuary</span>
                <span className="text-white/50">{tourismCities.length} Destinations</span>
              </div>
              <div className="space-y-1 max-h-72 overflow-y-auto scrollbar-thin">
                {tourismCities.map((city) => {
                  const isSel = selectedCity.id === city.id;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => handleSelectCity(city)}
                      className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between cursor-pointer transition-colors ${
                        isSel ? 'bg-[#006375] text-white shadow-xs' : 'text-[#FFF9EE]/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold">{city.name}</div>
                        <div className={`text-[10px] ${isSel ? 'text-[#FFDEA6]' : 'text-white/60'}`}>{city.coords} • {city.tagline}</div>
                      </div>
                      {isSel && <Check size={14} className="text-[#FFDEA6] shrink-0 ml-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="px-3.5 py-1.5 bg-[#1D1C15]/75 backdrop-blur-md rounded-full border border-white/20 flex items-center gap-2 shadow-xs text-white">
          {weatherLoading ? <RefreshCw size={13} className="text-[#FFDEA6] animate-spin shrink-0" /> : getWeatherIcon(weatherData.code)}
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
