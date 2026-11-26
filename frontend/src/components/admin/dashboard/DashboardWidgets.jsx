import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export function formatAdminDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

export function humanAction(action) {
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

function trendPercent(current, previous) {
  if (!previous || previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function TrendBadge({ current, previous }) {
  const pct = trendPercent(current, previous);
  if (pct === null) return null;
  if (pct === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
        <Minus size={12} />0%
      </span>
    );
  }
  if (pct > 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
        <TrendingUp size={12} />+{pct}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500">
      <TrendingDown size={12} />{pct}%
    </span>
  );
}

export function AttentionCard({ label, value, to, color = 'amber' }) {
  if (!value) return null;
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

function resolveDailyField(label) {
  const l = label.toLowerCase();
  if (l.includes('user')) return 'users';
  if (l.includes('memor')) return 'memories';
  if (l.includes('trip')) return 'trips';
  if (l.includes('report')) return 'reports';
  return 'users';
}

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

export function ActivityCard({ label, current, previous, daily, color }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
        <TrendBadge current={current} previous={previous} />
      </div>
      <p className="text-2xl font-bold text-ink leading-none">{(current ?? 0).toLocaleString()}</p>
      {daily && <MiniBarChart data={daily} field={resolveDailyField(label)} color={color} />}
    </div>
  );
}
