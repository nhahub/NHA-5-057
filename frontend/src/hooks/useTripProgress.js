import { useState, useEffect } from 'react';
import { tripsStorage } from '../services/tripsStorage';
import { experiencesApi, hotelsApi, tripsApi } from '../services/api';
import { toProgressTrip } from '../utils/tripProgressHelpers';

// Manages TripProgress state, MongoDB/localStorage sync, visit & expense modals,
// and derived budget/completion metrics.
export default function useTripProgress(tripId) {
  const [trip, setTrip] = useState(() => tripsStorage.getTripById(tripId) || tripsStorage.getActiveTrip());
  const [activeGlobally, setActiveGlobally] = useState(() => tripsStorage.getActiveTripId() === tripId);
  const [tripLoading, setTripLoading] = useState(false);
  const [tripLoadError, setTripLoadError] = useState('');

  const [activeTab, setActiveTab] = useState('places');
  const [placeFilter, setPlaceFilter] = useState('all');
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('all');

  const [visitModal, setVisitModal] = useState({
    isOpen: false,
    place: null,
    whatDid: '',
    paidAmount: '',
    rating: 5,
    review: '',
  });

  const [expenseModal, setExpenseModal] = useState({
    isOpen: false,
    isEdit: false,
    id: null,
    title: '',
    category: 'Food & Culinary',
    amount: '',
    date: new Date().toISOString().split('T')[0],
  });

  const [addPlaceModal, setAddPlaceModal] = useState({
    isOpen: false,
    name: '',
    visitDate: new Date().toISOString().split('T')[0],
    price: '',
    location: '',
    category: 'Landmark',
    notes: '',
  });
  const [nearbySuggestions, setNearbySuggestions] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);

  const KNOWN_GOVS = ['Cairo', 'Giza', 'Luxor', 'Aswan', 'Alexandria', 'Red Sea', 'South Sinai', 'Siwa', 'Faiyum'];

  const categoryToPlacesType = (cat) => {
    if (cat === 'Hotel / Stay') return 'hotels';
    if (cat === 'Restaurant / Cafe') return 'restaurants';
    if (cat === 'Landmark' || cat === 'Museum' || cat === 'Market / Souk') return 'attractions';
    return null;
  };

  useEffect(() => {
    if (!addPlaceModal.isOpen || !trip) return;
    const placeType = categoryToPlacesType(addPlaceModal.category);
    if (!placeType) {
      setNearbySuggestions([]);
      return;
    }

    let active = true;
    const fetchNearbyByCategory = async () => {
      setNearbyLoading(true);
      try {
        const destText = `${trip.destination || ''} ${trip.title || ''}`.toLowerCase();
        const matchedGov = KNOWN_GOVS.find((g) => destText.includes(g.toLowerCase())) || 'All';
        const searchHint = trip.title || (matchedGov === 'All' ? trip.destination : '');
        const res = await hotelsApi.getHotels({
          type: placeType,
          governorate: matchedGov,
          search: searchHint || '',
        });
        if (!active) return;
        setNearbySuggestions((res?.data?.hotels || []).slice(0, 6));
      } catch {
        if (active) setNearbySuggestions([]);
      } finally {
        if (active) setNearbyLoading(false);
      }
    };

    fetchNearbyByCategory();
    return () => {
      active = false;
    };
  }, [addPlaceModal.isOpen, addPlaceModal.category, trip]);

  const [reportModalState, setReportModalState] = useState({
    isOpen: false,
    targetType: 'trip',
    targetId: null,
    initialPlace: '',
  });

  const [toast, setToast] = useState({ show: false, msg: '', actionLabel: '', onAction: null });

  // Sync persisted trip from MongoDB & merge with local progress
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
    return () => {
      mounted = false;
    };
  }, [tripId]);

  const refreshTrip = () => {
    const fresh = tripsStorage.getTripById(tripId);
    if (fresh) {
      setTrip({ ...fresh });
      setActiveGlobally(tripsStorage.getActiveTripId() === fresh.id);
    }
  };

  const showToast = (msg, options = {}) => {
    setToast({
      show: true,
      msg,
      actionLabel: options.actionLabel || '',
      onAction: options.onAction || null,
    });
    setTimeout(() => setToast({ show: false, msg: '', actionLabel: '', onAction: null }), options.duration || 3000);
  };

  const dismissToast = () => {
    setToast({ show: false, msg: '', actionLabel: '', onAction: null });
  };

  const handleQuickMarkVisited = (place) => {
    if (!place || !trip?.id) return;
    tripsStorage.togglePlaceVisited(trip.id, place.id, true, {
      rating: place.rating || 0,
      review: place.review || '',
      whatDid: place.whatDid || '',
      paidAmount: place.paidAmount || 0,
    });
    refreshTrip();
    showToast(`Saved "${place.name}"! You can rate & review it from Ratings & Reviews.`, {
      actionLabel: 'Rate from here →',
      duration: 6000,
      onAction: () => {
        setActiveTab('reviews');
        dismissToast();
      },
    });
  };

  const handleSetGloballyActive = () => {
    if (trip?.id) {
      tripsStorage.setActiveTripId(trip.id);
      setActiveGlobally(true);
      showToast('Trip set as globally active.');
    }
  };

  const handleOpenVisitModal = (place) => {
    setVisitModal({
      isOpen: true,
      place,
      whatDid: place.whatDid || '',
      paidAmount: place.paidAmount ? String(place.paidAmount) : String(place.estimatedCost || 0),
      rating: place.rating || 5,
      review: place.review || '',
    });
  };

  const handleSaveVisitModal = async (e) => {
    e.preventDefault();
    if (!visitModal.place) return;
    const parsedPaid = Number(visitModal.paidAmount) || 0;
    const numericRating = Number(visitModal.rating) || 5;
    tripsStorage.togglePlaceVisited(trip.id, visitModal.place.id, true, {
      whatDid: visitModal.whatDid,
      paidAmount: parsedPaid,
      rating: numericRating,
      review: visitModal.review,
    });

    const expId = visitModal.place.experienceId;
    if (localStorage.getItem('token') && expId && /^[a-f\d]{24}$/i.test(String(expId))) {
      try {
        await experiencesApi.addReview(expId, {
          rating: numericRating,
          review: visitModal.review,
          whatDid: visitModal.whatDid,
          placeName: visitModal.place.name,
        });
      } catch {
        // Keep local review saved even if network sync fails
      }
    }

    const savedName = visitModal.place.name;
    setVisitModal({ isOpen: false, place: null, whatDid: '', paidAmount: '', rating: 5, review: '' });
    refreshTrip();
    showToast(`Saved visit & rating for "${savedName}"!`);
  };

  const handleUndoVisited = (placeId, placeName) => {
    tripsStorage.togglePlaceVisited(trip.id, placeId, false);
    refreshTrip();
    showToast(`Reverted "${placeName}" to unvisited planned stop.`);
  };

  const handleOpenAddExpense = () => {
    setExpenseModal({
      isOpen: true,
      isEdit: false,
      id: null,
      title: '',
      category: 'Food & Culinary',
      amount: '',
      date: new Date().toISOString().split('T')[0],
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
      date: exp.date || new Date().toISOString().split('T')[0],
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
        date: expenseModal.date,
      });
      showToast('Expense updated successfully.');
    } else {
      tripsStorage.addExpense(trip.id, {
        title: expenseModal.title,
        category: expenseModal.category,
        amount: amountNum,
        date: expenseModal.date,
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

  const handleOpenAddPlace = () => {
    setAddPlaceModal({
      isOpen: true,
      name: '',
      visitDate: new Date().toISOString().split('T')[0],
      price: '',
      location: trip?.destination || '',
      category: 'Landmark',
      notes: '',
    });
  };

  const handleSaveAddPlace = (e) => {
    e.preventDefault();
    const cleanName = addPlaceModal.name.trim();
    if (!cleanName) {
      showToast('Please enter the place name.');
      return;
    }
    tripsStorage.addPlaceToTrip(
      trip.id,
      {
        name: cleanName,
        visitDate: addPlaceModal.visitDate || new Date().toISOString().split('T')[0],
        price: addPlaceModal.price !== '' ? Number(addPlaceModal.price) || 0 : 0,
        location: addPlaceModal.location.trim() || trip?.destination || 'Egypt',
        category: addPlaceModal.category || 'Landmark',
        notes: addPlaceModal.notes.trim(),
        visited: true,
      },
      trip
    );
    setAddPlaceModal({
      isOpen: false,
      name: '',
      visitDate: new Date().toISOString().split('T')[0],
      price: '',
      location: '',
      category: 'Landmark',
      notes: '',
    });
    refreshTrip();
    showToast(`Added "${cleanName}" to your visited places!`);
  };

  // Derived metrics
  const plannedPlaces = trip?.plannedPlaces || [];
  const visitedPlaces = plannedPlaces.filter((p) => Boolean(p.visited));
  const unvisitedPlaces = plannedPlaces.filter((p) => !Boolean(p.visited));
  const visitedCount = visitedPlaces.length;
  const totalPlacesCount = plannedPlaces.length;
  const completionPercentage = totalPlacesCount > 0 ? Math.round((visitedCount / totalPlacesCount) * 100) : 0;

  const expensesList = Array.isArray(trip?.expenses) ? trip.expenses : [];
  const placesExpensesTotal = plannedPlaces.reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
  const generalExpensesTotal = expensesList.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const totalActualExpenses = placesExpensesTotal + generalExpensesTotal;
  const targetBudget = Number(trip?.targetBudget) || 0;
  const allocatedCost = Number(trip?.allocatedCost) || 0;
  const remainingBudget = targetBudget - totalActualExpenses;
  const isOverBudget = targetBudget > 0 && totalActualExpenses > targetBudget;
  const isInProgress = trip?.status === 'in-progress';

  const reviewsList = plannedPlaces.filter((p) => p.visited && (p.rating > 0 || (p.review && p.review.trim() !== '')));
  const avgRating =
    reviewsList.length > 0 ? (reviewsList.reduce((sum, p) => sum + p.rating, 0) / reviewsList.length).toFixed(1) : '0.0';

  const displayedPlaces = plannedPlaces.filter((p) => {
    if (placeFilter === 'unvisited') return !p.visited;
    if (placeFilter === 'visited') return p.visited;
    return true;
  });

  const displayedExpenses = expensesList.filter((e) =>
    expenseCategoryFilter === 'all' ? true : e.category === expenseCategoryFilter
  );

  return {
    trip,
    activeGlobally,
    tripLoading,
    tripLoadError,
    activeTab,
    setActiveTab,
    placeFilter,
    setPlaceFilter,
    expenseCategoryFilter,
    setExpenseCategoryFilter,
    visitModal,
    setVisitModal,
    expenseModal,
    setExpenseModal,
    addPlaceModal,
    setAddPlaceModal,
    nearbySuggestions,
    nearbyLoading,
    reportModalState,
    setReportModalState,
    toast,
    showToast,
    plannedPlaces,
    visitedPlaces,
    unvisitedPlaces,
    visitedCount,
    totalPlacesCount,
    completionPercentage,
    expensesList,
    placesExpensesTotal,
    placesPaidTotal: placesExpensesTotal,
    generalExpensesTotal,
    totalActualExpenses,
    targetBudget,
    allocatedCost,
    remainingBudget,
    isOverBudget,
    isInProgress,
    reviewsList,
    avgRating,
    displayedPlaces,
    displayedExpenses,
    handleSetGloballyActive,
    handleQuickMarkVisited,
    dismissToast,
    handleOpenVisitModal,
    handleSaveVisitModal,
    handleUndoVisited,
    handleOpenAddExpense,
    handleOpenEditExpense,
    handleSaveExpense,
    handleDeleteExpense,
    handleOpenAddPlace,
    handleSaveAddPlace,
  };
}
