import { useParams, Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import { CheckCircle2, Compass, Flag, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ReportModal from '../components/ReportModal';
import PreferencesModal from '../components/PreferencesModal';
import ConciergeBookingModal from '../components/ConciergeBookingModal';
import useExperienceDetails from '../hooks/useExperienceDetails';
import ExperienceHeroSection from '../components/experience/ExperienceHeroSection';
import ExperienceNarrativeSection from '../components/experience/ExperienceNarrativeSection';
import ExperienceItinerarySection from '../components/experience/ExperienceItinerarySection';
import ExperienceMemoriesSection from '../components/experience/ExperienceMemoriesSection';
import ExperienceReviewsSection from '../components/experience/ExperienceReviewsSection';
import ExperienceMapSection from '../components/experience/ExperienceMapSection';
import ExperienceRelatedSection from '../components/experience/ExperienceRelatedSection';
import ExperienceBookingBar from '../components/experience/ExperienceBookingBar';

// ExperienceDetails page: orchestrates state via `useExperienceDetails` and composes modular UI sections.
export default function ExperienceDetails() {
  const { id } = useParams();
  const vm = useExperienceDetails(id);

  if (vm.loading) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-3">
          <div className="w-8 h-8 border-2 border-[#006375] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold tracking-wider text-[#006375] uppercase">
            Loading Experience from Archive...
          </span>
        </div>
        <Footer />
      </div>
    );
  }

  if (!vm.experience) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#f3ede2] text-[#147d92] flex items-center justify-center shadow-xs border border-[#ede8dd]">
            <Compass className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">Experience Not Found</h2>
          <p className="text-[#6e797c] text-sm max-w-md">
            The requested experience could not be found or may have been updated. Explore other authentic Egyptian sanctuaries.
          </p>
          <Link
            to="/experiences"
            className="bg-[#006375] hover:bg-[#004f5e] text-white px-6 py-2.5 rounded-full font-semibold text-xs tracking-wider transition-all shadow-xs"
          >
            Return to Experiences
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const { experience } = vm;

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#fff9ee] text-[#1d1c15] selection:bg-[#ffdea6] flex flex-col justify-between font-sans">
      <Navbar />

      <div className="min-w-0 flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 flex flex-col gap-8 md:gap-14 pb-28">
        {/* Top Breadcrumbs & Report Action */}
        <nav className="flex items-center justify-between gap-4 text-[13px] font-medium text-[#6e797c] border-b border-[#ede8dd]/60 pb-4">
          <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
            <Link to="/experiences" className="hover:text-[#147d92] transition-colors">Experiences</Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#bec8cc] shrink-0" />
            <span className="text-[#1d1c15] font-semibold truncate max-w-[200px] sm:max-w-[400px]">{vm.title}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => vm.setIsReportModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#888577] hover:text-[#936c17] transition-colors py-1 px-2.5 rounded-full border border-[#ede8dd] hover:bg-[#f3ede2] cursor-pointer"
              title="Report this experience"
            >
              <Flag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Report</span>
            </button>
            <Link to="/experiences" className="flex items-center gap-1.5 text-[#147d92] hover:text-[#006375] font-bold text-[13px] transition-colors">
              <span>← Back to Experiences</span>
            </Link>
          </div>
        </nav>

        <ExperienceHeroSection
          title={vm.title}
          heroImage={vm.heroImage}
          matchPercentage={vm.matchPercentage}
          category={experience.category}
          moodTags={vm.moodTags}
          location={vm.location}
          duration={vm.duration}
          price={vm.price}
        />

        <ExperienceNarrativeSection
          matchDna={vm.matchDna}
          matchPercentage={vm.matchPercentage}
          editorialNarrative={vm.editorialNarrative}
        />

        <ExperienceItinerarySection
          itineraryStops={vm.itineraryStops}
          title={vm.title}
          heroImage={vm.heroImage}
          selectedServicesByStop={vm.selectedServicesByStop}
          onSelectionChange={vm.handleSelectionChange}
          onSaveSelection={vm.handleSaveSelection}
        />

        <ExperienceMemoriesSection
          memories={vm.memories}
          experienceId={experience._id || experience.id}
          heroImage={vm.heroImage}
          onSelectPhoto={vm.setSelectedPhoto}
        />

        <ExperienceReviewsSection experience={experience} />

        <ExperienceMapSection
          location={vm.location}
          title={vm.title}
          heroImage={vm.heroImage}
          coordsLat={vm.coordsLat}
          coordsLng={vm.coordsLng}
          hasMapCoordinates={vm.hasMapCoordinates}
          experienceMapUrl={vm.experienceMapUrl}
          milestones={vm.milestones}
          activeStopsCount={vm.activeStopsCount}
          milestoneViewMode={vm.milestoneViewMode}
          setMilestoneViewMode={vm.setMilestoneViewMode}
        />

        <ExperienceRelatedSection relatedExperiences={vm.relatedExperiences} />
      </div>

      <ExperienceBookingBar
        price={vm.totalPrice}
        additionalPrice={vm.additionalServicesPrice}
        duration={vm.duration}
        category={experience.category}
        isSaved={vm.isSaved}
        onToggleSave={vm.handleToggleSave}
        onShare={() => {
          navigator.clipboard?.writeText(window.location.href);
          vm.triggerToast('Experience link copied to clipboard!');
        }}
        onReport={() => vm.setIsReportModalOpen(true)}
        onBook={() => vm.setIsBookingModalOpen(true)}
      />

      {vm.toast.show && (
        <div className="fixed bottom-24 right-6 z-50 bg-[#1D1C15] text-[#FFDEA6] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 border border-[#E7E2D7]/20">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{vm.toast.msg}</span>
        </div>
      )}

      <ReportModal
        isOpen={vm.isReportModalOpen}
        onClose={() => vm.setIsReportModalOpen(false)}
        initialPlace={vm.location}
        initialTargetType="experience"
        initialTargetId={experience._id || experience.id || id}
      />

      <PreferencesModal
        isOpen={vm.isPreferencesModalOpen}
        onClose={() => vm.setIsPreferencesModalOpen(false)}
        experienceData={{
          id: experience._id || experience.id,
          title: vm.title,
          location: vm.location,
          image: vm.heroImage,
          price: vm.price,
          duration: vm.duration,
          durationDays: experience.durationDays ?? (experience.durationUnit === 'days' ? experience.duration : undefined),
          itinerary: { places: vm.tripItineraryStops },
        }}
        onPlanCreated={vm.handlePlanCreated}
      />

      <ConciergeBookingModal
        isOpen={vm.isBookingModalOpen}
        onClose={() => vm.setIsBookingModalOpen(false)}
        experience={{ ...experience, title: vm.title, location: vm.location, heroImage: vm.heroImage, price: vm.price, duration: vm.duration, milestones: vm.milestones }}
        onBookingConfirmed={() => {
          vm.setIsAdded(true);
          vm.triggerToast(`Expedition scheduled for "${vm.title}"!`);
        }}
      />

      <div className="bg-[#1d1c15] pb-32">
        <Footer />
      </div>
    </div>
  );
}
