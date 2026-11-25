import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Flag, 
  Plus, 
  Search, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  ChevronRight, 
  MapPin, 
  Layers, 
  Eye, 
  Trash2, 
  Calendar, 
  Sparkles, 
  X,
  Info,
  Edit3
} from 'lucide-react';
import { reportsStorage, REPORT_CATEGORIES, REPORT_STATUSES } from '../services/reportsStorage';
import ReportModal from '../components/reports/ReportModal';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Reports() {
  const [searchParams] = useSearchParams();
  const [reports, setReports] = useState(() => reportsStorage.getAllReports());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedReport, setSelectedReport] = useState(null);
  const [editingReport, setEditingReport] = useState(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(() => searchParams.get('new') === 'true');
  const [toast, setToast] = useState({ show: false, msg: '' });

  // Pre-fill parameters if opened with query params
  const prefillTripTitle = searchParams.get('tripTitle') || '';
  const prefillTripId = searchParams.get('tripId') || null;
  const prefillPlace = searchParams.get('place') || '';

  const refreshReports = () => {
    const fresh = reportsStorage.getAllReports();
    setReports(fresh);
    return fresh;
  };

  const showToast = (msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 3000);
  };

  const handleDeleteReport = (id) => {
    reportsStorage.deleteReport(id);
    refreshReports();
    if (selectedReport?.id === id) {
      setSelectedReport(null);
    }
    showToast('Report permanently removed from local dossier.');
  };

  // Helper to change report status for local simulation
  const handleUpdateStatus = (id, newStatus) => {
    const res = reportsStorage.updateReport(id, { 
      status: newStatus,
      statusNote: `Status simulated as ${newStatus} in local traveler ledger.`
    });
    if (res.success) {
      refreshReports();
      if (selectedReport?.id === id) {
        setSelectedReport(res.report);
      }
      showToast(`Status updated to ${newStatus} (Local Simulation).`);
    } else {
      showToast(res.message || 'Failed to update status.');
    }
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
  const submittedCount = reports.filter((r) => r.status === 'Submitted').length;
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
            <span>Voyager Community Watch · Local Ledger</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
            Traveler Reports & Feedback Dossier
          </h1>
          <p className="text-sm text-[#626053] mt-2 max-w-2xl leading-relaxed">
            Record route inaccuracies, weather advisories, pricing discrepancies, and Slow-Travel feedback. All reports persist locally in your personal dossier.
          </p>
        </div>

        {/* Primary Action: Submit New Report */}
        <button
          type="button"
          onClick={() => {
            setEditingReport(null);
            setIsSubmitModalOpen(true);
          }}
          className="px-5 py-3 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 self-start md:self-auto cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Submit New Report</span>
        </button>
      </div>

      {/* HONEST STATUS SIMULATION NOTICE BANNER */}
      <div className="bg-[#FFFDF9] border border-[#CEE7EB] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-2">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#E6F3F5] text-[#006375] flex items-center justify-center shrink-0 mt-0.5">
            <Info size={16} />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#1D1C15] text-xs sm:text-sm">Local Traveler Simulation Notice</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E6F3F5] text-[#006375] border border-[#CEE7EB]">
                Client-Side Sandbox
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#626053] leading-relaxed">
              Reports filed in this ledger are stored strictly in your browser's local storage and are <strong>not dispatched to a live server, tour operator, or emergency service</strong>. The review status controls (Submitted &rarr; Under Review &rarr; Resolved / Rejected) are local demonstrations for verifying workflow transitions before backend deployment.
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
          <span className="text-xs text-[#626053]">Active Reports in Ledger</span>
        </div>

        {/* Card 2: Submitted */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] p-5 rounded-2xl shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-[#006375] uppercase tracking-wider block">Submitted</span>
          <span className="text-3xl font-serif font-bold text-[#006375] block">{submittedCount}</span>
          <span className="text-xs text-[#626053]">Logged to Local Session</span>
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
          <span className="text-xs text-[#626053]">Simulated Resolution</span>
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
          {['All', ...REPORT_STATUSES].map((status) => (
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
      {filteredReports.length === 0 ? (
        <div className="bg-[#FFFDF9] rounded-3xl border border-dashed border-[#E7E2D7] p-12 text-center space-y-4 max-w-lg mx-auto my-8">
          <div className="w-14 h-14 rounded-full bg-[#F5EFE6] text-[#006375] flex items-center justify-center mx-auto">
            <Flag size={24} />
          </div>
          <h3 className="text-xl font-serif font-bold text-[#1D1C15]">No Reports Match Your Search</h3>
          <p className="text-xs text-[#626053] leading-relaxed">
            {reports.length === 0 
              ? 'No traveler reports filed yet. Use the button below to submit your first report.' 
              : 'Try clearing your search query or adjusting your status/category filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('All');
              setCategoryFilter('All');
              setEditingReport(null);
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
                        : report.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-800 border-rose-300'
                        : 'bg-[#E6F3F5] text-[#006375] border-[#CEE7EB]'
                    }`}>
                      {report.status === 'Resolved' && <CheckCircle2 size={12} className="text-emerald-600" />}
                      {report.status === 'Under Review' && <Clock size={12} className="text-amber-600" />}
                      {report.status === 'Rejected' && <XCircle size={12} className="text-rose-600" />}
                      {report.status === 'Submitted' && <Sparkles size={12} className="text-[#006375]" />}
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
                <span className="text-[11px] text-[#888577]">
                  Filed by <strong className="text-[#1D1C15]">{report.reporter}</strong>
                  {report.updatedAt && report.updatedAt !== report.submittedAt && (
                    <span className="ml-2 text-[10px] text-[#888577]">
                      (Edited {new Date(report.updatedAt).toLocaleDateString()})
                    </span>
                  )}
                </span>

                <div className="flex items-center gap-2">
                  {/* Edit Action Button */}
                  <button
                    type="button"
                    onClick={() => setEditingReport(report)}
                    className="px-3 py-1.5 bg-[#F5EFE6] hover:bg-[#E7E2D7] text-[#006375] text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                    title="Edit this report"
                  >
                    <Edit3 size={13} />
                    <span>Edit</span>
                  </button>

                  {/* View Details Action Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedReport(report)}
                    className="px-4 py-1.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye size={13} />
                    <span>View Details</span>
                  </button>

                  {/* Delete Action Button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteReport(report.id)}
                    className="p-1.5 text-[#888577] hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Delete report permanently"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

            </div>
          ))}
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
                      : selectedReport.status === 'Rejected'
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

            {/* Status Simulation Note & Lifecycle Controls */}
            <div className="bg-[#FFF9EE] border border-[#E7E2D7] p-4 rounded-2xl text-xs space-y-3">
              <div className="flex items-center justify-between font-bold text-[#1D1C15]">
                <span className="flex items-center gap-1.5">
                  <Info size={14} className="text-[#936C17]" />
                  <span>Simulated Status Lifecycle (Local Demonstration)</span>
                </span>
                <span className="text-[#888577] font-normal text-[11px]">
                  Last status update: {new Date(selectedReport.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-[#626053] leading-relaxed text-[11px]">
                {selectedReport.statusNote}
              </p>

              {/* Status transition helper for testing */}
              <div className="pt-2 border-t border-[#E7E2D7]/60 flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[#888577] font-semibold">Simulate Status:</span>
                {REPORT_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleUpdateStatus(selectedReport.id, st)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                      selectedReport.status === st 
                        ? 'bg-[#006375] text-white shadow-2xs' 
                        : 'bg-[#F5EFE6] text-[#1D1C15] hover:bg-[#E7E2D7]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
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

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E7E2D7]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDeleteReport(selectedReport.id)}
                  className="px-3 py-2 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Trash2 size={13} />
                  <span>Delete</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const toEdit = selectedReport;
                    setSelectedReport(null);
                    setEditingReport(toEdit);
                  }}
                  className="px-3.5 py-2 bg-[#F5EFE6] hover:bg-[#E7E2D7] text-[#006375] text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Edit3 size={13} />
                  <span>Edit Report</span>
                </button>
              </div>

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

      {/* SUBMISSION / EDIT MODAL */}
      <ReportModal
        isOpen={isSubmitModalOpen || Boolean(editingReport)}
        onClose={() => {
          setIsSubmitModalOpen(false);
          setEditingReport(null);
        }}
        initialTripTitle={prefillTripTitle}
        initialTripId={prefillTripId}
        initialPlace={prefillPlace}
        editReport={editingReport}
        onReportSubmitted={(newRep) => {
          refreshReports();
          showToast(`Report "${newRep.title}" successfully logged!`);
        }}
        onReportUpdated={(updated) => {
          const fresh = refreshReports();
          if (selectedReport?.id === updated.id) {
            setSelectedReport(updated);
          }
          showToast(`Report "${updated.title}" successfully updated!`);
        }}
      />

      </main>

      <Footer />
    </div>
  );
}
