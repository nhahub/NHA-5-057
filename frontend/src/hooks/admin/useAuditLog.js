import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import adminService from '../../services/admin.service';
import useAdminResource from './useAdminResource';

export const AUDIT_PAGE_SIZE = 25;
export const AUDIT_RESOURCE_TYPES = ['experience', 'category', 'user', 'report', 'memory', 'settings', 'upload'];

/**
 * Manages AuditLog URL-synced filters, action options, pagination, and entry drawer state.
 */
export function useAuditLog() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const actionFilter = searchParams.get('action') || '';
  const resourceType = searchParams.get('resourceType') || '';
  const dateFrom = searchParams.get('from') || '';
  const dateTo = searchParams.get('to') || '';
  const page = Number(searchParams.get('page') || '1');

  const [selectedEntry, setSelectedEntry] = useState(null);
  const [availableActions, setAvailableActions] = useState([]);
  const [actionsLoading, setActionsLoading] = useState(true);

  useEffect(() => {
    setActionsLoading(true);
    adminService.audit
      .actions()
      .then((res) => setAvailableActions(res?.data?.data?.actions || []))
      .catch(() => setAvailableActions([]))
      .finally(() => setActionsLoading(false));
  }, []);

  const requestLogs = useCallback(() => {
    return adminService.audit.list({
      page,
      limit: AUDIT_PAGE_SIZE,
      ...(search && { search }),
      ...(actionFilter && { action: actionFilter }),
      ...(resourceType && { resourceType }),
      ...(dateFrom && { from: dateFrom }),
      ...(dateTo && { to: dateTo }),
    });
  }, [page, search, actionFilter, resourceType, dateFrom, dateTo]);

  const { data: response, loading, error, reload } = useAdminResource(requestLogs);
  const logs = response?.data?.data?.logs || [];
  const total = response?.data?.data?.total || 0;
  const totalPages = Math.ceil(total / AUDIT_PAGE_SIZE) || 1;

  const setFilter = (key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete('page');
      return next;
    });
  };

  const setPage = (p) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(p));
      return next;
    });
  };

  const clearFilters = () => setSearchParams({});
  const hasFilters = Boolean(search || actionFilter || resourceType || dateFrom || dateTo);

  return {
    search, actionFilter, resourceType, dateFrom, dateTo, page,
    selectedEntry, setSelectedEntry,
    availableActions, actionsLoading,
    logs, total, totalPages, loading, error, reload,
    setFilter, setPage, clearFilters, hasFilters,
  };
}
