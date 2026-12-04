import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import adminService from '../../services/admin.service';
import useAdminResource from './useAdminResource';
import { useAuth } from '../../context/AuthContext';

export const ADMIN_MEMORY_PAGE_SIZE = 12;

export const MEMORY_FILTER_TABS = [
  { id: 'all', label: 'All Stories' },
  { id: 'flagged', label: 'Flagged / Reported' },
  { id: 'approved', label: 'Approved (Public)' },
  { id: 'hidden', label: 'Hidden (Archived)' },
];

// Manages admin community memories moderation queue, filters, inspection, and hide/restore/delete actions.
export function useAdminMemories() {
  const [searchParams] = useSearchParams();
  const { isAdmin } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const initialTab = searchParams.get('status') || searchParams.get('moderationStatus') || 'all';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [page, setPage] = useState(1);

  const [inspecting, setInspecting] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [moderating, setModerating] = useState(null);
  const [moderationNotes, setModerationNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const userIdFilter = searchParams.get('user');

  const requestPage = useCallback(() => {
    const params = { page, limit: ADMIN_MEMORY_PAGE_SIZE };
    if (search) params.search = search;
    if (activeTab !== 'all') params.moderationStatus = activeTab;
    if (userIdFilter) params.user = userIdFilter;
    return adminService.memories.getAll(params);
  }, [page, search, activeTab, userIdFilter]);

  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const memories = response?.data?.memories || [];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const executeModeration = async () => {
    if (!moderating) return;
    setBusy(true);
    setFeedback({ error: '', success: '' });
    try {
      await adminService.memories.moderate(moderating.memory._id, moderating.targetStatus, moderationNotes);
      setFeedback({ error: '', success: `Memory marked as '${moderating.targetStatus}' successfully.` });
      setModerating(null);
      setModerationNotes('');
      if (inspecting?._id === moderating.memory._id) setInspecting(null);
      await reload();
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to update moderation state.', success: '' });
    } finally {
      setBusy(false);
    }
  };

  const executeRemove = async () => {
    if (!deleting) return;
    setBusy(true);
    setDeleteError('');
    setFeedback({ error: '', success: '' });
    try {
      await adminService.memories.remove(deleting._id);
      setFeedback({ error: '', success: 'Memory deleted successfully.' });
      setDeleting(null);
      await reload();
    } catch (err) {
      const message = err.message || 'The memory could not be removed.';
      setDeleteError(message);
      setFeedback({ error: message, success: '' });
    } finally {
      setBusy(false);
    }
  };

  return {
    isAdmin,
    searchInput, setSearchInput,
    activeTab, handleTabChange,
    page, setPage,
    inspecting, setInspecting,
    deleting, setDeleting,
    deleteError, setDeleteError,
    moderating, setModerating,
    moderationNotes, setModerationNotes,
    busy, feedback,
    response, memories, loading, error, reload,
    flaggedCount: memories.filter((m) => m.moderationStatus === 'flagged').length,
    executeModeration, executeRemove,
  };
}
