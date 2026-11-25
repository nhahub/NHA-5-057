import { useEffect, useState, useCallback, useRef } from 'react';
import { settingsApi } from '../services/api';
import { MaintenanceContext, defaultMaintenanceState } from './maintenanceContext';

export function MaintenanceProvider({ children }) {
  const [state, setState] = useState({
    status: 'loading',
    enabled: false,
    message: defaultMaintenanceState.message,
    estimatedEndAt: null,
    allowedRoles: ['admin'],
  });

  const lastFetchRef = useRef(0);

  const fetchPublicSettings = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastFetchRef.current < 15000) {
      return;
    }
    lastFetchRef.current = now;

    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Settings fetch timed out')), 3000)
      );
      const res = await Promise.race([settingsApi.getPublic(), timeoutPromise]);

      const mm = res?.data?.maintenanceMode || {};
      setState({
        status: 'ready',
        enabled: Boolean(mm.enabled),
        message: mm.message || defaultMaintenanceState.message,
        estimatedEndAt: mm.estimatedEndAt || null,
        allowedRoles: Array.isArray(mm.allowedRoles) && mm.allowedRoles.length > 0 ? mm.allowedRoles : ['admin'],
      });
    } catch {
      // FAIL OPEN: If reading settings fails or times out, keep platform open
      setState((prev) => ({
        ...prev,
        status: 'ready',
      }));
    }
  }, []);

  // 1. Initial mount fetch
  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Settings fetch timed out')), 3000)
        );
        const res = await Promise.race([settingsApi.getPublic(), timeoutPromise]);
        if (!active) return;
        const mm = res?.data?.maintenanceMode || {};
        setState({
          status: 'ready',
          enabled: Boolean(mm.enabled),
          message: mm.message || defaultMaintenanceState.message,
          estimatedEndAt: mm.estimatedEndAt || null,
          allowedRoles: Array.isArray(mm.allowedRoles) && mm.allowedRoles.length > 0 ? mm.allowedRoles : ['admin'],
        });
      } catch {
        if (!active) return;
        setState((prev) => ({ ...prev, status: 'ready' }));
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  // 2. Periodic polling: every 30s normally, every 10s if maintenance is active
  useEffect(() => {
    const intervalMs = state.enabled ? 10000 : 30000;
    const timer = setInterval(() => {
      fetchPublicSettings(true);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [state.enabled, fetchPublicSettings]);

  // 3. Tab visibility change re-check
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchPublicSettings(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [fetchPublicSettings]);

  // 4. Custom window event from Axios 503 response
  useEffect(() => {
    const handleMaintenanceEvent = () => {
      fetchPublicSettings(true);
    };
    window.addEventListener('echo:maintenance', handleMaintenanceEvent);
    return () => window.removeEventListener('echo:maintenance', handleMaintenanceEvent);
  }, [fetchPublicSettings]);

  const value = {
    ...state,
    checkMaintenance: fetchPublicSettings,
  };

  return <MaintenanceContext.Provider value={value}>{children}</MaintenanceContext.Provider>;
}

export default MaintenanceProvider;
