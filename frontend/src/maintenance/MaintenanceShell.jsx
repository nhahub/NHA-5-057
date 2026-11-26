import { MaintenanceProvider } from './MaintenanceProvider';
import MaintenanceGuard from './MaintenanceGuard';

/**
 * MaintenanceShell composes the provider and route guard.
 * Mounted once around routes in App.jsx.
 */
export default function MaintenanceShell({ children }) {
  return (
    <MaintenanceProvider>
      <MaintenanceGuard>{children}</MaintenanceGuard>
    </MaintenanceProvider>
  );
}
