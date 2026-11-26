import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ChevronRight, 
  ArrowLeft, 
  ArrowRight, 
  MapPin, 
  Clock, 
  CreditCard, 
  CheckCircle2, 
  Circle, 
  Star, 
  Activity, 
  Compass, 
  Sparkles, 
  ShieldCheck, 
  Calendar, 
  DollarSign, 
  Layers,
  Check,
  Plus,
  Edit2,
  Trash2,
  X,
  RotateCcw,
  AlertCircle,
  Tag,
  MessageSquare,
  Flag
} from 'lucide-react';
import { tripsStorage } from '../services/tripsStorage';
import { tripsApi } from '../services/api';
import ReportModal from '../components/ReportModal';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function toProgressTrip(apiTrip, savedTrip) {
  const experiences = Array.isArray(apiTrip.experiences) ? apiTrip.experiences.filter((item) => item && typeof item === 'object') : [];
  const previousPlaces = new Map((savedTrip?.plannedPlaces || []).map((place) => [String(place.id), place]));
  const plannedPlaces = experiences.flatMap((experience) => {
    const experienceId = String(experience._id || experience.id);
    const stops = (Array.isArray(experience.stops) ? experience.stops : [])
      .filter((stop) => stop && stop.isActive !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((stop, index) => ({
        id: `${experienceId}:stop:${stop._id || index}`,
        experienceId,
        experienceName: experience.name,
        kind: 'stop',
        order: index + 1,
        name: stop.name || '',
        address: stop.shortName || '',
        description: stop.description || '',
        coordinates: stop.coordinates || null,
        photos: (stop.images || []).map((image) => image?.url || image).filter(Boolean),
        services: (stop.services || []).filter((service) => service && service.isActive !== false),
      }));
    const venues = (Array.isArray(experience.places) ? experience.places : []).map((place, index) => ({
      id: `${experienceId}:venue:${place._id || index}`,
      experienceId,
      experienceName: experience.name,
      kind: 'venue',
      order: stops.length + index + 1,
      name: place.name || '',
      address: place.address || '',
      description: place.details || '',
      mapUrl: place.mapUrl || '',
      photos: place.photo ? [place.photo] : [],
      services: [],
    }));
    return [...stops, ...venues];
  }).map((place) => {
    const previous = previousPlaces.get(place.id);
    return {
      ...previous,
      ...place,
      visited: previous?.visited || false,
      visitedAt: previous?.visitedAt || null,
      whatDid: previous?.whatDid || '',
      paidAmount: previous?.paidAmount || 0,
      rating: previous?.rating || 0,
      review: previous?.review || '',
      notes: previous?.notes || '',
    };
  });

  return {
    ...savedTrip,
    id: String(apiTrip._id || apiTrip.id),
    title: apiTrip.title || '',
    destination: apiTrip.destination || '',
    startDate: apiTrip.startDate || null,
    endDate: apiTrip.endDate || null,
    startTime: apiTrip.startTime || '',
    endTime: apiTrip.endTime || '',
    duration: apiTrip.duration || '',
    travelers: apiTrip.travelers || '',
    travelType: apiTrip.travelType || '',
    budget: Number(apiTrip.budget) || 0,
    targetBudget: Number(apiTrip.budget) || 0,
    notes: apiTrip.notes || '',
    experiences,
    memories: Array.isArray(apiTrip.memories) ? apiTrip.memories : [],
    plannedPlaces,
    expenses: savedTrip?.expenses || [],
    actualExpenses: savedTrip?.actualExpenses || 0,
    allocatedCost: 0,
    apiManaged: true,
    status: savedTrip?.status || 'in-progress',
  };
}

export default function TripProgress() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  // Load the specific trip by tripId from tripsStorage, falling back safely if needed
  const [trip, setTrip] = useState(() => {
    return tripsStorage.getTripById(tripId) || tripsStorage.getActiveTrip();
  });

  const [activeGlobally, setActiveGlobally] = useState(() => {
    return tripsStorage.getActiveTripId() === tripId;
  });
  const [tripLoading, setTripLoading] = useState(false);
  const [tripLoadError, setTripLoadError] = useState('');

  // Active section tab: 'places' | 'expenses' | 'reviews'
  const [activeTab, setActiveTab] = useState('places');
  const [placeFilter, setPlaceFilter] = useState('all'); // 'all' | 'unvisited' | 'visited'
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('all');

  // Modals state
  const [visitModal, setVisitModal] = useState({
    isOpen: false,
    place: null,
    whatDid: '',
    paidAmount: '',
    rating: 5,
    review: ''
  });

  const [expenseModal, setExpenseModal] = useState({
    isOpen: false,
    isEdit: false,
    id: null,
    title: '',
    category: 'Food & Culinary',
    amount: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [reportModalState, setReportModalState] = useState({
    isOpen: false,
    place: ''
  });

  const [toast, setToast] = useState({ show: false, msg: '' });

  // Load saved trip/experience details from MongoDB and merge local visit notes.
  useEffect(() => {
    let mounted = true;
    const loadTrip = async () => {
      const cached = tripsStorage.getTripById(tripId);
      if (cached) setTrip(cached);
      if (!localStorage.getItem('token') || !/^[a-f\d]{24}$/i.test(tripId || '')) return;
      setTripLoading(true);
      setTripLoadError('');
      try {
        const response = await tripsApi.getTripById(tripId);
        const persisted = response?.data?.trip;
        if (!persisted) throw new Error('The saved trip was not returned by the server.');
        const normalized = toProgressTrip(persisted, cached);
        tripsStorage.saveTrip(normalized);
        const stored = tripsStorage.getTripById(tripId) || normalized;
        if (mounted) {
          setTrip(stored);
          setActiveGlobally(tripsStorage.getActiveTripId() === stored.id);
        }
      } catch (error) {
        if (mounted) setTripLoadError(error.message || 'Could not load the saved trip.');
      } finally {
        if (mounted) setTripLoading(false);
      }
    };
    loadTrip();
    return () => { mounted = false; };
  }, [tripId]);

  const refreshTrip = () => {
    const fresh = tripsStorage.getTripById(tripId);
    if (fresh) {
      setTrip({ ...fresh });
      setActiveGlobally(tripsStorage.getActiveTripId() === fresh.id);
    }
  };

  const showToast = (msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 2500);
  };

  const handleSetGloballyActive = () => {
    if (trip?.id) {
      tripsStorage.setActiveTripId(trip.id);
      setActiveGlobally(true);
      showToast('Trip set as globally active.');
    }
  };

  if (!trip) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 w-full max-w-[1440px] mx-auto py-16 px-4 text-center space-y-4 flex flex-col items-center justify-center">
          <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">Trip Not Found</h2>
          <p className="text-sm text-[#626053]">The trip ID "{tripId}" could not be located in your saved ledger.</p>
          <button
            type="button"
            onClick={() => navigate('/trips')}
            className="px-6 py-2.5 bg-[#006375] text-white rounded-xl text-xs font-semibold cursor-pointer"
          >
            Return to My Trips
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  // Calculate planned vs actual metrics
  const plannedPlaces = trip.plannedPlaces || [];
  const visitedPlaces = plannedPlaces.filter((p) => Boolean(p.visited));
  const unvisitedPlaces = plannedPlaces.filter((p) => !Boolean(p.visited));
  const visitedCount = visitedPlaces.length;
  const totalPlacesCount = plannedPlaces.length;
  const completionPercentage = totalPlacesCount > 0 
    ? Math.round((visitedCount / totalPlacesCount) * 100) 
    : 0;

  // Actual expenses calculation
  const expensesList = Array.isArray(trip.expenses) ? trip.expenses : [];
  const placesExpensesTotal = plannedPlaces.reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
  const placesPaidTotal = placesExpensesTotal;
  const generalExpensesTotal = expensesList.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const totalActualExpenses = placesExpensesTotal + generalExpensesTotal;

  const targetBudget = Number(trip.targetBudget) || 0;
  const allocatedCost = Number(trip.allocatedCost) || 0;
  const remainingBudget = targetBudget - totalActualExpenses;
  const isOverBudget = targetBudget > 0 && totalActualExpenses > targetBudget;
  const isInProgress = trip.status === 'in-progress';

  // Rated places with reviews
  const reviewsList = plannedPlaces.filter((p) => p.visited && (p.rating > 0 || (p.review && p.review.trim() !== '')));
  const avgRating = reviewsList.length > 0 
    ? (reviewsList.reduce((sum, p) => sum + p.rating, 0) / reviewsList.length).toFixed(1) 
    : '0.0';

  // --- Handlers: Planned vs Visited ---
  const handleOpenVisitModal = (place) => {
    setVisitModal({
      isOpen: true,
      place,
      whatDid: place.whatDid || '',
      paidAmount: place.paidAmount ? String(place.paidAmount) : String(place.estimatedCost || 0),
      rating: place.rating || 5,
      review: place.review || ''
    });
  };

  const handleSaveVisitModal = (e) => {
    e.preventDefault();
    if (!visitModal.place) return;

    const parsedPaid = Number(visitModal.paidAmount) || 0;
    tripsStorage.togglePlaceVisited(trip.id, visitModal.place.id, true, {
      whatDid: visitModal.whatDid,
      paidAmount: parsedPaid,
      rating: Number(visitModal.rating) || 5,
      review: visitModal.review
    });

    setVisitModal({ isOpen: false, place: null, whatDid: '', paidAmount: '', rating: 5, review: '' });
    refreshTrip();
    showToast(`Marked "${visitModal.place.name}" as visited!`);
  };

  const handleUndoVisited = (placeId, placeName) => {
    tripsStorage.togglePlaceVisited(trip.id, placeId, false);
    refreshTrip();
    showToast(`Reverted "${placeName}" to unvisited planned stop.`);
  };

  // --- Handlers: Expenses ---
  const handleOpenAddExpense = () => {
    setExpenseModal({
      isOpen: true,
      isEdit: false,
      id: null,
      title: '',
      category: 'Food & Culinary',
      amount: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleOpenEditExpense = (exp) => {
    setExpenseModal({
      isOpen: true,
      isEdit: true,
      id: exp.id,
      title: exp.title,
      category: exp.category,
      amount: String(exp.amount),
      date: exp.date || new Date().toISOString().split('T')[0]
    });
  };

  const handleSaveExpense = (e) => {
    e.preventDefault();
    const amountNum = Number(expenseModal.amount) || 0;
    if (!expenseModal.title.trim()) {
      showToast('Please enter an expense title.');
      return;
    }

    if (expenseModal.isEdit && expenseModal.id) {
      tripsStorage.updateExpense(trip.id, expenseModal.id, {
        title: expenseModal.title,
        category: expenseModal.category,
        amount: amountNum,
        date: expenseModal.date
      });
      showToast('Expense updated successfully.');
    } else {
      tripsStorage.addExpense(trip.id, {
        title: expenseModal.title,
        category: expenseModal.category,
        amount: amountNum,
        date: expenseModal.date
      });
      showToast('New expense recorded.');
    }

    setExpenseModal({ isOpen: false, isEdit: false, id: null, title: '', category: 'Food & Culinary', amount: '', date: '' });
    refreshTrip();
  };

  const handleDeleteExpense = (expId) => {
    tripsStorage.deleteExpense(trip.id, expId);
    refreshTrip();
    showToast('Expense deleted.');
  };

  // Filtered places
  const displayedPlaces = plannedPlaces.filter((p) => {
    if (placeFilter === 'unvisited') return !p.visited;
    if (placeFilter === 'visited') return p.visited;
    return true;
  });

  // Filtered expenses
  const displayedExpenses = expensesList.filter((e) => {
    if (expenseCategoryFilter === 'all') return true;
    return e.category === expenseCategoryFilter;
  });

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 w-full max-w-[1440px] mx-auto py-6 sm:py-10 px-4 sm:px-8 lg:px-14 text-[#1D1C15] space-y-8">
      {tripLoading && <div role="status" className="rounded-xl border border-[#CEE7EB] bg-white p-3 text-sm text-[#006375]">Refreshing saved trip details…</div>}
      {tripLoadError && <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{tripLoadError} Showing any locally saved progress.</div>}
      
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-24 right-6 z-50 bg-[#006375] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-4 border border-[#CEE7EB]">
          <CheckCircle2 size={16} />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Top Breadcrumbs & Back Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-[#888577]">
          <Link to="/" className="hover:text-[#006375]">Home</Link>
          <ChevronRight size={13} className="text-[#888577]/60" />
          <Link to="/trips" className="hover:text-[#006375]">My Journey</Link>
          <ChevronRight size={13} className="text-[#888577]/60" />
          <span className="text-[#1D1C15] font-semibold">Track Progress: {trip.title}</span>
        </nav>

        <button
          type="button"
          onClick={() => navigate('/trips')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006375] hover:text-[#004d5b] cursor-pointer self-start sm:self-auto"
        >
          <ArrowLeft size={14} />
          <span>Back to All Saved Trips</span>
        </button>
      </div>

      {/* Header Row: Title, Destination, Unique Trip ID & Actions */}
      <div className="bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3">
            
            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-2.5">
              {isInProgress ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6F3F5] text-[#006375] border border-[#CEE7EB]">
                  <span className="w-2 h-2 rounded-full bg-[#006375] animate-pulse"></span>
                  <span>Trip Status: In Progress</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F5EFE6] text-[#936C17] border border-[#E7E2D7]">
                  <Check size={13} className="text-[#936C17]" />
                  <span>Trip Status: Confirmed Itinerary</span>
                </span>
              )}

              {activeGlobally && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#006375] text-white text-[10px] font-bold uppercase tracking-wider">
                  Active
                </span>
              )}

              {/* Unique ID Badge */}
              <span className="text-xs font-mono text-[#888577] bg-[#F5EFE6] px-2.5 py-0.5 rounded-md border border-[#E7E2D7]">
                ID: {trip.id}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
              {trip.title}
            </h1>
            {!!trip.experiences?.length && localStorage.getItem('token') && (
              <Link
                to={`/memories/create?tripId=${encodeURIComponent(trip.id)}&experienceId=${encodeURIComponent(trip.experiences[0]._id || trip.experiences[0].id)}`}
                className="inline-flex min-h-10 items-center rounded-xl bg-[#006375] px-4 py-2 text-xs font-semibold text-white hover:bg-[#004f5e]"
              >
                Share a memory from this trip
              </Link>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#626053]">
              <span className="flex items-center gap-1 font-medium">
                <MapPin size={14} className="text-[#006375]" />
                {trip.destination}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock size={14} className="text-[#006375]" />
                {trip.duration || `${trip.days} Days`}
              </span>
              <span>•</span>
              <span>{trip.travelers} ({trip.travelType})</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-auto">
            {isInProgress ? (
              <button
                type="button"
                onClick={() => {
                  tripsStorage.setActiveTripId(trip.id);
                  navigate('/trips/build');
                }}
                className="px-4 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Continue Planning</span>
                <ArrowRight size={13} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  tripsStorage.setActiveTripId(trip.id);
                  navigate('/trips/adventure');
                }}
                className="px-4 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>View Itinerary</span>
                <ArrowRight size={13} />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                tripsStorage.setActiveTripId(trip.id);
                navigate('/trips/adventure');
              }}
              className="px-4 py-2.5 bg-white hover:bg-[#F5EFE6] border border-[#E7E2D7] text-[#1D1C15] text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Day Schedule
            </button>

            <button
              type="button"
              onClick={() => setReportModalState({ isOpen: true, place: trip.destination })}
              className="px-3.5 py-2.5 bg-[#FFFDF9] hover:bg-[#F5EFE6] border border-[#E7E2D7] text-[#936C17] text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
              title="Report an issue or provide feedback about this journey"
            >
              <Flag size={13} className="text-[#936C17]" />
              <span>Report Issue</span>
            </button>

            {!activeGlobally && (
              <button
                type="button"
                onClick={handleSetGloballyActive}
                className="px-3.5 py-2.5 bg-[#F5EFE6] hover:bg-[#E7E2D7] text-[#006375] text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Set as Active
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Summary Cards: Completion, Planned Budget, Actual Expenses & Budget Margin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Dynamic Completion Percentage */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-xs text-[#888577]">
            <span className="font-bold uppercase tracking-wider">Trip Completion</span>
            <Activity size={15} className="text-[#006375]" />
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-serif font-bold text-[#006375]">
              {completionPercentage}%
            </span>
            <span className="text-xs text-[#626053]">
              {visitedCount} of {totalPlacesCount} stops visited
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 rounded-full bg-[#F5EFE6] overflow-hidden">
            <div 
              className="h-full bg-[#006375] rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Card 2: Planned Target Budget */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#888577]">
            <span className="font-bold uppercase tracking-wider">Target Budget</span>
            <CreditCard size={15} className="text-[#936C17]" />
          </div>
          <span className="text-2xl font-serif font-bold text-[#1D1C15] block">
            {targetBudget > 0 ? `${targetBudget.toLocaleString()} EGP` : 'Not set'}
          </span>
          {allocatedCost > 0 && <span className="text-xs text-[#626053] block">Allocated Plan: {allocatedCost.toLocaleString()} EGP</span>}
        </div>

        {/* Card 3: Actual Expenses */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#888577]">
            <span className="font-bold uppercase tracking-wider">Actual Expenses</span>
            <DollarSign size={15} className={isOverBudget ? "text-amber-700" : "text-emerald-700"} />
          </div>
          <span className={`text-2xl font-serif font-bold block ${isOverBudget ? 'text-amber-800' : 'text-emerald-800'}`}>
            {totalActualExpenses.toLocaleString()} EGP
          </span>
          <span className="text-xs text-[#626053] block">
            {totalActualExpenses === 0 ? 'No expenses logged yet' : `${placesPaidTotal.toLocaleString()} places + ${generalExpensesTotal.toLocaleString()} ledger`}
          </span>
        </div>

        {/* Card 4: Budget Variance & Margin */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#888577]">
            <span className="font-bold uppercase tracking-wider">Budget Status</span>
            <ShieldCheck size={15} className={isOverBudget ? "text-amber-600" : "text-[#006375]"} />
          </div>

          {targetBudget > 0 ? <><div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-serif font-bold ${isOverBudget ? 'text-amber-700' : 'text-[#006375]'}`}>
              {Math.abs(remainingBudget).toLocaleString()} EGP
            </span>
            <span className="text-xs font-semibold text-[#626053]">
              {isOverBudget ? 'Over Budget' : 'Remaining'}
            </span>
          </div>

          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
            isOverBudget 
              ? 'bg-amber-100 text-amber-900 border border-amber-300' 
              : 'bg-[#E6F3F5] text-[#006375] border border-[#CEE7EB]'
          }`}>
            {isOverBudget 
              ? `⚠ Over cap by ${Math.abs(remainingBudget).toLocaleString()} EGP` 
              : `✓ Under target budget`}
          </span></> : <p className="text-xs text-[#626053]">No budget was set for this trip.</p>}
        </div>

      </div>

      {/* Navigation Tabs: Places | Expenses | Reviews */}
      <div className="flex items-center gap-4 sm:gap-6 border-b border-[#E7E2D7] text-xs sm:text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('places')}
          className={`pb-3 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'places'
              ? 'text-[#006375] font-bold border-b-2 border-[#006375]'
              : 'text-[#888577] hover:text-[#1D1C15]'
          }`}
        >
          <Layers size={16} />
          <span>Planned vs. Visited ({visitedCount}/{totalPlacesCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('expenses')}
          className={`pb-3 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'expenses'
              ? 'text-[#006375] font-bold border-b-2 border-[#006375]'
              : 'text-[#888577] hover:text-[#1D1C15]'
          }`}
        >
          <CreditCard size={16} />
          <span>Expense Tracker ({expensesList.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={`pb-3 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'reviews'
              ? 'text-[#006375] font-bold border-b-2 border-[#006375]'
              : 'text-[#888577] hover:text-[#1D1C15]'
          }`}
        >
          <Star size={16} />
          <span>Ratings & Reviews ({reviewsList.length})</span>
        </button>
      </div>

      {/* TAB 1: PLANNED VS. ACTUALLY VISITED */}
      {activeTab === 'places' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15]">
                Planned Places vs. Actually Visited
              </h2>
              <p className="text-xs text-[#626053] mt-1">
                Every stop starts unvisited. Tap "Mark as Visited" to log what you did, exact amount paid, and rate the experience.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 p-1 bg-[#F5EFE6] rounded-xl self-start sm:self-auto text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPlaceFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  placeFilter === 'all' ? 'bg-white text-[#1D1C15] shadow-2xs' : 'text-[#888577] hover:text-[#1D1C15]'
                }`}
              >
                All ({totalPlacesCount})
              </button>
              <button
                type="button"
                onClick={() => setPlaceFilter('unvisited')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  placeFilter === 'unvisited' ? 'bg-white text-[#1D1C15] shadow-2xs' : 'text-[#888577] hover:text-[#1D1C15]'
                }`}
              >
                Planned Only ({unvisitedPlaces.length})
              </button>
              <button
                type="button"
                onClick={() => setPlaceFilter('visited')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  placeFilter === 'visited' ? 'bg-white text-[#006375] shadow-2xs' : 'text-[#888577] hover:text-[#1D1C15]'
                }`}
              >
                Visited ({visitedCount})
              </button>
            </div>
          </div>

          {/* Places List */}
          <div className="space-y-4">
            {displayedPlaces.map((place, idx) => (
              <div 
                key={place.id || idx}
                className={`bg-[#FFFDF9] rounded-2xl border p-5 sm:p-6 shadow-xs transition-all ${
                  place.visited 
                    ? 'border-emerald-300 ring-1 ring-emerald-200/60' 
                    : 'border-[#E7E2D7] hover:border-[#006375]/40'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                  
                  {/* Left: Thumbnail & Info */}
                  <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    {place.photos && place.photos.length > 0 && (
                      <div className="w-full sm:w-36 h-28 rounded-xl overflow-hidden bg-[#E7E2D7] shrink-0">
                        <img 
                          src={place.photos[0]} 
                          alt={place.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#E6F3F5] text-[#006375]">
                          {place.kind === 'venue' ? 'Venue' : `Stop ${String(place.order || idx + 1).padStart(2, '0')}`}
                        </span>

                        {place.visited ? (
                          <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                            <CheckCircle2 size={13} className="text-emerald-600" />
                            <span>Actually Visited</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F5EFE6] text-[#888577]">
                            <Circle size={11} />
                            <span>Planned (Not Visited)</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-serif font-bold text-[#1D1C15]">
                        {place.name}
                      </h3>
                      {place.experienceName && <p className="text-[11px] font-semibold text-[#006375]">{place.experienceName}</p>}

                      {place.address && <div className="flex items-center gap-1.5 text-xs text-[#626053]">
                        <MapPin size={13} className="text-[#006375] shrink-0" />
                        <span>{place.address}</span>
                      </div>}
                      {place.description && <p className="max-w-3xl text-xs leading-relaxed text-[#626053]">{place.description}</p>}
                      {place.mapUrl && <a href={place.mapUrl} target="_blank" rel="noreferrer" className="inline-flex text-xs font-semibold text-[#006375] hover:underline">Open map</a>}
                      {!!place.services?.length && <ul className="space-y-1.5 rounded-xl bg-white p-3 text-xs text-[#626053]">
                        {place.services.map((service) => <li key={service._id || service.name}>
                          <span className="font-semibold text-[#1D1C15]">{service.name}</span>
                          {service.description && <span>: {service.description}</span>}
                          {service.isIncluded === false && <span> · {Number(service.price || 0).toLocaleString()} {service.currency || 'EGP'} {service.pricingType === 'per_person' ? 'per person' : 'per group'}</span>}
                          {!!service.options?.length && <ul className="ml-4 mt-1 list-disc">{service.options.map((option) => <li key={option._id || option.name}>{option.name}{option.isDefault ? ' (default)' : ''} · {Number(option.price || 0).toLocaleString()} {service.currency || 'EGP'}</li>)}</ul>}
                        </li>)}
                      </ul>}

                      {(place.duration || place.timeSlot || Number(place.estimatedCost) > 0) && <div className="flex flex-wrap items-center gap-3 text-xs text-[#888577] pt-1">
                        {(place.duration || place.timeSlot) && <span className="flex items-center gap-1"><Clock size={12} className="text-[#936C17]" />{[place.duration, place.timeSlot].filter(Boolean).join(' · ')}</span>}
                        {Number(place.estimatedCost) > 0 && <span>Estimated Cost: <strong className="text-[#006375]">{Number(place.estimatedCost).toLocaleString()} EGP</strong></span>}
                      </div>}

                      {/* Logged details if visited */}
                      {place.visited && (
                        <div className="mt-3 p-3 bg-white rounded-xl border border-emerald-100 text-xs space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1 text-[#936C17]">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star 
                                  key={star} 
                                  size={13} 
                                  className={star <= (place.rating || 5) ? 'fill-[#936C17] text-[#936C17]' : 'text-slate-300'} 
                                />
                              ))}
                              <span className="text-xs font-bold text-[#1D1C15] ml-1">
                                {place.rating ? `${place.rating}.0 / 5.0` : '5.0'}
                              </span>
                            </div>

                            <span className="font-bold text-emerald-800">
                              Paid Amount: {place.paidAmount ? `${place.paidAmount.toLocaleString()} EGP` : '0 EGP'}
                            </span>
                          </div>

                          {place.whatDid && (
                            <p className="text-[#626053]">
                              <strong className="text-[#1D1C15]">What was done: </strong>
                              {place.whatDid}
                            </p>
                          )}

                          {place.review && (
                            <blockquote className="border-l-2 border-[#006375] pl-2.5 italic text-[#55534A] text-[11px]">
                              "{place.review}"
                            </blockquote>
                          )}
                        </div>
                      )}

                    </div>
                  </div>

                  {/* Right Actions: Mark Visited / Edit / Undo & Report */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#E7E2D7]">
                    {place.visited ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenVisitModal(place)}
                          className="px-4 py-2 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Edit2 size={13} />
                          <span>Edit Visit & Review</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleUndoVisited(place.id, place.name)}
                          className="px-3 py-1.5 bg-[#F5EFE6] hover:bg-rose-50 hover:text-rose-700 text-[#626053] text-xs font-medium rounded-xl transition-all cursor-pointer flex items-center gap-1"
                        >
                          <RotateCcw size={12} />
                          <span>Undo Visited</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenVisitModal(place)}
                        className="px-4 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
                      >
                        <CheckCircle2 size={15} />
                        <span>Mark as Visited</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setReportModalState({ isOpen: true, place: place.name })}
                      className="text-[11px] text-[#888577] hover:text-[#936C17] flex items-center gap-1 transition-colors cursor-pointer pt-1"
                      title={`Report inaccurate information or safety concern for ${place.name}`}
                    >
                      <Flag size={11} className="text-[#936C17]" />
                      <span>Report Place Issue</span>
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: ACTUAL EXPENSE TRACKER */}
      {activeTab === 'expenses' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15]">
                Actual Expense Tracker
              </h2>
              <p className="text-xs text-[#626053] mt-1">
                Record, edit, and organize every expense incurred during this journey. Totals update dynamically against your budget.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAddExpense}
              className="px-4 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Plus size={15} />
              <span>Add Actual Expense</span>
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {['all', 'Food & Culinary', 'Accommodation', 'Transit & Logistics', 'Curated Experiences', 'Tips & Miscellaneous'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setExpenseCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                  expenseCategoryFilter === cat
                    ? 'bg-[#006375] text-white shadow-xs'
                    : 'bg-white border border-[#E7E2D7] text-[#626053] hover:bg-[#F5EFE6]'
                }`}
              >
                {cat === 'all' ? `All Expenses (${expensesList.length})` : cat}
              </button>
            ))}
          </div>

          {/* Expenses Table / Cards */}
          {displayedExpenses.length === 0 ? (
            <div className="bg-[#FFFDF9] rounded-2xl border border-dashed border-[#E7E2D7] p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#F5EFE6] text-[#006375] flex items-center justify-center mx-auto">
                <CreditCard size={22} />
              </div>
              <h3 className="text-base font-serif font-bold text-[#1D1C15]">No Expenses Logged Yet</h3>
              <p className="text-xs text-[#626053] max-w-md mx-auto">
                Click "+ Add Actual Expense" to record transit, snacks, meals, tips, or extra workshops.
              </p>
              <button
                type="button"
                onClick={handleOpenAddExpense}
                className="px-4 py-2 bg-[#006375] text-white text-xs font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1"
              >
                <Plus size={13} />
                <span>Log First Expense</span>
              </button>
            </div>
          ) : (
            <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] overflow-hidden shadow-xs divide-y divide-[#E7E2D7]">
              {displayedExpenses.map((exp) => (
                <div key={exp.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#FFF9EE]/50 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1D1C15]">{exp.title}</span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#E6F3F5] text-[#006375]">
                        {exp.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#888577]">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {exp.date}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto">
                    <span className="text-base sm:text-lg font-serif font-bold text-[#006375]">
                      {exp.amount.toLocaleString()} EGP
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEditExpense(exp)}
                        className="p-2 text-[#626053] hover:text-[#006375] hover:bg-[#F5EFE6] rounded-lg transition-colors cursor-pointer"
                        title="Edit expense"
                      >
                        <Edit2 size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="p-2 text-[#888577] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete expense"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Expense Tracker Bottom Financial Summary */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-xs space-y-1">
              <span className="text-[#888577] block uppercase tracking-wider font-bold">Total Actual Spend</span>
              <span className="text-2xl font-serif font-bold text-[#1D1C15]">
                {totalActualExpenses.toLocaleString()} EGP
              </span>
              <span className="text-[#626053] block text-[11px]">
                Places: {placesExpensesTotal.toLocaleString()} EGP · Ledger: {generalExpensesTotal.toLocaleString()} EGP
              </span>
            </div>

            <div className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              isOverBudget ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-[#E6F3F5] text-[#006375]'
            }`}>
              {isOverBudget 
                ? `Exceeds Target Budget by ${(totalActualExpenses - targetBudget).toLocaleString()} EGP`
                : `${remainingBudget.toLocaleString()} EGP Remaining under Budget`}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: RATINGS & REVIEWS SUMMARY */}
      {activeTab === 'reviews' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15]">
                Ratings & Voyager Reviews
              </h2>
              <p className="text-xs text-[#626053] mt-1">
                Your personal ratings and reviews recorded for visited stops along this trip.
              </p>
            </div>

            {reviewsList.length > 0 && (
              <div className="flex items-center gap-2 bg-[#FFFDF9] border border-[#E7E2D7] px-4 py-2 rounded-xl self-start sm:self-auto">
                <Star size={16} className="fill-[#936C17] text-[#936C17]" />
                <span className="font-serif font-bold text-base text-[#1D1C15]">{avgRating}</span>
                <span className="text-xs text-[#888577]">Average Rating ({reviewsList.length} reviews)</span>
              </div>
            )}
          </div>

          {reviewsList.length === 0 ? (
            <div className="bg-[#FFFDF9] rounded-2xl border border-dashed border-[#E7E2D7] p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#F5EFE6] text-[#936C17] flex items-center justify-center mx-auto">
                <Star size={22} />
              </div>
              <h3 className="text-base font-serif font-bold text-[#1D1C15]">No Reviews Logged Yet</h3>
              <p className="text-xs text-[#626053] max-w-md mx-auto">
                Once you mark places as visited in the "Planned vs. Visited" tab, your ratings and written reflections will appear here.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('places')}
                className="px-4 py-2 bg-[#006375] text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Go to Places List
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviewsList.map((place) => (
                <div key={place.id} className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 shadow-xs space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-[#006375] uppercase tracking-wider block">
                        Stop 0{place.order} · {place.address}
                      </span>
                      <h4 className="text-base font-serif font-bold text-[#1D1C15] mt-0.5">
                        {place.name}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenVisitModal(place)}
                      className="p-1.5 text-[#626053] hover:text-[#006375] rounded-lg cursor-pointer"
                      title="Edit review"
                    >
                      <Edit2 size={13} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1 text-[#936C17]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        size={14} 
                        className={star <= (place.rating || 5) ? 'fill-[#936C17] text-[#936C17]' : 'text-slate-300'} 
                      />
                    ))}
                    <span className="text-xs font-bold text-[#1D1C15] ml-1.5">
                      {place.rating}.0 / 5.0
                    </span>
                  </div>

                  {place.whatDid && (
                    <p className="text-xs text-[#626053]">
                      <strong className="text-[#1D1C15]">Activity: </strong>
                      {place.whatDid}
                    </p>
                  )}

                  {place.review && (
                    <blockquote className="border-l-2 border-[#006375] pl-3 italic text-xs text-[#55534A] leading-relaxed">
                      "{place.review}"
                    </blockquote>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-[#888577] pt-2 border-t border-[#E7E2D7]/60">
                    <span>Paid: {place.paidAmount ? `${place.paidAmount.toLocaleString()} EGP` : '0 EGP'}</span>
                    <span>{place.reviewCreatedAt ? new Date(place.reviewCreatedAt).toLocaleDateString() : 'Recently'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* MODAL 1: LOG VISIT, RATING & REVIEW */}
      {visitModal.isOpen && visitModal.place && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setVisitModal({ ...visitModal, isOpen: false })}
          />

          <div className="relative w-full max-w-lg bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-3 border-b border-[#E7E2D7] pb-4">
              <div>
                <span className="text-[11px] font-bold text-[#006375] uppercase tracking-wider block">
                  Log Place Visit
                </span>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                  {visitModal.place.name}
                </h3>
                <span className="text-xs text-[#888577] block mt-0.5">
                  {visitModal.place.address}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setVisitModal({ ...visitModal, isOpen: false })}
                className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveVisitModal} className="space-y-4 text-xs">
              {/* What did you do */}
              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">
                  What did you actually do?
                </label>
                <input 
                  type="text"
                  value={visitModal.whatDid}
                  onChange={(e) => setVisitModal({ ...visitModal, whatDid: e.target.value })}
                  placeholder="e.g., Coastal cliff walk, photography check, hot sage tea"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                />
              </div>

              {/* Amount paid */}
              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">
                  How much did you pay at this stop? (EGP)
                </label>
                <input 
                  type="number"
                  value={visitModal.paidAmount}
                  onChange={(e) => setVisitModal({ ...visitModal, paidAmount: e.target.value })}
                  placeholder="e.g., 650"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                />
              </div>

              {/* 5-Star Rating */}
              <div>
                <label className="font-bold text-[#1D1C15] block mb-1.5">
                  Your Rating (1 to 5 Stars)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setVisitModal({ ...visitModal, rating: star })}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star 
                        size={22} 
                        className={star <= visitModal.rating ? 'fill-[#936C17] text-[#936C17]' : 'text-[#E7E2D7]'} 
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#936C17] ml-2">
                    {visitModal.rating} of 5 Stars
                  </span>
                </div>
              </div>

              {/* Short Review */}
              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">
                  Short Review & Notes
                </label>
                <textarea 
                  rows={3}
                  value={visitModal.review}
                  onChange={(e) => setVisitModal({ ...visitModal, review: e.target.value })}
                  placeholder="Share authentic tips, timing advice, or memories for fellow voyagers..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15] resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E7E2D7]">
                <button
                  type="button"
                  onClick={() => setVisitModal({ ...visitModal, isOpen: false })}
                  className="px-4 py-2.5 rounded-xl border border-[#E7E2D7] text-[#626053] hover:bg-[#F5EFE6] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Save Visited & Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD / EDIT EXPENSE */}
      {expenseModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setExpenseModal({ ...expenseModal, isOpen: false })}
          />

          <div className="relative w-full max-w-md bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-3 border-b border-[#E7E2D7] pb-4">
              <div>
                <span className="text-[11px] font-bold text-[#006375] uppercase tracking-wider block">
                  {expenseModal.isEdit ? 'Edit Actual Expense' : 'Log New Actual Expense'}
                </span>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                  {expenseModal.isEdit ? 'Update Record' : 'Record Expense'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setExpenseModal({ ...expenseModal, isOpen: false })}
                className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">
                  Expense Description
                </label>
                <input 
                  type="text"
                  required
                  value={expenseModal.title}
                  onChange={(e) => setExpenseModal({ ...expenseModal, title: e.target.value })}
                  placeholder="e.g., Bedouin dinner tea, 4x4 desert transit"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                />
              </div>

              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">
                  Category
                </label>
                <select
                  value={expenseModal.category}
                  onChange={(e) => setExpenseModal({ ...expenseModal, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                >
                  <option value="Food & Culinary">Food & Culinary</option>
                  <option value="Accommodation">Accommodation</option>
                  <option value="Transit & Logistics">Transit & Logistics</option>
                  <option value="Curated Experiences">Curated Experiences</option>
                  <option value="Tips & Miscellaneous">Tips & Miscellaneous</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#1D1C15] block mb-1">
                    Amount (EGP)
                  </label>
                  <input 
                    type="number"
                    required
                    min="0"
                    value={expenseModal.amount}
                    onChange={(e) => setExpenseModal({ ...expenseModal, amount: e.target.value })}
                    placeholder="e.g., 450"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#1D1C15] block mb-1">
                    Date
                  </label>
                  <input 
                    type="date"
                    required
                    value={expenseModal.date}
                    onChange={(e) => setExpenseModal({ ...expenseModal, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E7E2D7]">
                <button
                  type="button"
                  onClick={() => setExpenseModal({ ...expenseModal, isOpen: false })}
                  className="px-4 py-2.5 rounded-xl border border-[#E7E2D7] text-[#626053] hover:bg-[#F5EFE6] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  {expenseModal.isEdit ? 'Update Expense' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Field Report Modal */}
      <ReportModal
        isOpen={reportModalState.isOpen}
        onClose={() => setReportModalState({ isOpen: false, place: '' })}
        initialTripTitle={trip.title}
        initialTripId={trip.id}
        initialPlace={reportModalState.place || trip.destination}
        onReportSubmitted={(newRep) => {
          showToast(`Report "${newRep.title}" filed! View in Reports dossier.`);
        }}
      />

      </main>

      <Footer />
    </div>
  );
}
