import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Images, Landmark, Map, RefreshCw, Users, WrenchIcon } from 'lucide-react';
import AdminTable from '../../components/admin/AdminTable';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { AdminButton } from '../../components/admin/AdminModal';
import { AttentionCard, formatAdminDate } from '../../components/admin/dashboard/DashboardWidgets';
import DashboardActivitySection from '../../components/admin/dashboard/DashboardActivitySection';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/admin/useAdminResource';

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex min-w-0 flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.05em] text-gold-ink uppercase">{eyebrow}</p>
        <h1 className="mt-1 break-words text-[26px] leading-[34px] font-semibold tracking-[-0.01em] text-ink">{title}</h1>
        <p className="mt-1 max-w-3xl break-words text-[13px] text-muted">{description}</p>
      </div>
      {action && <div className="max-w-full shrink-0">{action}</div>}
    </div>
  );
}

export function AdminFooter() {
  return (
    <footer className="flex flex-wrap justify-between gap-2 text-[10px] text-muted">
      <span>Live database records · ECHO Egypt</span>
      <span>Operations console</span>
    </footer>
  );
}

const RANGES = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

const USER_COLUMNS = [
  { key: 'name', label: 'USER' },
  { key: 'email', label: 'EMAIL' },
  { key: 'role', label: 'ROLE', render: (row) => <StatusBadge status={row.role} /> },
  { key: 'createdAt', label: 'JOINED', render: (row) => formatAdminDate(row.createdAt) },
];

const TRIP_COLUMNS = [
  { key: 'title', label: 'TRIP' },
  { key: 'destination', label: 'DESTINATION' },
  { key: 'user', label: 'OWNER', render: (row) => row.user?.name || 'Unknown user' },
  { key: 'startDate', label: 'DATES', render: (row) => `${formatAdminDate(row.startDate)} – ${formatAdminDate(row.endDate)}` },
  { key: 'budget', label: 'BUDGET', render: (row) => `${Number(row.budget || 0).toLocaleString()} EGP` },
];

/**
 * Admin Operations Dashboard: platform KPIs, attention alerts, activity trends, and recent tables.
 */
export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const range = searchParams.get('range') || '30';
  const [showTable, setShowTable] = useState(false);

  const requestStats = useCallback(() => adminService.dashboard.getStats(range), [range]);
  const { data: response, loading, error, reload } = useAdminResource(requestStats);

  const data = response?.data;
  const stats = data?.stats;
  const recentUsers = data?.recentUsers || [];
  const recentTrips = data?.recentTrips || [];
  const attention = data?.attention || {};
  const activity = data?.activity || {};
  const hasAttention = attention && Object.values(attention).some((v) => typeof v === 'number' && v > 0);
  const rangeLabel = RANGES.find((r) => r.value === range)?.label ?? `Last ${range} days`;

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-0">
          <PageHeader
            eyebrow="OPERATIONS / OVERVIEW"
            title="A clear view of every journey."
            description="Current totals and recent records returned by the ECHO backend."
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <select
            value={range}
            onChange={(e) => setSearchParams({ range: e.target.value })}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30"
          >
            {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <AdminButton onClick={reload}>
            <RefreshCw aria-hidden="true" className="size-4" />
            Refresh
          </AdminButton>
        </div>
      </div>

      {loading && <AdminLoading label="Loading dashboard data…" />}
      {error && <AdminError message={error} onRetry={reload} />}

      {stats && (
        <>
          {attention.maintenanceEnabled && (
            <div className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-800">
              <WrenchIcon size={18} className="shrink-0" />
              <div>
                <p className="font-semibold text-sm">Maintenance mode is ON</p>
                <p className="text-xs opacity-80">Public visitors are blocked. Only staff can access the platform.</p>
              </div>
              <Link to="/admin/settings" className="ml-auto shrink-0 text-xs font-bold underline">Manage</Link>
            </div>
          )}

          {hasAttention && (
            <section aria-label="Items requiring attention">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted flex items-center gap-2">
                <AlertTriangle size={14} className="text-amber-500" />Needs attention
              </h2>
              <div className="grid grid-cols-1 min-[375px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                <AttentionCard label="Open reports" value={attention.openReports} to="/admin/reports?status=pending" color="red" />
                <AttentionCard label="Unassigned reports" value={attention.unassignedReports} to="/admin/reports?assignedTo=unassigned" color="amber" />
                <AttentionCard label="High-priority reports" value={attention.highPriorityReports} to="/admin/reports?priority=high" color="red" />
                <AttentionCard label="Flagged memories" value={attention.flaggedMemories} to="/admin/memories?moderationStatus=flagged" color="amber" />
                <AttentionCard label="Hidden memories" value={attention.hiddenMemories} to="/admin/memories?moderationStatus=hidden" color="gray" />
                <AttentionCard label="Missing coordinates" value={attention.experiencesMissingCoordinates} to="/admin/experiences?missingCoordinates=true" color="blue" />
                <AttentionCard label="Inactive experiences" value={attention.experiencesInactive} to="/admin/experiences?status=inactive" color="gray" />
                <AttentionCard label="Deactivated users" value={attention.deactivatedUsers} to="/admin/users?status=deactivated" color="gray" />
              </div>
            </section>
          )}

          <AdminStats items={[
            { label: 'Active users', value: String(stats.totalUsers ?? 0), description: 'Active user records in database', icon: Users },
            { label: 'Active experiences', value: String(stats.totalExperiences ?? 0), description: 'Published catalog records', icon: Landmark },
            { label: 'Active trip plans', value: String(stats.totalTrips ?? 0), description: 'Saved plans, not bookings', icon: Map },
            { label: 'Published memories', value: String(stats.totalMemories ?? 0), description: 'Active memory records', icon: Images },
          ]} />

          <DashboardActivitySection
            rangeLabel={rangeLabel}
            activity={activity}
            showTable={showTable}
            onToggleTable={() => setShowTable((v) => !v)}
            topExperiences={data?.topExperiences || []}
            recentAudit={data?.recentAudit || []}
          />

          <section className="grid min-w-0 gap-4 xl:grid-cols-2" aria-label="Recent database records">
            <article className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Recently joined users</h2>
                  <p className="text-xs text-muted">Latest active accounts returned by the admin API.</p>
                </div>
                <Link to="/admin/users" className="text-xs font-bold text-nile-blue">Manage users</Link>
              </div>
              <AdminTable columns={USER_COLUMNS} rows={recentUsers} label={`${recentUsers.length} recent users`} />
            </article>
            <article className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Recently created trip plans</h2>
                  <p className="text-xs text-muted">Itineraries are not reservations or bookings.</p>
                </div>
                <Link to="/admin/trips" className="text-xs font-bold text-nile-blue">View trip plans</Link>
              </div>
              <AdminTable columns={TRIP_COLUMNS} rows={recentTrips} label={`${recentTrips.length} recent trip plans`} />
            </article>
          </section>
        </>
      )}

      <AdminFooter />
    </main>
  );
}
