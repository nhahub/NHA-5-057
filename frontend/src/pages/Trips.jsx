import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Compass, Calendar, MapPin, DollarSign, Plus, 
  ArrowRight, CheckCircle2, Clock, Sparkles, RefreshCw, AlertCircle,
  Activity, Flag
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { tripsApi } from '../services/api';
import { tripsStorage } from '../services/tripsStorage';
import PreferencesModal from '../components/trip-planner/PreferencesModal';

const Trips = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadAllTrips = async () => {
    try {
      setLoading(true);
      let backendTrips = [];
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await tripsApi.getTrips();
          const list = res?.data?.trips || res?.trips || res?.data || [];
          if (Array.isArray(list)) {
            backendTrips = list;
          }
        } catch (err) {
          console.warn('Trips fetch from database:', err?.message);
        }
      }

      // Read local trips from tripsStorage
      const localTrips = tripsStorage.getAllTrips() || [];
      const normalizedLocal = localTrips.map((t) => {
        const places = Array.isArray(t.plannedPlaces) ? t.plannedPlaces : [];
        const visitedCount = places.filter((p) => p.visited).length;
        const totalPlaces = places.length;
        return {
          _id: t.id,
          id: t.id,
          title: t.title,
          destination: t.destination,
          status: t.status === 'confirmed' ? 'Confirmed' : (t.status === 'in-progress' ? 'Ongoing' : 'Planned'),
          budget: t.targetBudget || t.allocatedCost || 0,
          coverImage: t.coverImage || places[0]?.photos?.[0] || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
          notes: t.notes || (totalPlaces > 0 ? `${totalPlaces} planned sanctuaries across ${t.destination}.` : 'Curated slow-travel expedition.'),
          startDate: t.startDate,
          endDate: t.endDate,
          dateRange: t.dateRange,
          experiences: places,
          visitedCount,
          totalPlaces,
          isLocal: true,
        };
      });

      // Combine backend + local avoiding duplicate titles or IDs
      const combined = [...backendTrips];
      normalizedLocal.forEach((lt) => {
        const exists = combined.some(
          (bt) => (bt._id && bt._id === lt._id) || (bt.id && bt.id === lt.id) || (bt.title && bt.title === lt.title)
        );
        if (!exists) {
          combined.push(lt);
        }
      });

      setTrips(combined);
    } catch (err) {
      console.warn('Trips aggregation error:', err);
      setTrips([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllTrips();
  }, []);

  const handlePlanCreated = (newTrip) => {
    loadAllTrips();
    const targetId = newTrip?.id || newTrip?._id;
    if (targetId) {
      navigate(`/trips/${targetId}/progress`);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Breadcrumb / Kicker */}
        <div className="flex items-center gap-2 mb-3">
          <span className="w-5 h-[1.5px] bg-[#006375]"></span>
          <span className="text-xs font-semibold tracking-[0.2em] text-[#006375] uppercase">
            VOYAGER LOGBOOK • CURATED EXPEDITIONS
          </span>
        </div>

        {/* Page Heading & Actions */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl sm:text-5xl font-serif text-[#1D1C15] tracking-tight">
              Expeditions & Itineraries
            </h1>
            <p className="text-sm sm:text-base text-[#446271] mt-2 max-w-2xl leading-relaxed">
              Curate, track, and chronicle your slow-travel journeys across Egypt's ancient sanctuaries, coastal residencies, and desert oases.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 bg-[#936C17] hover:bg-[#7a5912] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Plus size={16} />
              <span>Plan New Expedition</span>
            </button>

            <Link
              to="/reports"
              className="px-4 py-2.5 bg-white hover:bg-[#F5EFE6] text-[#936C17] border border-[#E7E2D7] text-xs sm:text-sm font-semibold rounded-full shadow-2xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Flag size={14} />
              <span>Traveler Reports</span>
            </Link>

            <Link
              to="/experiences"
              className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Compass size={16} />
              <span>Explore Sanctuaries</span>
            </Link>
          </div>
        </div>

        {/* Loading Indicator */}
        {loading && (
          <div className="p-8 text-center bg-white/70 rounded-2xl border border-[#E7E2D7] my-8 flex items-center justify-center gap-2.5 text-[#006375] text-xs font-semibold">
            <RefreshCw size={16} className="animate-spin" />
            <span>Loading planned itineraries...</span>
          </div>
        )}

        {/* Trips Grid */}
        {!loading && trips.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {trips.map((trip) => {
              const tripId = trip._id || trip.id;
              const isCompleted = trip.status === 'Completed';
              const isOngoing = trip.status === 'Ongoing';
              const hasProgress = typeof trip.totalPlaces === 'number' && trip.totalPlaces > 0;

              return (
                <div
                  key={tripId}
                  className="bg-white rounded-3xl overflow-hidden border border-[#EFE8DA] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  {/* Trip Cover Image */}
                  <div className="relative h-48 w-full bg-[#1D1C15] overflow-hidden">
                    <img
                      src={trip.coverImage || trip.experiences?.[0]?.images?.[0] || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'}
                      alt={trip.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"></div>

                    {/* Status Badge */}
                    <div className="absolute top-4 left-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase backdrop-blur-md shadow-xs ${
                        isCompleted 
                          ? 'bg-emerald-500/90 text-white' 
                          : isOngoing 
                          ? 'bg-[#936C17]/90 text-white' 
                          : 'bg-white/90 text-[#006375]'
                      }`}>
                        {isCompleted ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        <span>{trip.status || 'Planned'}</span>
                      </span>
                    </div>

                    {/* Budget Badge */}
                    <div className="absolute bottom-3 right-4 px-3 py-1 rounded-full bg-[#1D1C15]/80 backdrop-blur-md text-[11px] font-semibold text-[#FFDEA6]">
                      {Number(trip.budget || 0).toLocaleString()} EGP Budget
                    </div>
                  </div>

                  {/* Trip Card Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#006375] font-semibold">
                        <MapPin size={13} />
                        <span className="truncate">{trip.destination}</span>
                      </div>

                      <h3 className="text-xl font-serif font-bold text-[#1D1C15] leading-snug group-hover:text-[#006375] transition-colors">
                        {trip.title}
                      </h3>

                      {/* Sanctuaries & Progress info */}
                      <div className="flex flex-wrap items-center gap-2">
                        {trip.experiences?.length > 0 && (
                          <div className="flex items-center gap-1.5 text-xs text-[#006375] font-semibold bg-[#E6F3F5] px-2.5 py-1 rounded-lg w-fit">
                            <Compass size={12} />
                            <span>{trip.experiences.length} {trip.experiences.length === 1 ? 'Sanctuary' : 'Sanctuaries'}</span>
                          </div>
                        )}

                        {hasProgress && (
                          <div className="flex items-center gap-1.5 text-xs text-[#936C17] font-semibold bg-[#FFF4DC] px-2.5 py-1 rounded-lg w-fit">
                            <CheckCircle2 size={12} />
                            <span>{trip.visitedCount} / {trip.totalPlaces} Visited</span>
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-[#446271] line-clamp-3 leading-relaxed">
                        {trip.notes || 'A curated cultural residency exploring regional history, slow transport, and local culinary traditions.'}
                      </p>
                    </div>

                    {/* Card Bottom Info & Actions */}
                    <div className="pt-4 border-t border-[#F3EDE2] flex flex-col gap-3">
                      <div className="flex items-center justify-between text-xs text-[#8A857C]">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-[#936C17]" />
                          <span>
                            {trip.dateRange ? trip.dateRange : (
                              trip.startDate 
                                ? `${new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${trip.endDate ? new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Ongoing'}`
                                : 'Flexible Dates'
                            )}
                          </span>
                        </div>

                        <Link
                          to="/profile"
                          className="text-[#888577] hover:text-[#006375] font-semibold hover:underline inline-flex items-center gap-1 text-[11px]"
                        >
                          <span>Dossier</span>
                          <ArrowRight size={12} />
                        </Link>
                      </div>

                      {/* Prominent Action Button: Track Progress */}
                      <div className="flex items-center gap-2 pt-1">
                        <Link
                          to={`/trips/${tripId}/progress`}
                          className="w-full py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl transition-all inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer active:scale-98"
                        >
                          <Activity size={13} />
                          <span>Track Trip Progress</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State when 0 trips exist */}
        {!loading && trips.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#EFE8DA] max-w-lg mx-auto my-12 space-y-4 shadow-2xs">
            <div className="w-16 h-16 rounded-full bg-[#F5EFE6] text-[#006375] flex items-center justify-center mx-auto">
              <Compass size={32} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
              No expeditions planned yet
            </h3>
            <p className="text-xs text-[#446271] leading-relaxed max-w-sm mx-auto">
              Start building your slow-travel expedition now with custom dates, itineraries, and budget tracking.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="px-5 py-2.5 bg-[#936C17] hover:bg-[#7a5912] text-white text-xs font-semibold rounded-full shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} />
                <span>Plan New Expedition</span>
              </button>

              <Link
                to="/experiences"
                className="px-5 py-2.5 bg-white hover:bg-[#F5EFE6] text-[#1D1C15] border border-[#E7E2D7] text-xs font-semibold rounded-full shadow-2xs transition-colors inline-flex items-center gap-1.5"
              >
                <Compass size={14} className="text-[#006375]" />
                <span>Browse Experiences</span>
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Preferences Modal for Planning Expeditions */}
      <PreferencesModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onPlanCreated={handlePlanCreated}
      />

      <Footer />
    </div>
  );
};

export default Trips;
