import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Check,
  Clock,
  CreditCard,
  DollarSign,
  Flag,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { tripsStorage } from '../../services/tripsStorage';

// Displays the trip summary banner (status, CTAs) and the 4 KPI summary cards.
export default function TripProgressHeader({
  trip,
  isInProgress,
  activeGlobally,
  completionPercentage,
  visitedCount,
  totalPlacesCount,
  targetBudget,
  allocatedCost,
  totalActualExpenses,
  placesPaidTotal,
  generalExpensesTotal,
  remainingBudget,
  isOverBudget,
  onSetGloballyActive,
  onReportTrip,
  onViewPlaces,
}) {
  const navigate = useNavigate();

  return (
    <>
      <div className="bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {isInProgress ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6F3F5] text-[#006375] border border-[#CEE7EB]">
                  <span className="w-2 h-2 rounded-full bg-[#006375] animate-pulse" />
                  <span>Trip Status: In Progress</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F5EFE6] text-[#765400] border border-[#E7E2D7]">
                  <Check size={13} className="text-[#765400]" />
                  <span>Trip Status: Confirmed Itinerary</span>
                </span>
              )}

              {activeGlobally && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#006375] text-white text-[10px] font-bold uppercase tracking-wider">
                  Active
                </span>
              )}

              <span className="text-xs font-mono text-[#888577] bg-[#F5EFE6] px-2.5 py-0.5 rounded-md border border-[#E7E2D7]">
                ID: {trip.id}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">{trip.title}</h1>

            {!!trip.experiences?.length && localStorage.getItem('token') && (
              <Link
                to={`/memories/create?tripId=${encodeURIComponent(trip.id)}&experienceId=${encodeURIComponent(
                  trip.experiences[0]._id || trip.experiences[0].id
                )}`}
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
              <span>
                {trip.travelers} ({trip.travelType})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => {
                tripsStorage.setActiveTripId(trip.id);
                if (isInProgress) {
                  navigate('/experiences');
                } else {
                  onViewPlaces?.();
                }
              }}
              className="px-4 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isInProgress ? 'Continue Planning' : 'View Itinerary'}</span>
              <ArrowRight size={13} />
            </button>

            <button
              type="button"
              onClick={() => {
                tripsStorage.setActiveTripId(trip.id);
                onViewPlaces?.();
              }}
              className="px-4 py-2.5 bg-white hover:bg-[#F5EFE6] border border-[#E7E2D7] text-[#1D1C15] text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Day Schedule
            </button>

            <button
              type="button"
              onClick={() => navigate(`/trips/${trip.id}/archive`)}
              className="px-4 py-2.5 bg-white hover:bg-[#F5EFE6] border border-[#E7E2D7] text-[#006375] text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Trip Archive
            </button>

            <button
              type="button"
              onClick={onReportTrip}
              className="px-3.5 py-2.5 bg-[#FFFDF9] hover:bg-[#F5EFE6] border border-[#E7E2D7] text-[#765400] text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
              title="Report an issue or provide feedback about this journey"
            >
              <Flag size={13} className="text-[#765400]" />
              <span>Report Issue</span>
            </button>

            {!activeGlobally && (
              <button
                type="button"
                onClick={onSetGloballyActive}
                className="px-3.5 py-2.5 bg-[#F5EFE6] hover:bg-[#E7E2D7] text-[#006375] text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Set as Active
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-xs text-[#888577]">
            <span className="font-bold uppercase tracking-wider">Trip Completion</span>
            <Activity size={15} className="text-[#006375]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-serif font-bold text-[#006375]">{completionPercentage}%</span>
            <span className="text-xs text-[#626053]">
              {visitedCount} of {totalPlacesCount} stops visited
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#F5EFE6] overflow-hidden">
            <div className="h-full bg-[#006375] rounded-full transition-all duration-500" style={{ width: `${completionPercentage}%` }} />
          </div>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#888577]">
            <span className="font-bold uppercase tracking-wider">Target Budget</span>
            <CreditCard size={15} className="text-[#765400]" />
          </div>
          <span className="text-2xl font-serif font-bold text-[#1D1C15] block">
            {targetBudget > 0 ? `${targetBudget.toLocaleString()} EGP` : 'Not set'}
          </span>
          {allocatedCost > 0 && <span className="text-xs text-[#626053] block">Allocated Plan: {allocatedCost.toLocaleString()} EGP</span>}
        </div>

        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#888577]">
            <span className="font-bold uppercase tracking-wider">Actual Expenses</span>
            <DollarSign size={15} className={isOverBudget ? 'text-amber-700' : 'text-emerald-700'} />
          </div>
          <span className={`text-2xl font-serif font-bold block ${isOverBudget ? 'text-amber-800' : 'text-emerald-800'}`}>
            {totalActualExpenses.toLocaleString()} EGP
          </span>
          <span className="text-xs text-[#626053] block">
            {totalActualExpenses === 0
              ? 'No expenses logged yet'
              : `${placesPaidTotal.toLocaleString()} places + ${generalExpensesTotal.toLocaleString()} ledger`}
          </span>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#888577]">
            <span className="font-bold uppercase tracking-wider">Budget Status</span>
            <ShieldCheck size={15} className={isOverBudget ? 'text-amber-600' : 'text-[#006375]'} />
          </div>
          {targetBudget > 0 ? (
            <>
              <div className="flex items-baseline gap-1.5">
                <span className={`text-2xl font-serif font-bold ${isOverBudget ? 'text-amber-700' : 'text-[#006375]'}`}>
                  {Math.abs(remainingBudget).toLocaleString()} EGP
                </span>
                <span className="text-xs font-semibold text-[#626053]">{isOverBudget ? 'Over Budget' : 'Remaining'}</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  isOverBudget ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-[#E6F3F5] text-[#006375] border border-[#CEE7EB]'
                }`}
              >
                {isOverBudget ? `⚠ Over cap by ${Math.abs(remainingBudget).toLocaleString()} EGP` : '✓ Under target budget'}
              </span>
            </>
          ) : (
            <p className="text-xs text-[#626053]">No budget was set for this trip.</p>
          )}
        </div>
      </div>
    </>
  );
}
