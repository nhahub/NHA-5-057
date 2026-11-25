import { useCallback, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Flag, 
  Plus, 
  Search, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  MapPin, 
  Layers, 
  Eye, 
  Calendar, 
  Sparkles, 
  X,
  Info,
} from 'lucide-react';
import { REPORT_CATEGORIES } from '../services/reportsStorage';
import { reportService, toUserReport } from '../services/report.service';
import ReportModal from '../components/reports/ReportModal';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProtectedRoute from '../components/ProtectedRoute';

const STATUS_FILTERS = ['All', 'Received', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Dismissed'];

function ReportsContent() {
  const [searchParams] = useSearchParams();
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedReport, setSelectedReport] = useState(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(() => searchParams.get('new') === 'true');
  const [toast, setToast] = useState({ show: false, msg: '' });

  // Pre-fill parameters if opened with query params
  const prefillTripTitle = searchParams.get('tripTitle') || '';
  const prefillTripId = searchParams.get('tripId') || null;
  const prefillPlace = searchParams.get('place') || '';

  const refreshReports = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await reportService.listMine({ page: 1, limit: 50 });
      const fresh = (response?.data?.reports || []).map(toUserReport);
      setReports(fresh);
      setCurrentPage(1);
      setTotalPages(response?.totalPages || 1);
      return fresh;
    } catch (error) {
      setLoadError(error.message || 'Could not load your reports. Please try again.');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMoreReports = async () => {
    if (currentPage >= totalPages || isLoadingMore) return;
    setIsLoadingMore(true);
    setLoadError('');
    try {
      const nextPage = currentPage + 1;
      const response = await reportService.listMine({ page: nextPage, limit: 50 });
      setReports((current) => [...current, ...(response?.data?.reports || []).map(toUserReport)]);
      setCurrentPage(nextPage);
    } catch (error) {
      setLoadError(error.message || 'Could not load more reports. Please try again.');
    } finally {
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    // Fetching on mount is the external synchronization this effect owns.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshReports();
  }, [refreshReports]);

  const showToast = (msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 3000);
  };

  // Filter calculations
  const filteredReports = reports.filter((r) => {
    const matchesSearch = 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.relatedPlace && r.relatedPlace.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (r.relatedTripTitle && r.relatedTripTitle.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || r.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // KPI Metrics
  const totalCount = reports.length;
  const submittedCount = reports.filter((r) => r.status === 'Received').length;
  const underReviewCount = reports.filter((r) => r.status === 'Under Review').length;
  const resolvedCount = reports.filter((r) => r.status === 'Resolved').length;

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 w-full max-w-[1440px] mx-auto py-8 sm:py-12 px-4 sm:px-8 lg:px-14 text-[#1D1C15] space-y-8">
      
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-24 right-6 z-50 bg-[#006375] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-4 border border-[#CEE7EB]">
          <CheckCircle2 size={16} />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Top Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#888577]">
        <Link to="/" className="hover:text-[#006375]">Home</Link>
        <ChevronRight size={13} className="text-[#888577]/60" />
        <Link to="/trips" className="hover:text-[#006375]">My Journey</Link>
        <ChevronRight size={13} className="text-[#888577]/60" />
        <span className="text-[#1D1C15] font-semibold">Traveler Reports & Feedback</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#E7E2D7]">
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

        {/* Primary Action: Submit New Report */}
        <button
          type="button"
          onClick={() => {
            setIsSubmitModalOpen(true);
          }}
          className="px-5 py-3 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 self-start md:self-auto cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Submit New Report</span>
        </button>
      </div>

      {/* Report privacy notice */}
      <div className="bg-[#FFFDF9] border border-[#CEE7EB] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-2">
        <div className="flex items-start gap-3">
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
      </div>

      {/* 4 Status KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Reports */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-[#888577] uppercase tracking-wider block">Total Filed</span>
          <span className="text-3xl font-serif font-bold text-[#1D1C15] block">{totalCount}</span>
          <span className="text-xs text-[#626053]">Reports submitted by your account</span>
        </div>

        {/* Card 2: Submitted */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-[#006375] uppercase tracking-wider block">Submitted</span>
          <span className="text-3xl font-serif font-bold text-[#006375] block">{submittedCount}</span>
          <span className="text-xs text-[#626053]">Awaiting review or a reply</span>
        </div>

        {/* Card 3: Under Review */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-[#936C17] uppercase tracking-wider block">Under Review</span>
          <span className="text-3xl font-serif font-bold text-[#936C17] block">{underReviewCount}</span>
          <span className="text-xs text-[#626053]">Simulated Review Queue</span>
        </div>

        {/* Card 4: Resolved */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">Resolved</span>
          <span className="text-3xl font-serif font-bold text-emerald-800 block">{resolvedCount}</span>
          <span className="text-xs text-[#626053]">Closed by the report team</span>
        </div>

      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-4 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Search Box */}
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

          {/* Category Dropdown */}
          <div className="shrink-0">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-xs text-[#1D1C15] outline-none font-medium"
            >
              <option value="All">All Categories</option>
              {REPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E7E2D7]/60 text-xs">
          <span className="text-[#888577] text-[11px] mr-2 font-medium">Status Filter:</span>
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#006375] text-white shadow-2xs'
                  : 'bg-[#F5EFE6] text-[#626053] hover:bg-[#E7E2D7]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Reports List */}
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
          <h3 className="text-xl font-serif font-bold text-[#1D1C15]">{reports.length ? 'No Reports Match Your Search' : 'No Reports Yet'}</h3>
          <p className="text-xs text-[#626053] leading-relaxed">
            {reports.length === 0
              ? 'You have not submitted a report yet. Use the button below to submit your first report.'
              : 'Try clearing your search query or adjusting your status/category filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('All');
              setCategoryFilter('All');
              setIsSubmitModalOpen(true);
            }}
            className="px-5 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Submit a Report</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <div 
              key={report.id}
              className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 sm:p-6 shadow-xs hover:border-[#006375]/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                
                {/* Left Info */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status Badge */}
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                      report.status === 'Resolved' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                        : report.status === 'Under Review'
                        ? 'bg-amber-50 text-amber-900 border-amber-300'
                        : report.status === 'Dismissed'
                        ? 'bg-rose-50 text-rose-800 border-rose-300'
                        : 'bg-[#E6F3F5] text-[#006375] border-[#CEE7EB]'
                    }`}>
                      {report.status === 'Resolved' && <CheckCircle2 size={12} className="text-emerald-600" />}
                      {['Under Review', 'Assigned', 'In Progress'].includes(report.status) && <Clock size={12} className="text-amber-600" />}
                      {report.status === 'Dismissed' && <XCircle size={12} className="text-rose-600" />}
                      {report.status === 'Received' && <Sparkles size={12} className="text-[#006375]" />}
                      <span>{report.status}</span>
                    </span>

                    {/* Category Tag */}
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#F5EFE6] text-[#626053]">
                      {report.category}
                    </span>

                    {/* ID */}
                    <span className="text-[11px] font-mono text-[#888577]">
                      ID: {report.id}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-serif font-bold text-[#1D1C15]">
                    {report.title}
                  </h3>

                  <p className="text-xs text-[#626053] leading-relaxed line-clamp-2">
                    {report.description}
                  </p>

                  {/* Metadata Chips: Trip & Place */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#888577] pt-1">
                    {report.relatedTripTitle && (
                      <span className="flex items-center gap-1 text-[#006375] font-medium">
                        <Layers size={13} />
                        {report.relatedTripTitle}
                      </span>
                    )}

                    {report.relatedPlace && (
                      <span className="flex items-center gap-1">
                        <MapPin size={13} className="text-[#936C17]" />
                        {report.relatedPlace}
                      </span>
                    )}

                    <span className="flex items-center gap-1">
                      <Calendar size={13} />
                      {new Date(report.submittedAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </div>

                {/* Optional Attachment Thumbnail */}
                {report.attachmentUrl && (
                  <div className="w-24 h-20 rounded-xl overflow-hidden bg-[#E7E2D7] shrink-0 border border-[#E7E2D7]">
                    <img 
                      src={report.attachmentUrl} 
                      alt="Report attachment" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                )}

              </div>

              {/* Bottom Actions Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7E2D7]/60 text-xs">
                <span className="text-[11px] text-[#888577]">Report code: <strong className="font-mono text-[#1D1C15]">{report.reportCode || report.id}</strong></span>

                <div className="flex items-center gap-2">
                  {/* View Details Action Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedReport(report)}
                    className="px-4 py-1.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye size={13} />
                    <span>View Details</span>
                  </button>

                </div>
              </div>

            </div>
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

      {/* REPORT DETAILS MODAL */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setSelectedReport(null)}
          />

          <div className="relative w-full max-w-2xl bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E7E2D7] pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                    selectedReport.status === 'Resolved' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                      : selectedReport.status === 'Under Review'
                      ? 'bg-amber-50 text-amber-900 border-amber-300'
                      : selectedReport.status === 'Dismissed'
                      ? 'bg-rose-50 text-rose-800 border-rose-300'
                      : 'bg-[#E6F3F5] text-[#006375] border-[#CEE7EB]'
                  }`}>
                    <span>{selectedReport.status}</span>
                  </span>

                  <span className="text-xs font-mono text-[#888577] bg-[#F5EFE6] px-2.5 py-0.5 rounded-md border border-[#E7E2D7]">
                    ID: {selectedReport.id}
                  </span>
                </div>

                <h2 className="text-2xl font-serif font-bold text-[#1D1C15] mt-1">
                  {selectedReport.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Server status and public timeline */}
            <div className="bg-[#FFF9EE] border border-[#E7E2D7] p-4 rounded-2xl text-xs space-y-3">
              <div className="flex items-center justify-between font-bold text-[#1D1C15]">
                <span className="flex items-center gap-1.5">
                  <Info size={14} className="text-[#936C17]" />
                  <span>Report status</span>
                </span>
                <span className="text-[#888577] font-normal text-[11px]">
                  Updated {new Date(selectedReport.updatedAt).toLocaleDateString()}
                </span>
              </div>
              {selectedReport.timeline?.length > 0 && (
                <ol className="space-y-2 border-t border-[#E7E2D7]/70 pt-3">
                  {selectedReport.timeline.map((event, index) => (
                    <li key={`${event.status}-${event.changedAt || index}`} className="flex items-center justify-between gap-3 text-[#626053]">
                      <span>{event.displayStatus || event.status}</span>
                      {event.changedAt && <time>{new Date(event.changedAt).toLocaleString()}</time>}
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-[#1D1C15] uppercase tracking-wider block">
                Detailed Report Description
              </span>
              <p className="text-sm text-[#55534A] leading-relaxed whitespace-pre-wrap bg-white p-4 rounded-xl border border-[#E7E2D7]">
                {selectedReport.description}
              </p>
            </div>

            {/* Attachment preview if present */}
            {selectedReport.attachmentUrl && (
              <div className="space-y-2">
                <span className="font-bold text-xs text-[#1D1C15] uppercase tracking-wider block">
                  Attached Photo Evidence
                </span>
                <div className="max-h-64 rounded-2xl overflow-hidden bg-[#E7E2D7] border border-[#E7E2D7]">
                  <img 
                    src={selectedReport.attachmentUrl} 
                    alt="Report photo" 
                    className="w-full h-full object-cover" 
                  />
                </div>
              </div>
            )}

            {/* Metadata Footer Details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-[#F5EFE6]/50 rounded-xl border border-[#E7E2D7] text-xs">
              <div>
                <span className="text-[10px] font-bold text-[#888577] uppercase block">Category</span>
                <span className="font-bold text-[#1D1C15]">{selectedReport.category}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#888577] uppercase block">Related Destination</span>
                <span className="font-bold text-[#1D1C15]">{selectedReport.relatedPlace || selectedReport.relatedTripTitle}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#888577] uppercase block">Date Filed</span>
                <span className="font-bold text-[#1D1C15]">{new Date(selectedReport.submittedAt).toLocaleDateString()}</span>
              </div>
            </div>

            {selectedReport.publicReply && (
              <div className="space-y-2 text-xs">
                <span className="font-bold text-[#1D1C15] uppercase tracking-wider block">Reply from ECHO</span>
                <p className="text-sm text-[#55534A] leading-relaxed whitespace-pre-wrap bg-[#E6F3F5] p-4 rounded-xl border border-[#CEE7EB]">
                  {selectedReport.publicReply}
                </p>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-end pt-3 border-t border-[#E7E2D7]">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-6 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Done Viewing
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Submission modal */}
      <ReportModal
        isOpen={isSubmitModalOpen}
        onClose={() => {
          setIsSubmitModalOpen(false);
        }}
        initialTripTitle={prefillTripTitle}
        initialTripId={prefillTripId}
        initialPlace={prefillPlace}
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
