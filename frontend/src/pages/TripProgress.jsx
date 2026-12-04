import { useParams, useNavigate, Link } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowLeft, ChevronRight, CreditCard, Layers, Star } from 'lucide-react';
import ReportModal from '../components/modals/ReportModal';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import useTripProgress from '../hooks/useTripProgress';
import TripProgressHeader from '../components/trips/TripProgressHeader';
import TripPlacesTab from '../components/trips/TripPlacesTab';
import TripExpensesTab from '../components/trips/TripExpensesTab';
import TripReviewsTab from '../components/trips/TripReviewsTab';
import TripProgressModals from '../components/trips/TripProgressModals';

const clsx = (...args) => args.filter(Boolean).join(' ');

// TripProgress page: orchestrates trip tracking via `useTripProgress` and modular tab components.
export default function TripProgress() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const vm = useTripProgress(tripId);

  if (!vm.trip) {
    return (
      <div className={clsx('min-h-screen', 'bg-[#FFF9EE]', 'flex', 'flex-col', 'justify-between', 'font-sans')}>
        <Navbar />
        <div className={clsx('flex-1', 'w-full', 'max-w-[1440px]', 'mx-auto', 'py-16', 'px-4', 'text-center', 'space-y-4', 'flex', 'flex-col', 'items-center', 'justify-center')}>
          <h2 className={clsx('text-2xl', 'font-serif', 'font-bold', 'text-[#1D1C15]')}>Trip Not Found</h2>
          <p className={clsx('text-sm', 'text-[#626053]')}>The trip ID &quot;{tripId}&quot; could not be located in your saved ledger.</p>
          <button
            type="button"
            onClick={() => navigate('/trips')}
            className={clsx('px-6', 'py-2.5', 'bg-[#006375]', 'text-white', 'rounded-xl', 'text-xs', 'font-semibold', 'cursor-pointer')}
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
    <div className={clsx('min-h-screen', 'bg-[#FFF9EE]', 'flex', 'flex-col', 'justify-between', 'font-sans', 'selection:bg-[#006375]', 'selection:text-white')}>
      <Navbar />

      <main className={clsx('flex-1', 'w-full', 'max-w-[1440px]', 'mx-auto', 'py-6', 'sm:py-10', 'px-4', 'sm:px-8', 'lg:px-14', 'text-[#1D1C15]', 'space-y-8')}>
        {vm.tripLoading && (
          <div role="status" className={clsx('rounded-xl', 'border', 'border-[#CEE7EB]', 'bg-white', 'p-3', 'text-sm', 'text-[#006375]')}>
            Refreshing saved trip details…
          </div>
        )}
        {vm.tripLoadError && (
          <div role="alert" className={clsx('rounded-xl', 'border', 'border-amber-200', 'bg-amber-50', 'p-3', 'text-sm', 'text-amber-900')}>
            {vm.tripLoadError} Showing any locally saved progress.
          </div>
        )}

        <div className={clsx('flex', 'flex-col', 'sm:flex-row', 'sm:items-center', 'justify-between', 'gap-3', 'text-xs')}>
          <nav aria-label="Breadcrumb" className={clsx('flex', 'items-center', 'flex-wrap', 'gap-1.5', 'text-[#888577]')}>
            <Link to="/" className="hover:text-[#006375]">Home</Link>
            <ChevronRight size={13} className="text-[#888577]/60" />
            <Link to="/trips" className="hover:text-[#006375]">My Journey</Link>
            <ChevronRight size={13} className="text-[#888577]/60" />
            <span className={clsx('text-[#1D1C15]', 'font-semibold')}>Track Progress: {trip.title}</span>
          </nav>

          <button
            type="button"
            onClick={() => navigate('/trips')}
            className={clsx('inline-flex', 'items-center', 'gap-1.5', 'text-xs', 'font-semibold', 'text-[#006375]', 'hover:text-[#004d5b]', 'cursor-pointer', 'self-start', 'sm:self-auto')}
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
        <div id="trip-tabs" className={clsx('flex', 'items-center', 'gap-4', 'sm:gap-6', 'border-b', 'border-[#E7E2D7]', 'text-xs', 'sm:text-sm', 'font-semibold')}>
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
                className={`pb-3 transition-all cursor-pointer flex items-center gap-2 ${vm.activeTab === tab.id ? 'text-[#006375] font-bold border-b-2 border-[#006375]' : 'text-[#888577] hover:text-[#1D1C15]'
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
            onOpenAddPlace={vm.handleOpenAddPlace}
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
          addPlaceModal={vm.addPlaceModal}
          setAddPlaceModal={vm.setAddPlaceModal}
          onSaveAddPlace={vm.handleSaveAddPlace}
          nearbySuggestions={vm.nearbySuggestions}
          nearbyLoading={vm.nearbyLoading}
          tripTitle={trip.title}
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
