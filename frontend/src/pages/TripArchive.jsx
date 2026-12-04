import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';
import { memoriesApi } from '../services/api';
import useTripProgress from '../hooks/useTripProgress';
import {
  TripArchiveExpenses,
  TripArchiveHero,
  TripArchiveMemories,
  TripArchiveVisits,
} from '../components/trips/TripArchiveSections';

// Trip Archive page: orchestrates trip summary, visited stops, memories, and expenses.
export default function TripArchive() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const vm = useTripProgress(tripId);
  const [memories, setMemories] = useState([]);

  useEffect(() => {
    let active = true;
    const userId = user?._id || user?.id;
    const expIds = new Set((vm.trip?.experiences || []).map((e) => String(e?._id || e || '')).filter(Boolean));
    if (!localStorage.getItem('token') || !userId) return;

    memoriesApi.getUserMemories(userId).then((res) => {
      const list = res?.data?.memories || res?.memories || [];
      const matched = (Array.isArray(list) ? list : []).filter((m) => {
        const mTrip = String(m.trip?._id || m.trip || '');
        const mExp = String(m.experience?._id || m.experience || '');
        return mTrip === String(tripId) || (mExp && expIds.has(mExp));
      });
      if (active) setMemories(matched);
    }).catch(() => {});

    return () => { active = false; };
  }, [tripId, user, vm.trip?.experiences]);

  if (!vm.trip) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 max-w-xl mx-auto py-20 px-4 text-center space-y-4">
          <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">
            {vm.tripLoading ? 'Loading trip archive...' : 'Trip Archive Not Found'}
          </h2>
          {!vm.tripLoading && (
            <button type="button" onClick={() => navigate('/profile')} className="px-5 py-2.5 bg-[#006375] text-white text-xs font-semibold rounded-xl cursor-pointer">
              Back to Profile
            </button>
          )}
        </div>
        <Footer />
      </div>
    );
  }

  const { trip, visitedPlaces, totalPlacesCount, avgRating, expensesList, totalActualExpenses } = vm;
  const isCompleted = trip.status === 'confirmed' || (totalPlacesCount > 0 && visitedPlaces.length === totalPlacesCount);
  const kpis = [
    { label: 'Visits', value: `${visitedPlaces.length} / ${totalPlacesCount}`, color: 'text-[#1D1C15]' },
    { label: 'Avg Rating', value: `${avgRating} ★`, color: 'text-[#765400]' },
    { label: 'Memories', value: memories.length, color: 'text-[#006375]' },
    { label: 'Spent', value: `${totalActualExpenses.toLocaleString()} EGP`, color: 'text-[#1D1C15]' },
  ];

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans text-[#1D1C15]">
      <Navbar />
      <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav className="flex items-center gap-1.5 text-[#888577]">
            <Link to="/profile" className="hover:text-[#006375]">Profile</Link>
            <ChevronRight size={13} />
            <Link to="/trips" className="hover:text-[#006375]">Trips</Link>
            <ChevronRight size={13} />
            <span className="text-[#1D1C15] font-semibold">Trip Archive</span>
          </nav>
          <div className="flex items-center gap-2">
            <Link to={`/trips/${trip.id || tripId}/progress`} className="px-3.5 py-2 rounded-xl bg-white border border-[#E7E2D7] text-xs font-semibold text-[#006375] hover:bg-[#F5EFE6]">
              Open Trip Tracker
            </Link>
            <button type="button" onClick={() => navigate('/profile')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#006375] text-white text-xs font-semibold hover:bg-[#004f5e] cursor-pointer">
              <ArrowLeft size={13} /><span>Back to Profile</span>
            </button>
          </div>
        </div>

        <TripArchiveHero trip={trip} kpis={kpis} isCompleted={isCompleted} />
        <TripArchiveVisits trip={trip} tripId={tripId} visitedPlaces={visitedPlaces} />
        <TripArchiveMemories trip={trip} memories={memories} />
        <TripArchiveExpenses expensesList={expensesList} />
      </main>
      <Footer />
    </div>
  );
}
