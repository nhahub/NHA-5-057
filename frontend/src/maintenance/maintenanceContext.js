import { createContext, useContext } from 'react';

export const defaultMaintenanceState = {
  status: 'loading', // 'loading' | 'ready'
  enabled: false,
  message: 'ECHO Egypt is currently undergoing scheduled platform upgrades. We will be right back!',
  estimatedEndAt: null,
  allowedRoles: ['admin'],
  platformSettings: null,
  checkMaintenance: async () => {},
};

export const MaintenanceContext = createContext(defaultMaintenanceState);

export function useMaintenance() {
  const context = useContext(MaintenanceContext);
  return context || defaultMaintenanceState;
}
