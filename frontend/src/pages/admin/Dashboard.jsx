import { useCallback, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  CalendarDays,
  Images,
  Landmark,
  Map,
  Users,
  Flag,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  WrenchIcon,
} from 'lucide-react';
import AdminTable from '../../components/admin/AdminTable';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { AdminButton } from '../../components/admin/AdminModal';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';

// ─── Shared helpers (re-exported for other pages) ────────────────────────────
export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex min-w-0 flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.05em] text-gold-ink uppercase">{eyebrow}</p>
        <h1 className="mt-1 break-words text-[26px] leading-[34px] font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h1>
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

// ─── Utility functions ───────────────────────────────────────────────────────
function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

function trendPercent(current, previous) {
  if (!previous || previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

function TrendBadge({ current, previous }) {
  const pct = trendPercent(current, previous);
  if (pct === null) return null;
  if (pct === 0) return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
      <Minus size={12} />0%
    </span>
  );
  if (pct > 0) return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
      <TrendingUp size={12} />+{pct}%
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500">
      <TrendingDown size={12} />{pct}%
    </span>
  );
}

// ─── Attention card ───────────────────────────────────────────────────────────
function AttentionCard({ label, value, to, color = 'amber' }) {
  if (!value && value !== 0) return null;
  if (value === 0) return null;

  const colorMap = {
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
    red: 'bg-red-50 border-red-200 text-red-800',
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    gray: 'bg-gray-50 border-gray-200 text-gray-700',
  };

  const inner = (
    <div className={`rounded-xl border px-4 py-3 ${colorMap[color]} transition-all hover:shadow-sm`}>
      <p className="text-[11px] font-semibold uppercase tracking-wider opacity-70">{label}</p>
      <p className="mt-1 text-2xl font-bold leading-none">{value.toLocaleString()}</p>
    </div>
  );

  return to ? <Link to={to} className="block">{inner}</Link> : inner;
}

// ─── Mini bar chart ──────────────────────────────────────────────────────────
function MiniBarChart({ data, field = 'users', color = '#1E6B8C' }) {
  if (!Array.isArray(data) || data.length === 0) return null;
  const max = Math.max(...data.map((d) => d[field] || 0), 1);

  return (
    <div className="flex items-end gap-0.5 h-14 w-full">
      {data.map((d, i) => {
        const h = Math.max(2, Math.round(((d[field] || 0) / max) * 56));
        return (
          <div
            key={i}
            title={`${d.date}: ${d[field]}`}
            style={{ height: `${h}px`, backgroundColor: color, opacity: 0.75 + 0.25 * (d[field] / max) }}
            className="flex-1 rounded-t-sm min-w-[2px] transition-all"
          />
        );
      })}
    </div>
  );
}

// ─── Activity stat card ───────────────────────────────────────────────────────
function ActivityCard({ label, current, previous, daily, color }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
        <TrendBadge current={current} previous={previous} />
      </div>
      <p className="text-2xl font-bold text-ink leading-none">{(current ?? 0).toLocaleString()}</p>
      {daily && <MiniBarChart data={daily} field={field(label)} color={color} />}
    </div>
  );
}

function field(label) {
  const l = label.toLowerCase();
  if (l.includes('user')) return 'users';
  if (l.includes('memor')) return 'memories';
  if (l.includes('trip')) return 'trips';
  if (l.includes('report')) return 'reports';
  return 'users';
}

// ─── Range selector ───────────────────────────────────────────────────────────
const RANGES = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const range = searchParams.get('range') || '30';
  const [showTable, setShowTable] = useState(false);

  const requestStats = useCallback(
    () => adminService.dashboard.getStats(range),
    [range]
  );

  const { data: response, loading, error, reload } = useAdminResource(requestStats);
  const data = response?.data;
  const stats = data?.stats;
  const recentUsers = data?.recentUsers || [];
  const recentTrips = data?.recentTrips || [];
  const attention = data?.attention || {};
  const activity = data?.activity || {};
  const topExperiences = data?.topExperiences || [];
  const recentAudit = data?.recentAudit || [];

  // User table columns
  const userColumns = [
    { key: 'name', label: 'USER' },
    { key: 'email', label: 'EMAIL' },
    { key: 'role', label: 'ROLE', render: (row) => <StatusBadge status={row.role} /> },
    { key: 'createdAt', label: 'JOINED', render: (row) => formatDate(row.createdAt) },
  ];

  // Trip table columns
  const tripColumns = [
    { key: 'title', label: 'TRIP' },
    { key: 'destination', label: 'DESTINATION' },
    { key: 'user', label: 'OWNER', render: (row) => row.user?.name || 'Unknown user' },
    {
      key: 'startDate',
      label: 'DATES',
      render: (row) => `${formatDate(row.startDate)} – ${formatDate(row.endDate)}`,
    },
    {
      key: 'budget',
      label: 'BUDGET',
      render: (row) => `${Number(row.budget || 0).toLocaleString()} EGP`,
    },
  ];

  function humanAction(action) {
    if (!action) return '—';
    const labels = {
      'experience.create': 'Created experience',
      'experience.update': 'Updated experience',
      'experience.delete': 'Deleted experience',
      'experience.status': 'Toggled experience status',
      'category.create': 'Created category',
      'user.deactivate': 'Deactivated user',
      'user.reactivate': 'Reactivated user',
      'user.role': 'Changed user role',
      'report.update': 'Updated report',
      'memory.moderate': 'Moderated memory',
      'settings.maintenance': 'Changed maintenance mode',
    };
    return labels[action] ?? action.replace(/\./g, ' › ');
  }

  const hasAttention = attention && Object.values(attention).some((v) => typeof v === 'number' && v > 0);

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      {/* Header + range selector */}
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
            {RANGES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <AdminButton onClick={reload}>
            <RefreshCw aria-hidden="true" className="size-4" />
            Refresh
          </AdminButton>
        </div>
      </div>

      {/* Loading / error */}
      {loading && <AdminLoading label="Loading dashboard data…" />}
      {error && <AdminError message={error} onRetry={reload} />}

      {stats && (
        <>
          {/* ── Maintenance banner ── */}
          {attention.maintenanceEnabled && (
            <div className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-800">
              <WrenchIcon size={18} className="shrink-0" />
              <div>
                <p className="font-semibold text-sm">Maintenance mode is ON</p>
                <p className="text-xs opacity-80">Public visitors are blocked. Only staff can access the platform.</p>
              </div>
              <Link to="/admin/settings" className="ml-auto shrink-0 text-xs font-bold underline">
                Manage
              </Link>
            </div>
          )}

          {/* ── Attention section ── */}
          {hasAttention && (
            <section aria-label="Items requiring attention">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted flex items-center gap-2">
                <AlertTriangle size={14} className="text-amber-500" />
                Needs attention
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                <AttentionCard
                  label="Open reports"
                  value={attention.openReports}
                  to="/admin/reports?status=pending"
                  color="red"
                />
                <AttentionCard
                  label="Unassigned reports"
                  value={attention.unassignedReports}
                  to="/admin/reports?assignedTo=unassigned"
                  color="amber"
                />
                <AttentionCard
                  label="High-priority reports"
                  value={attention.highPriorityReports}
                  to="/admin/reports?priority=high"
                  color="red"
                />
                <AttentionCard
                  label="Flagged memories"
                  value={attention.flaggedMemories}
                  to="/admin/memories?moderationStatus=flagged"
                  color="amber"
                />
                <AttentionCard
                  label="Hidden memories"
                  value={attention.hiddenMemories}
                  to="/admin/memories?moderationStatus=hidden"
                  color="gray"
                />
                <AttentionCard
                  label="Missing coordinates"
                  value={attention.experiencesMissingCoordinates}
                  to="/admin/experiences?missingCoordinates=true"
                  color="blue"
                />
                <AttentionCard
                  label="Inactive experiences"
                  value={attention.experiencesInactive}
                  to="/admin/experiences?status=inactive"
                  color="gray"
                />
                <AttentionCard
                  label="Deactivated users"
                  value={attention.deactivatedUsers}
                  to="/admin/users?status=deactivated"
                  color="gray"
                />
              </div>
            </section>
          )}

          {/* ── Platform totals ── */}
          <AdminStats items={[
            {
              label: 'Active users',
              value: String(stats.totalUsers ?? 0),
              description: 'Active user records in database',
              icon: Users,
            },
            {
              label: 'Active experiences',
              value: String(stats.totalExperiences ?? 0),
              description: 'Published catalog records',
              icon: Landmark,
            },
            {
              label: 'Active trip plans',
              value: String(stats.totalTrips ?? 0),
              description: 'Saved plans, not bookings',
              icon: Map,
            },
            {
              label: 'Published memories',
              value: String(stats.totalMemories ?? 0),
              description: 'Active memory records',
              icon: Images,
            },
          ]} />

          {/* ── Activity section ── */}
          {activity.current && (
            <section aria-label="Activity in selected period">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
                  Activity · {RANGES.find((r) => r.value === range)?.label ?? `Last ${range} days`}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowTable((v) => !v)}
                  className="text-xs font-semibold text-nile-blue hover:underline"
                >
                  {showTable ? 'Show chart' : 'Show table'}
                </button>
              </div>

              {!showTable ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <ActivityCard
                    label="New users"
                    current={activity.current?.users}
                    previous={activity.previous?.users}
                    daily={activity.daily}
                    color="#1E6B8C"
                  />
                  <ActivityCard
                    label="New memories"
                    current={activity.current?.memories}
                    previous={activity.previous?.memories}
                    daily={activity.daily}
                    color="#D6A84F"
                  />
                  <ActivityCard
                    label="New trips"
                    current={activity.current?.trips}
                    previous={activity.previous?.trips}
                    daily={activity.daily}
                    color="#6B9C7E"
                  />
                  <ActivityCard
                    label="New reports"
                    current={activity.current?.reports}
                    previous={activity.previous?.reports}
                    daily={activity.daily}
                    color="#C0392B"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-line overflow-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-surface border-b border-line">
                        <th className="px-3 py-2 text-left font-semibold text-muted">Date</th>
                        <th className="px-3 py-2 text-right font-semibold text-muted">Users</th>
                        <th className="px-3 py-2 text-right font-semibold text-muted">Memories</th>
                        <th className="px-3 py-2 text-right font-semibold text-muted">Trips</th>
                        <th className="px-3 py-2 text-right font-semibold text-muted">Reports</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(activity.daily || []).map((d) => (
                        <tr key={d.date} className="border-b border-line last:border-0">
                          <td className="px-3 py-1.5 font-mono text-muted">{d.date}</td>
                          <td className="px-3 py-1.5 text-right">{d.users}</td>
                          <td className="px-3 py-1.5 text-right">{d.memories}</td>
                          <td className="px-3 py-1.5 text-right">{d.trips}</td>
                          <td className="px-3 py-1.5 text-right">{d.reports}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* ── Top experiences ── */}
          {topExperiences.length > 0 && (
            <section aria-label="Top experiences by memories">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
                  Top experiences · memories in period
                </h2>
                <Link to="/admin/experiences" className="text-xs font-bold text-nile-blue">
                  All experiences
                </Link>
              </div>
              <div className="rounded-xl border border-line overflow-hidden">
                {topExperiences.map((exp, i) => (
                  <div
                    key={exp._id || i}
                    className="flex items-center justify-between gap-3 px-4 py-3 border-b border-line last:border-0 hover:bg-surface transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-nile-blue/10 flex items-center justify-center text-[11px] font-bold text-nile-blue">
                        {i + 1}
                      </span>
                      <p className="font-medium text-sm truncate">{exp.title || exp._id}</p>
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-muted">
                      <Images size={12} />
                      {exp.memoryCount ?? 0}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Recent tables (preserved from original) ── */}
          <section className="grid min-w-0 gap-4 lg:grid-cols-2" aria-label="Recent database records">
            <article className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Recently joined users</h2>
                  <p className="text-xs text-muted">Latest active accounts returned by the admin API.</p>
                </div>
                <Link to="/admin/users" className="text-xs font-bold text-nile-blue">
                  Manage users
                </Link>
              </div>
              <AdminTable columns={userColumns} rows={recentUsers} label={`${recentUsers.length} recent users`} />
            </article>
            <article className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Recently created trip plans</h2>
                  <p className="text-xs text-muted">Itineraries are not reservations or bookings.</p>
                </div>
                <Link to="/admin/trips" className="text-xs font-bold text-nile-blue">
                  View trip plans
                </Link>
              </div>
              <AdminTable columns={tripColumns} rows={recentTrips} label={`${recentTrips.length} recent trip plans`} />
            </article>
          </section>

          {/* ── Recent audit activity ── */}
          {recentAudit.length > 0 && (
            <section aria-label="Recent admin activity">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted flex items-center gap-2">
                  <CalendarDays size={14} />
                  Recent admin activity
                </h2>
                <Link to="/admin/audit" className="text-xs font-bold text-nile-blue">
                  Full audit log
                </Link>
              </div>
              <div className="rounded-xl border border-line overflow-hidden">
                {recentAudit.map((entry, i) => (
                  <div
                    key={entry._id || i}
                    className="flex items-start gap-3 px-4 py-3 border-b border-line last:border-0"
                  >
                    <div className="shrink-0 mt-0.5">
                      <Flag size={14} className="text-nile-blue/50" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-tight">
                        {humanAction(entry.action)}
                        {entry.resourceLabel ? (
                          <span className="font-normal text-muted"> · {entry.resourceLabel}</span>
                        ) : null}
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        {entry.actorName} · {entry.actorRole}
                      </p>
                    </div>
                    <div className="shrink-0 text-xs text-muted whitespace-nowrap">
                      {formatDate(entry.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <AdminFooter />
    </main>
  );
}
