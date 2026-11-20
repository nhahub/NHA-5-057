import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Compass, Calendar, MapPin, DollarSign, Plus, 
  ArrowRight, CheckCircle2, Clock, Sparkles, RefreshCw, AlertCircle
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { tripsApi } from '../services/api';

const Trips = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchTrips = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem('token');
        if (token) {
          const res = await tripsApi.getTrips();
          const fetchedTrips = res?.data?.trips || res?.trips || res?.data || [];
          if (isMounted) {
            setTrips(Array.isArray(fetchedTrips) ? fetchedTrips : []);
          }
        } else {
          if (isMounted) {
            setTrips([]);
          }
        }
      } catch (err) {
        console.warn('Trips fetch from database:', err?.message);
        if (isMounted) {
          setTrips([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTrips();
    return () => { isMounted = false; };
  }, []);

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

        {/* Page Heading & Action */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl sm:text-5xl font-serif text-[#1D1C15] tracking-tight">
              Expeditions & Itineraries
            </h1>
            <p className="text-sm sm:text-base text-[#446271] mt-2 max-w-2xl leading-relaxed">
              Curate, track, and chronicle your slow-travel journeys across Egypt's ancient sanctuaries, coastal residencies, and desert oases.
            </p>
          </div>

          <div className="flex items-center gap-3">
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
              const isCompleted = trip.status === 'Completed';
              const isOngoing = trip.status === 'Ongoing';

              return (
                <div
                  key={trip._id}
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

                      {trip.experiences?.length > 0 && (
                        <div className="flex items-center gap-1.5 text-xs text-[#006375] font-semibold bg-[#E6F3F5] px-2.5 py-1 rounded-lg w-fit">
                          <Compass size={12} />
                          <span>{trip.experiences.length} {trip.experiences.length === 1 ? 'Sanctuary' : 'Sanctuaries'} Attached</span>
                        </div>
                      )}

                      <p className="text-xs text-[#446271] line-clamp-3 leading-relaxed">
                        {trip.notes || 'A curated cultural residency exploring regional history, slow transport, and local culinary traditions.'}
                      </p>
                    </div>

                    {/* Card Bottom Info */}
                    <div className="pt-4 border-t border-[#F3EDE2] flex items-center justify-between text-xs text-[#8A857C]">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-[#936C17]" />
                        <span>
                          {trip.startDate ? new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Flexible'} – {trip.endDate ? new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Ongoing'}
                        </span>
                      </div>

                      <Link
                        to="/profile"
                        className="text-[#006375] font-semibold hover:underline inline-flex items-center gap-1"
                      >
                        <span>View Dossier</span>
                        <ArrowRight size={13} />
                      </Link>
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
              {!localStorage.getItem('token') ? 'Guest Voyager Itinerary' : 'No expeditions planned yet'}
            </h3>
            <p className="text-xs text-[#446271] leading-relaxed max-w-sm mx-auto">
              {!localStorage.getItem('token')
                ? 'Sign in to craft, save, and sync personalized Egyptian itineraries, or explore our sanctuaries to find your story.'
                : 'Your logbook has no active itineraries recorded yet. Browse our sanctuaries and add your first curated journey.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {!localStorage.getItem('token') && (
                <Link
                  to="/login"
                  className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-colors"
                >
                  Sign In to Plan
                </Link>
              )}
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

      <Footer />
    </div>
  );
};

export default Trips;
