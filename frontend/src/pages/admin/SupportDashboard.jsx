import { useCallback } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Clock,
  CheckCircle2,
  UserCheck,
  Inbox,
  Images,
  TrendingUp,
  RefreshCw,
  ArrowRight,
  MapPin,
  Flag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminStats from '../../components/admin/AdminStats';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { AdminButton } from '../../components/admin/AdminModal';
import { PageHeader, AdminFooter } from './Dashboard';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/admin/useAdminResource';

export default function SupportDashboard() {
  const requestStats = useCallback(() => adminService.reports.getStats(), []);
  const { data: response, loading, error, reload } = useAdminResource(requestStats);
  const stats = response?.data?.stats ?? response?.data;

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="TRUST & SAFETY / CONSOLE"
        title="Community Trust & Moderation Queue"
        description="Triage community reports, monitor high-priority escalations, and review flagged memory submissions."
        action={
          <AdminButton onClick={reload}>
            <RefreshCw aria-hidden="true" className="size-4" />
            Refresh Queue
          </AdminButton>
        }
      />

      {loading && <AdminLoading label="Loading moderation queue statistics…" />}
      {error && <AdminError message={error} onRetry={reload} />}

      {stats && (
        <>
          {/* Top Primary Operational KPIs */}
          <AdminStats
            items={[
              {
                label: 'Open Reports',
                value: String(stats.openTotal ?? 0),
                description: 'Active reports requiring triage',
                icon: Inbox,
              },
              {
                label: 'Unassigned Queue',
                value: String(stats.unassignedOpen ?? 0),
                description: 'Unclaimed open submissions',
                icon: AlertTriangle,
              },
              {
                label: 'Assigned To Me',
                value: String(stats.assignedToMe ?? 0),
                description: 'Your active workload',
                icon: UserCheck,
              },
              {
                label: 'High & Urgent',
                value: String(stats.openHighUrgent ?? 0),
                description: 'Critical priority items',
                icon: ShieldAlert,
              },
            ]}
          />

          {/* Secondary Moderation Metrics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Link
              to="/admin/memories?status=flagged"
              className="flex items-center justify-between p-4 bg-white rounded-2xl border border-line hover:border-egyptian-gold/60 transition shadow-2xs group"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Flagged Memories
                </span>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {stats.flaggedMemoriesCount ?? 0}
                </p>
                <span className="text-[11px] text-amber-800 font-medium">Pending review</span>
              </div>
              <div className="size-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Images className="size-5" />
              </div>
            </Link>

            <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-line shadow-2xs">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Oldest Open Ticket
                </span>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {stats.oldestOpenAgeDays ?? 0} <span className="text-xs text-muted font-normal">days</span>
                </p>
                <span className="text-[11px] text-muted">Queue SLA age</span>
              </div>
              <div className="size-10 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center">
                <Clock className="size-5" />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-line shadow-2xs">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  New (7 Days)
                </span>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {stats.createdLast7Days ?? 0}
                </p>
                <span className="text-[11px] text-emerald-800 font-medium">Weekly intake</span>
              </div>
              <div className="size-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <TrendingUp className="size-5" />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-line shadow-2xs">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Resolved (7 Days)
                </span>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {stats.resolvedLast7Days ?? 0}
                </p>
                <span className="text-[11px] text-indigo-800 font-medium">Throughput</span>
              </div>
              <div className="size-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <CheckCircle2 className="size-5" />
              </div>
            </div>
          </div>

          {/* Quick Filter Shortcuts & Queue Breakdown */}
          <section className="grid gap-6 xl:grid-cols-2">
            {/* Status Breakdown */}
            <article className="p-6 bg-white rounded-2xl border border-line shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-ink">Reports by Status</h2>
                  <p className="text-xs text-muted">Breakdown across active ticket states</p>
                </div>
                <Link
                  to="/admin/reports"
                  className="inline-flex items-center gap-1 text-xs font-bold text-nile-blue hover:underline"
                >
                  Open Queue <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { key: 'pending', label: 'Received', color: 'bg-amber-50 text-amber-800 border-amber-200' },
                  { key: 'under_review', label: 'Under Review', color: 'bg-sky-50 text-sky-800 border-sky-200' },
                  { key: 'assigned', label: 'Assigned', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
                  { key: 'in_progress', label: 'In Progress', color: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
                  { key: 'resolved', label: 'Resolved', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
                  { key: 'dismissed', label: 'Dismissed', color: 'bg-zinc-100 text-zinc-700 border-zinc-200' },
                ].map((st) => (
                  <Link
                    key={st.key}
                    to={`/admin/reports?status=${st.key}`}
                    className={`p-3 rounded-xl border flex flex-col justify-between transition hover:shadow-xs ${st.color}`}
                  >
                    <span className="text-[11px] font-bold">{st.label}</span>
                    <span className="text-lg font-bold mt-1">
                      {stats.byStatus?.[st.key] ?? 0}
                    </span>
                  </Link>
                ))}
              </div>
            </article>

            {/* Quick Actions & Category Overview */}
            <article className="p-6 bg-white rounded-2xl border border-line shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-ink">Reports by Category</h2>
                  <p className="text-xs text-muted">Primary issue types reported</p>
                </div>
                <Link
                  to="/admin/memories"
                  className="inline-flex items-center gap-1 text-xs font-bold text-nile-blue hover:underline"
                >
                  Moderate Memories <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {Object.entries(stats.byCategory || {}).map(([cat, count]) => (
                  <div
                    key={cat}
                    className="p-3 rounded-xl bg-surface border border-line flex flex-col justify-between"
                  >
                    <span className="text-[11px] font-semibold text-muted capitalize">
                      {cat.replace(/_/g, ' ')}
                    </span>
                    <span className="text-base font-bold text-ink mt-0.5">{count}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-2">
                <Link
                  to="/admin/reports?targetType=place"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 transition"
                >
                  <MapPin className="size-3.5" /> Place Submissions
                </Link>
                <Link
                  to="/admin/reports?targetType=memory"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 text-xs font-semibold hover:bg-purple-100 transition"
                >
                  <Flag className="size-3.5" /> Memory Reports
                </Link>
                <Link
                  to="/admin/support"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold hover:bg-sky-100 transition"
                >
                  <Inbox className="size-3.5" /> Support Inbox
                </Link>
              </div>
            </article>
          </section>
        </>
      )}

      <AdminFooter />
    </main>
  );
}
