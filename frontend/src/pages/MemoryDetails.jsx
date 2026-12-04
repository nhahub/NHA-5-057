import { useParams, Link, useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft, ArrowRight, ChevronRight, Compass } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import MemoryCard from '../components/common/MemoryCard';
import ReportModal from '../components/modals/ReportModal';
import useMemoryDetails from '../hooks/useMemoryDetails';
import MemoryHeaderSection from '../components/memory/MemoryHeaderSection';
import MemoryGallerySection from '../components/memory/MemoryGallerySection';
import MemoryReflectionsSection from '../components/memory/MemoryReflectionsSection';
import MemorySidebar from '../components/memory/MemorySidebar';

// MemoryDetails page: orchestrates memory chronicle data via `useMemoryDetails` and modular sections.
export default function MemoryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const vm = useMemoryDetails(id);

  if (vm.loading) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-4">
          <div className="w-10 h-10 border-3 border-[#006375] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold tracking-wider text-[#006375] uppercase">
            Loading Sacred Memory Chronicle...
          </span>
        </div>
        <Footer />
      </div>
    );
  }

  if (vm.error || !vm.memory) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#F3EDE2] text-[#006375] flex items-center justify-center border border-[#EFE8DA] shadow-xs">
            <Compass size={30} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">Chronicle Not Found</h2>
          <p className="text-sm text-[#3E484C] max-w-md">{vm.error || 'This memory chronicle could not be located.'}</p>
          <button
            type="button"
            onClick={() => navigate('/memories')}
            className="bg-[#006375] hover:bg-[#004f5e] text-white px-6 py-2.5 rounded-full font-semibold text-xs tracking-wider transition-all shadow-xs cursor-pointer"
          >
            Explore All Memories
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-[#3E484C] flex-wrap">
          <Link to="/" className="hover:text-[#006375] transition-colors">Home</Link>
          <ChevronRight size={13} className="text-[#8A857C]" />
          <Link to="/memories" className="hover:text-[#006375] transition-colors">Memories</Link>
          <ChevronRight size={13} className="text-[#8A857C]" />
          <span className="text-[#1D1C15] font-semibold truncate max-w-[200px] sm:max-w-md">{vm.title}</span>
        </nav>

        <div className="mb-6">
          <Link to="/memories" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006375] hover:text-[#004f5e] transition-colors group">
            <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Memories Archive</span>
          </Link>
        </div>

        <MemoryHeaderSection
          memory={vm.memory}
          associatedExperience={vm.associatedExperience}
          title={vm.title}
          authorName={vm.authorName}
          authorAvatar={vm.authorAvatar}
          authorRole={vm.authorRole}
          location={vm.location}
          createdAtFormatted={vm.createdAtFormatted}
          rating={vm.rating}
          liked={vm.liked}
          likesCount={vm.likesCount}
          isLiking={vm.isLiking}
          copied={vm.copied}
          saved={vm.saved}
          onLike={vm.handleLike}
          onShare={vm.handleShare}
          onToggleSave={vm.handleToggleSave}
          onReport={() => vm.setIsReportModalOpen(true)}
        />

        <MemoryGallerySection
          images={vm.images}
          safeIdx={vm.safeIdx}
          activeImage={vm.activeImage}
          title={vm.title}
          location={vm.location}
          onSelectImage={vm.setActiveImageIdx}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <MemoryReflectionsSection
            description={vm.description}
            location={vm.location}
            reflections={vm.reflections}
            isAuthenticated={vm.isAuthenticated}
            currentUser={vm.currentUser}
            isAdmin={vm.isAdmin}
            newReflectionText={vm.newReflectionText}
            setNewReflectionText={vm.setNewReflectionText}
            isSubmittingReflection={vm.isSubmittingReflection}
            reflectionError={vm.reflectionError}
            onAddReflection={vm.handleAddReflection}
            onDeleteReflection={vm.handleDeleteReflection}
          />

          <MemorySidebar
            associatedExperience={vm.associatedExperience}
            title={vm.title}
            location={vm.location}
            mapCoords={vm.mapCoords}
          />
        </div>

        {vm.relatedMemories.length > 0 && (
          <section className="mt-16 sm:mt-20 pt-10 border-t border-[#E7E2D7] space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-[#765400] uppercase tracking-[0.2em] block mb-1">
                  MORE STORIES TO DISCOVER
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">Related Egyptian Chronicles</h3>
              </div>
              <Link to="/memories" className="text-xs sm:text-sm font-semibold text-[#006375] hover:text-[#004f5e] inline-flex items-center gap-1.5">
                <span>View all archives</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {vm.relatedMemories.map((related) => (
                <MemoryCard key={related._id || related.id} memory={related} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />

      <ReportModal
        isOpen={vm.isReportModalOpen}
        onClose={() => vm.setIsReportModalOpen(false)}
        initialPlace={vm.location}
        initialTargetType="memory"
        initialTargetId={vm.memory?._id || id}
      />
    </div>
  );
}
