import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import adminService from '../../services/admin.service';
import useAdminResource from './useAdminResource';

export const ADMIN_USERS_PAGE_SIZE = 20;

export const USER_STATUS_TABS = [
  { label: 'All accounts', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Deactivated', value: 'deactivated' },
];

export const USER_ROLE_OPTIONS = [
  { label: 'All Roles', value: '' },
  { label: 'Tourist (User)', value: 'user' },
  { label: 'Reports Manager', value: 'reports_manager' },
  { label: 'Administrator', value: 'admin' },
];

export const USER_SORT_OPTIONS = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Oldest First', value: 'createdAt' },
  { label: 'Name (A-Z)', value: 'name' },
  { label: 'Name (Z-A)', value: '-name' },
  { label: 'Recently Active', value: '-lastLoginAt' },
  { label: 'Least Recently Active', value: 'lastLoginAt' },
];

function currentAdminId() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')._id || '';
  } catch {
    return '';
  }
}

/**
 * Manages admin users listing, URL-synced filters, sorting, and account actions.
 */
export function useAdminUsers() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [roleFilter, setRoleFilter] = useState(searchParams.get('role') || '');
  const [sortOption, setSortOption] = useState(searchParams.get('sort') || '-createdAt');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(1);

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [deactivatingUser, setDeactivatingUser] = useState(null);
  const [roleChangeTarget, setRoleChangeTarget] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [mutationError, setMutationError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (roleFilter) params.set('role', roleFilter);
    if (sortOption && sortOption !== '-createdAt') params.set('sort', sortOption);
    if (search) params.set('search', search);
    setSearchParams(params, { replace: true });
  }, [statusFilter, roleFilter, sortOption, search, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestPage = useCallback(() => {
    return adminService.users.getAll({
      page,
      limit: ADMIN_USERS_PAGE_SIZE,
      status: statusFilter || undefined,
      role: roleFilter || undefined,
      sort: sortOption || undefined,
      search: search || undefined,
    });
  }, [page, statusFilter, roleFilter, sortOption, search]);

  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const users = response?.data?.users || [];
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;
  const myId = currentAdminId();

  const handleQuickReactivate = async (user) => {
    setBusyId(user._id);
    setMutationError('');
    try {
      await adminService.users.reactivate(user._id);
      await reload();
    } catch (err) {
      setMutationError(err.message || 'Could not reactivate user.');
    } finally {
      setBusyId('');
    }
  };

  return {
    statusFilter, setStatusFilter,
    roleFilter, setRoleFilter,
    sortOption, setSortOption,
    searchInput, setSearchInput,
    page, setPage,
    selectedUserId, setSelectedUserId,
    deactivatingUser, setDeactivatingUser,
    roleChangeTarget, setRoleChangeTarget,
    busyId, mutationError,
    response, users, total, totalPages, myId,
    loading, error, reload, handleQuickReactivate,
  };
}
