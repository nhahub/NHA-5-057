import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import adminService from '../../services/admin.service';
import useAdminResource from './useAdminResource';
import { useAuth } from '../../context/AuthContext';

export const ADMIN_REPORT_PAGE_SIZE = 10;

export const REPORT_STATUS_TABS = [
  { id: 'all', label: 'All Reports' },
  { id: 'pending', label: 'Received' },
  { id: 'under_review', label: 'Under Review' },
  { id: 'assigned', label: 'Assigned' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'dismissed', label: 'Dismissed' },
];

/**
 * Manages admin reports queue filtering, pagination, assignee lookup, and triage/delete mutations.
 */
export function useAdminReports() {
  const [searchParams] = useSearchParams();
  const { isReportsManager, isAdmin, user: currentUser } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [targetTypeFilter, setTargetTypeFilter] = useState(searchParams.get('targetType') || 'all');
  const [priorityFilter, setPriorityFilter] = useState(searchParams.get('priority') || 'all');
  const [assignedFilter, setAssignedFilter] = useState(searchParams.get('assignedTo') || 'all');
  const [page, setPage] = useState(1);
  const [assignees, setAssignees] = useState([]);

  const [selectedReport, setSelectedReport] = useState(null);
  const [formState, setFormState] = useState({
    status: 'under_review',
    priority: 'medium',
    assignedTo: '',
    resolutionAction: 'none',
    resolutionNotes: '',
    publicReply: '',
    internalNote: '',
  });
  const [deletingReport, setDeletingReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  useEffect(() => {
    adminService.reports
      .getAssignees()
      .then((res) => setAssignees(res?.data?.assignees || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const reporterParam = searchParams.get('reporter');
  const targetIdParam = searchParams.get('targetId');

  const requestReports = useCallback(() => {
    const params = { page, limit: ADMIN_REPORT_PAGE_SIZE };
    if (search) params.search = search;
    if (statusFilter !== 'all') params.status = statusFilter;
    if (targetTypeFilter !== 'all') params.targetType = targetTypeFilter;
    if (priorityFilter !== 'all') params.priority = priorityFilter;
    if (reporterParam) params.reporter = reporterParam;
    if (targetIdParam) params.targetId = targetIdParam;
    if (assignedFilter !== 'all') {
      if (assignedFilter === 'unassigned') params.assignedTo = 'unassigned';
      else if (assignedFilter === 'me') params.assignedTo = currentUser?._id || 'me';
      else params.assignedTo = assignedFilter;
    }
    return adminService.reports.getAll(params);
  }, [page, search, statusFilter, targetTypeFilter, priorityFilter, assignedFilter, reporterParam, targetIdParam, currentUser?._id]);

  const { data: response, loading, error, reload } = useAdminResource(requestReports);
  const reports = response?.data?.reports || [];

  const openReviewModal = (report) => {
    setSelectedReport(report);
    setFormState({
      status: report.status || 'pending',
      priority: report.priority || 'medium',
      assignedTo: report.assignedTo?._id || report.assignedTo || '',
      resolutionAction: report.resolutionAction || 'none',
      resolutionNotes: report.resolutionNotes || '',
      publicReply: report.publicReply || '',
      internalNote: '',
    });
    setFeedback({ error: '', success: '' });
  };

  const updateFormField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdateReport = async (e) => {
    e?.preventDefault();
    if (!selectedReport) return;
    setBusy(true);
    setFeedback({ error: '', success: '' });

    const payload = {
      status: formState.status,
      priority: formState.priority,
      assignedTo: formState.assignedTo || null,
      resolutionAction: formState.resolutionAction,
      resolutionNotes: formState.resolutionNotes,
      publicReply: formState.publicReply,
    };
    if (formState.internalNote.trim()) {
      payload.internalNote = formState.internalNote.trim();
    }

    try {
      await adminService.reports.update(selectedReport._id, payload);
      setFeedback({
        error: '',
        success: `Case #${selectedReport.reportCode || selectedReport._id.slice(-6)} updated successfully.`,
      });
      setSelectedReport(null);
      await reload();
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to update report resolution.', success: '' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!deletingReport) return;
    setBusy(true);
    try {
      await adminService.reports.remove(deletingReport._id);
      setFeedback({ error: '', success: 'Report deleted successfully.' });
      setDeletingReport(null);
      if (selectedReport?._id === deletingReport._id) setSelectedReport(null);
      await reload();
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to delete report.', success: '' });
    } finally {
      setBusy(false);
    }
  };

  return {
    isReportsManager, isAdmin,
    searchInput, setSearchInput, statusFilter, setStatusFilter,
    targetTypeFilter, setTargetTypeFilter, priorityFilter, setPriorityFilter,
    assignedFilter, setAssignedFilter, page, setPage, assignees,
    selectedReport, setSelectedReport, formState, updateFormField,
    deletingReport, setDeletingReport, busy, feedback,
    response, reports, loading, error, reload,
    pendingCount: reports.filter((r) => r.status === 'pending').length,
    openReviewModal, handleUpdateReport, handleDeleteReport,
  };
}
