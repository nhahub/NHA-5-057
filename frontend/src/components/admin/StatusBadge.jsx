const statusMap = {
  // General & Catalog
  active: { label: 'Active', classes: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  inactive: { label: 'Inactive', classes: 'bg-zinc-100 text-zinc-700 border-zinc-200' },

  // Memories Moderation (Hybrid Policy)
  approved: { label: 'Approved', classes: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  flagged: { label: 'Flagged', classes: 'bg-amber-50 text-amber-800 border-amber-200' },
  hidden: { label: 'Hidden', classes: 'bg-rose-50 text-rose-800 border-rose-200' },

  // Reports Lifecycle
  pending: { label: 'Pending', classes: 'bg-amber-50 text-amber-800 border-amber-200' },
  under_review: { label: 'Under Review', classes: 'bg-sky-50 text-sky-800 border-sky-200' },
  resolved: { label: 'Resolved', classes: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  dismissed: { label: 'Dismissed', classes: 'bg-zinc-100 text-zinc-700 border-zinc-200' },

  // Roles
  admin: { label: 'Admin', classes: 'bg-amber-50 text-amber-900 border-egyptian-gold/30' },
  user: { label: 'User', classes: 'bg-blue-50 text-blue-800 border-blue-200' },

  // Trips
  planned: { label: 'Planned', classes: 'bg-sky-50 text-sky-800 border-sky-200' },
  completed: { label: 'Completed', classes: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Cancelled', classes: 'bg-rose-50 text-rose-800 border-rose-200' },
};

export default function StatusBadge({ status, className = '' }) {
  if (status === null || status === undefined) return null;

  const key = String(status).toLowerCase().trim().replace(/[\s-]+/g, '_');
  const matched = statusMap[key] || {
    label: String(status),
    classes: 'bg-zinc-100 text-zinc-800 border-zinc-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide capitalize shadow-2xs ${matched.classes} ${className}`}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current opacity-80" />
      <span>{matched.label}</span>
    </span>
  );
}
