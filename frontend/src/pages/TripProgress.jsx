import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, CreditCard, Layers, Star } from 'lucide-react';
import ReportModal from '../components/ReportModal';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useTripProgress from '../hooks/useTripProgress';
import TripProgressHeader from '../components/trip/TripProgressHeader';
import TripPlacesTab from '../components/trip/TripPlacesTab';
import TripExpensesTab from '../components/trip/TripExpensesTab';
import TripReviewsTab from '../components/trip/TripReviewsTab';
import TripProgressModals from '../components/trip/TripProgressModals';

// TripProgress page: orchestrates trip tracking via `useTripProgress` and modular tab components.
export default function TripProgress() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const vm = useTripProgress(tripId);

  if (!vm.trip) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 w-full max-w-[1440px] mx-auto py-16 px-4 text-center space-y-4 flex flex-col items-center justify-center">
          <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">Trip Not Found</h2>
          <p className="text-sm text-[#626053]">The trip ID &quot;{tripId}&quot; could not be located in your saved ledger.</p>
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

  const { trip } = vm;

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 w-full max-w-[1440px] mx-auto py-6 sm:py-10 px-4 sm:px-8 lg:px-14 text-[#1D1C15] space-y-8">
        {vm.tripLoading && (
          <div role="status" className="rounded-xl border border-[#CEE7EB] bg-white p-3 text-sm text-[#006375]">
            Refreshing saved trip details…
          </div>
        )}
        {vm.tripLoadError && (
          <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {vm.tripLoadError} Showing any locally saved progress.
          </div>
        )}

        {vm.toast.show && (
          <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#006375] text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center justify-between gap-3 text-xs font-semibold animate-in fade-in slide-in-from-bottom-4 border border-[#CEE7EB]">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={17} className="shrink-0 text-emerald-300" />
              <span className="leading-snug">{vm.toast.msg}</span>
            </div>
            {vm.toast.actionLabel && vm.toast.onAction && (
              <button
                type="button"
                onClick={vm.toast.onAction}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-white text-[#006375] hover:bg-[#FFF9EE] font-bold text-[11px] transition-colors cursor-pointer"
              >
                {vm.toast.actionLabel}
              </button>
            )}
          </div>
        )}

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

        <TripProgressHeader
          trip={trip}
          isInProgress={vm.isInProgress}
          activeGlobally={vm.activeGlobally}
          completionPercentage={vm.completionPercentage}
          visitedCount={vm.visitedCount}
          totalPlacesCount={vm.totalPlacesCount}
          targetBudget={vm.targetBudget}
          allocatedCost={vm.allocatedCost}
          totalActualExpenses={vm.totalActualExpenses}
          placesPaidTotal={vm.placesPaidTotal}
          generalExpensesTotal={vm.generalExpensesTotal}
          remainingBudget={vm.remainingBudget}
          isOverBudget={vm.isOverBudget}
          onSetGloballyActive={vm.handleSetGloballyActive}
          onReportTrip={() => vm.setReportModalState({ isOpen: true, place: trip.destination })}
          onViewPlaces={() => {
            vm.setActiveTab('places');
            document.getElementById('trip-tabs')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Navigation Tabs */}
        <div id="trip-tabs" className="flex items-center gap-4 sm:gap-6 border-b border-[#E7E2D7] text-xs sm:text-sm font-semibold">
          {[
            { id: 'places', icon: Layers, label: `Planned vs. Visited (${vm.visitedCount}/${vm.totalPlacesCount})` },
            { id: 'expenses', icon: CreditCard, label: `Expense Tracker (${vm.expensesList.length})` },
            { id: 'reviews', icon: Star, label: `Ratings & Reviews (${vm.visitedCount})` },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => vm.setActiveTab(tab.id)}
                className={`pb-3 transition-all cursor-pointer flex items-center gap-2 ${
                  vm.activeTab === tab.id ? 'text-[#006375] font-bold border-b-2 border-[#006375]' : 'text-[#888577] hover:text-[#1D1C15]'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {vm.activeTab === 'places' && (
          <TripPlacesTab
            displayedPlaces={vm.displayedPlaces}
            totalPlacesCount={vm.totalPlacesCount}
            unvisitedCount={vm.unvisitedPlaces.length}
            visitedCount={vm.visitedCount}
            placeFilter={vm.placeFilter}
            setPlaceFilter={vm.setPlaceFilter}
            onMarkVisited={vm.handleQuickMarkVisited}
            onOpenVisitModal={vm.handleOpenVisitModal}
            onUndoVisited={vm.handleUndoVisited}
            onGoToReviews={() => vm.setActiveTab('reviews')}
            onReportPlace={(placeName) => vm.setReportModalState({ isOpen: true, place: placeName })}
          />
        )}

        {vm.activeTab === 'expenses' && (
          <TripExpensesTab
            expensesList={vm.expensesList}
            displayedExpenses={vm.displayedExpenses}
            expenseCategoryFilter={vm.expenseCategoryFilter}
            setExpenseCategoryFilter={vm.setExpenseCategoryFilter}
            placesExpensesTotal={vm.placesExpensesTotal}
            generalExpensesTotal={vm.generalExpensesTotal}
            totalActualExpenses={vm.totalActualExpenses}
            targetBudget={vm.targetBudget}
            remainingBudget={vm.remainingBudget}
            isOverBudget={vm.isOverBudget}
            onOpenAddExpense={vm.handleOpenAddExpense}
            onOpenEditExpense={vm.handleOpenEditExpense}
            onDeleteExpense={vm.handleDeleteExpense}
          />
        )}

        {vm.activeTab === 'reviews' && (
          <TripReviewsTab
            visitedPlaces={vm.visitedPlaces}
            reviewsList={vm.reviewsList}
            avgRating={vm.avgRating}
            onEditVisit={vm.handleOpenVisitModal}
            onGoToPlaces={() => vm.setActiveTab('places')}
          />
        )}

        <TripProgressModals
          visitModal={vm.visitModal}
          setVisitModal={vm.setVisitModal}
          onSaveVisitModal={vm.handleSaveVisitModal}
          expenseModal={vm.expenseModal}
          setExpenseModal={vm.setExpenseModal}
          onSaveExpense={vm.handleSaveExpense}
        />

        <ReportModal
          isOpen={vm.reportModalState.isOpen}
          onClose={() => vm.setReportModalState({ isOpen: false, place: '' })}
          initialTripTitle={trip.title}
          initialTripId={trip.id}
          initialPlace={vm.reportModalState.place || trip.destination}
          onReportSubmitted={(newRep) => vm.showToast(`Report "${newRep.title}" filed! View in Reports dossier.`)}
        />
      </main>

      <Footer />
    </div>
  );
}
