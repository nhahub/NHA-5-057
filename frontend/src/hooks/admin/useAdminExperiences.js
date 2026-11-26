import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import adminService from '../../services/admin.service';
import useAdminResource from './useAdminResource';

export const ADMIN_EXPERIENCE_PAGE_SIZE = 10;

const normalizeStatus = (raw) => {
  const lower = (raw || '').toLowerCase();
  if (lower === 'active') return 'Active';
  if (lower === 'inactive') return 'Inactive';
  return '';
};

/**
 * Manages admin experiences listing, URL-synced filters, inspection drawer, and status/delete mutations.
 */
export function useAdminExperiences() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState(() => normalizeStatus(searchParams.get('status')));
  const [missingCoordinates, setMissingCoordinates] = useState(
    () => searchParams.get('missingCoordinates') === 'true'
  );
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [mutationError, setMutationError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    const hasMissing = searchParams.get('missingCoordinates') === 'true';
    const normSt = normalizeStatus(searchParams.get('status'));
    const timer = setTimeout(() => {
      setMissingCoordinates(hasMissing);
      setStatus(normSt);
      setPage(1);
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestPage = useCallback(
    () =>
      adminService.experiences.getAll({
        page,
        limit: ADMIN_EXPERIENCE_PAGE_SIZE,
        ...(search && { search }),
        ...(category && { category }),
        ...(status && { isActive: status === 'Active' ? 'true' : 'false' }),
        ...(missingCoordinates && { missingCoordinates: 'true' }),
      }),
    [page, search, category, status, missingCoordinates]
  );

  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const records = response?.data?.experiences || [];
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;

  const getCategoryOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: categoryResponse } = useAdminResource(getCategoryOptions);
  const categories = categoryResponse?.data?.categories || [];

  const mutate = async (id, operation) => {
    setBusyId(id);
    setMutationError('');
    try {
      await operation(id);
      setDeleting(null);
      setViewing(null);
      await reload();
    } catch (requestError) {
      setMutationError(requestError.message || 'The experience could not be updated.');
    } finally {
      setBusyId('');
    }
  };

  const handleOpenViewing = async (row) => {
    setViewing(row);
    try {
      const fullRes = await adminService.experiences.getById(row._id);
      if (fullRes?.data?.experience) setViewing(fullRes.data.experience);
    } catch {
      // Keep displaying basic row data if full load fails
    }
  };

  const updateStatusFilter = (val) => {
    setStatus(val);
    setPage(1);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) next.set('status', val.toLowerCase());
      else next.delete('status');
      return next;
    }, { replace: true });
  };

  const updateMissingCoordinates = (checked) => {
    setMissingCoordinates(checked);
    setPage(1);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (checked) next.set('missingCoordinates', 'true');
      else next.delete('missingCoordinates');
      return next;
    }, { replace: true });
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('');
    setStatus('');
    setMissingCoordinates(false);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  return {
    navigate,
    searchInput, setSearchInput,
    category, setCategory,
    status, updateStatusFilter,
    missingCoordinates, updateMissingCoordinates,
    page, setPage,
    viewing, setViewing,
    deleting, setDeleting,
    mutationError, busyId,
    response, records, total, totalPages, categories,
    loading, error, reload,
    rows: records.map((item) => ({ ...item, image: item.images?.[0] })),
    mutate, handleOpenViewing, resetFilters,
  };
}
