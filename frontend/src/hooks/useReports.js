import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { reportService, toUserReport } from '../services/report.service';

export const REPORT_STATUS_FILTERS = [
  'All',
  'Received',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Dismissed',
];

/**
 * Manages traveler reports fetching, pagination, filtering, KPI metrics, and modal/toast state.
 */
export function useReports() {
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
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(
    () => searchParams.get('new') === 'true'
  );
  const [toast, setToast] = useState({ show: false, msg: '' });

  // Pre-fill parameters when navigated from a specific trip or place
  const prefill = {
    tripTitle: searchParams.get('tripTitle') || '',
    tripId: searchParams.get('tripId') || null,
    place: searchParams.get('place') || '',
  };

  /** Fetch the first page of the current user's reports. */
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

  /** Append the next page of reports when pagination is available. */
  const loadMoreReports = useCallback(async () => {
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
  }, [currentPage, totalPages, isLoadingMore]);

  useEffect(() => {
    refreshReports();
  }, [refreshReports]);

  /** Display a temporary feedback toast for report actions. */
  const showToast = useCallback((msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 3000);
  }, []);

  /** Reset search/filter controls and open the report submission modal. */
  const resetAndOpenSubmit = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setIsSubmitModalOpen(true);
  }, []);

  const filteredReports = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return reports.filter((r) => {
      const matchesSearch =
        r.title.toLowerCase().includes(query) ||
        r.description.toLowerCase().includes(query) ||
        (r.relatedPlace && r.relatedPlace.toLowerCase().includes(query)) ||
        (r.relatedTripTitle && r.relatedTripTitle.toLowerCase().includes(query));

      const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || r.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [reports, searchQuery, statusFilter, categoryFilter]);

  const metrics = useMemo(
    () => ({
      totalCount: reports.length,
      submittedCount: reports.filter((r) => r.status === 'Received').length,
      underReviewCount: reports.filter((r) => r.status === 'Under Review').length,
      resolvedCount: reports.filter((r) => r.status === 'Resolved').length,
    }),
    [reports]
  );

  return {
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
  };
}
