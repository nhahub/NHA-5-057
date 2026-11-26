import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Flag, Info, Plus, Search } from 'lucide-react';
import { REPORT_CATEGORIES } from '../services/reportsStorage';
import { REPORT_STATUS_FILTERS, useReports } from '../hooks/useReports';
import ReportModal from '../components/ReportModal';
import ReportCard from '../components/reports/ReportCard';
import ReportDetailsModal from '../components/reports/ReportDetailsModal';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProtectedRoute from '../components/ProtectedRoute';

/**
 * Main authenticated view for tracking traveler-submitted reports and replies.
 */
function ReportsContent() {
  const {
    reports,
    filteredReports,
    metrics,
    isLoading,
    isLoadingMore,
    currentPage,
    totalPages,
    loadError,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    selectedReport,
    setSelectedReport,
    isSubmitModalOpen,
    setIsSubmitModalOpen,
    toast,
    prefill,
    refreshReports,
    loadMoreReports,
    showToast,
    resetAndOpenSubmit,
  } = useReports();

  const kpiCards = [
    { label: 'Total Filed', value: metrics.totalCount, sub: 'Reports submitted by your account', color: 'text-[#1D1C15]', labelColor: 'text-[#888577]' },
    { label: 'Submitted', value: metrics.submittedCount, sub: 'Awaiting review or a reply', color: 'text-[#006375]', labelColor: 'text-[#006375]' },
    { label: 'Under Review', value: metrics.underReviewCount, sub: 'Currently in review queue', color: 'text-[#936C17]', labelColor: 'text-[#936C17]' },
    { label: 'Resolved', value: metrics.resolvedCount, sub: 'Closed by the report team', color: 'text-emerald-800', labelColor: 'text-emerald-700' },
  ];

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 w-full max-w-[1440px] mx-auto py-8 sm:py-12 px-4 sm:px-8 lg:px-14 text-[#1D1C15] space-y-8">
        {toast.show && (
          <div className="fixed top-24 right-6 z-50 bg-[#006375] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-4 border border-[#CEE7EB]">
            <CheckCircle2 size={16} />
            <span>{toast.msg}</span>
          </div>
        )}

        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#888577]">
          <Link to="/" className="hover:text-[#006375]">Home</Link>
          <ChevronRight size={13} className="text-[#888577]/60" />
          <Link to="/trips" className="hover:text-[#006375]">My Journey</Link>
          <ChevronRight size={13} className="text-[#888577]/60" />
          <span className="text-[#1D1C15] font-semibold">Traveler Reports & Feedback</span>
        </nav>

        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#E7E2D7]">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#936C17] uppercase mb-1.5">
              <Flag size={14} className="text-[#936C17]" />
              <span>Voyager Community Watch · Report Tracking</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
              Traveler Reports & Feedback Dossier
            </h1>
            <p className="text-sm text-[#626053] mt-2 max-w-2xl leading-relaxed">
              Track the reports you submitted and follow their review status and replies from the ECHO team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsSubmitModalOpen(true)}
            className="px-5 py-3 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 self-start md:self-auto cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>Submit New Report</span>
          </button>
        </header>

        {/* Privacy Notice */}
        <div className="bg-[#FFFDF9] border border-[#CEE7EB] rounded-2xl p-4 sm:p-5 shadow-2xs flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#E6F3F5] text-[#006375] flex items-center justify-center shrink-0 mt-0.5">
            <Info size={16} />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#1D1C15] text-xs sm:text-sm">Private report tracking</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E6F3F5] text-[#006375] border border-[#CEE7EB]">
                Your reports only
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#626053] leading-relaxed">
              Your reports are saved securely and visible only to you and the authorized report team. Updates from the report team appear here when the status changes or a public reply is added.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card) => (
            <div key={card.label} className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider block ${card.labelColor}`}>{card.label}</span>
              <span className={`text-3xl font-serif font-bold block ${card.color}`}>{card.value}</span>
              <span className="text-xs text-[#626053]">{card.sub}</span>
            </div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-4 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888577]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reports by title, place, or trip..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-xs text-[#1D1C15] outline-none"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-xs text-[#1D1C15] outline-none font-medium shrink-0"
            >
              <option value="All">All Categories</option>
              {REPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E7E2D7]/60 text-xs">
            <span className="text-[#888577] text-[11px] mr-2 font-medium">Status Filter:</span>
            {REPORT_STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                  statusFilter === status ? 'bg-[#006375] text-white shadow-2xs' : 'bg-[#F5EFE6] text-[#626053] hover:bg-[#E7E2D7]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {loadError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex flex-wrap items-center justify-between gap-3">
            <span>{loadError}</span>
            <button type="button" onClick={refreshReports} className="font-semibold underline">Try again</button>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-[#E7E2D7] bg-[#FFFDF9] p-10 text-center text-sm text-[#626053]">
            Loading your reports...
          </div>
        ) : loadError ? null : filteredReports.length === 0 ? (
          <div className="bg-[#FFFDF9] rounded-3xl border border-dashed border-[#E7E2D7] p-12 text-center space-y-4 max-w-lg mx-auto my-8">
            <div className="w-14 h-14 rounded-full bg-[#F5EFE6] text-[#006375] flex items-center justify-center mx-auto">
              <Flag size={24} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
              {reports.length ? 'No Reports Match Your Search' : 'No Reports Yet'}
            </h3>
            <p className="text-xs text-[#626053] leading-relaxed">
              {reports.length === 0
                ? 'You have not submitted a report yet. Use the button below to submit your first report.'
                : 'Try clearing your search query or adjusting your status/category filters.'}
            </p>
            <button
              type="button"
              onClick={resetAndOpenSubmit}
              className="px-5 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Submit a Report</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReports.map((report) => (
              <ReportCard key={report.id} report={report} onSelect={setSelectedReport} />
            ))}
          </div>
        )}

        {!isLoading && !loadError && currentPage < totalPages && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={loadMoreReports}
              disabled={isLoadingMore}
              className="rounded-xl border border-[#E7E2D7] bg-[#FFFDF9] px-5 py-2.5 text-xs font-semibold text-[#006375] hover:bg-[#F5EFE6] disabled:opacity-60"
            >
              {isLoadingMore ? 'Loading...' : 'Load more reports'}
            </button>
          </div>
        )}

        <ReportDetailsModal report={selectedReport} onClose={() => setSelectedReport(null)} />

        <ReportModal
          isOpen={isSubmitModalOpen}
          onClose={() => setIsSubmitModalOpen(false)}
          initialTripTitle={prefill.tripTitle}
          initialTripId={prefill.tripId}
          initialPlace={prefill.place}
          onReportSubmitted={async () => {
            await refreshReports();
            showToast('Your report was sent to the ECHO report team.');
          }}
        />
      </main>

      <Footer />
    </div>
  );
}

export default function Reports() {
  return (
    <ProtectedRoute>
      <ReportsContent />
    </ProtectedRoute>
  );
}
