import { Link } from 'react-router-dom';
import { Compass, Flag, RefreshCw, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TripCard from '../components/trips/TripCard';
import GoogleMapsTripPlanner from '../components/trips/GoogleMapsTripPlanner';
import { useTrips } from '../hooks/useTrips';

// Voyager Expeditions & Itineraries page: lists saved trips.
export default function Trips() {
  const t = useTrips();

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold tracking-[0.2em] text-[#006375] uppercase">
            VOYAGER LOGBOOK • CURATED EXPEDITIONS
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="min-w-0">
            <h1 className="text-3xl sm:text-5xl font-serif text-[#1D1C15] tracking-tight">
              Expeditions & Itineraries
            </h1>
            <p className="text-sm sm:text-base text-[#3E484C] mt-2 max-w-2xl leading-relaxed">
              Curate, track, and chronicle your slow-travel journeys across Egypt&apos;s ancient sanctuaries, coastal residencies, and desert oases.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 shrink-0">
            <Link to="/ai-curator" className="px-4 py-2.5 bg-gradient-to-r from-[#006375]/10 to-[#C89B3C]/15 hover:border-[#006375] text-[#1D1C15] border border-[#C89B3C]/40 text-xs sm:text-sm font-semibold rounded-full shadow-2xs transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer">
              <Sparkles size={14} className="text-[#765400]" /><span>Plan with AI</span>
            </Link>
            <Link to="/reports" className="px-4 py-2.5 bg-white hover:bg-[#F5EFE6] text-[#765400] border border-[#E7E2D7] text-xs sm:text-sm font-semibold rounded-full shadow-2xs transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer">
              <Flag size={14} /><span>Traveler Reports</span>
            </Link>
            <Link to="/experiences" className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer">
              <Compass size={16} /><span>Explore Sanctuaries</span>
            </Link>
          </div>
        </div>

        <GoogleMapsTripPlanner onTripCreated={() => t.loadTrips()} />

        {t.loading && (
          <div className="p-8 text-center bg-white/70 rounded-2xl border border-[#E7E2D7] my-8 flex items-center justify-center gap-2.5 text-[#006375] text-xs font-semibold">
            <RefreshCw size={16} className="animate-spin" />
            <span>Loading planned itineraries...</span>
          </div>
        )}

        {!t.loading && t.trips.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {t.trips.map((trip) => (
              <TripCard key={trip._id || trip.id} trip={trip} />
            ))}
          </div>
        )}

        {!t.loading && t.page < t.totalPages && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={t.loadMoreTrips}
              disabled={t.loadingMore}
              className="rounded-full border border-[#006375]/30 bg-white px-6 py-3 text-sm font-semibold text-[#006375] hover:bg-[#E6F3F5] disabled:cursor-wait disabled:opacity-60"
            >
              {t.loadingMore ? 'Loading trips…' : 'Load more trips'}
            </button>
          </div>
        )}

        {!t.loading && t.trips.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#EFE8DA] max-w-lg mx-auto my-12 space-y-4 shadow-2xs">
            <div className="w-16 h-16 rounded-full bg-[#F5EFE6] text-[#006375] flex items-center justify-center mx-auto">
              <Compass size={32} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#1D1C15]">No expeditions planned yet</h3>
            <p className="text-xs text-[#3E484C] leading-relaxed max-w-sm mx-auto">
              Start building your slow-travel expedition now with custom dates, itineraries, and budget tracking.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link to="/ai-curator" className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-colors inline-flex items-center gap-1.5">
                <Sparkles size={14} /><span>Plan with AI</span>
              </Link>
              <Link to="/experiences" className="px-5 py-2.5 bg-white hover:bg-[#F5EFE6] text-[#1D1C15] border border-[#E7E2D7] text-xs font-semibold rounded-full shadow-2xs transition-colors inline-flex items-center gap-1.5">
                <Compass size={14} className="text-[#006375]" /><span>Browse Experiences</span>
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
