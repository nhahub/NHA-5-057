const variants = {
  Active: 'bg-success-bg text-success',
  Confirmed: 'bg-success-bg text-success',
  Approved: 'bg-success-bg text-success',
  Pending: 'bg-warning-bg text-warning',
  'In review': 'bg-warning-bg text-warning',
  Cancelled: 'bg-table-head text-muted dark:bg-white/10 dark:text-papyrus-sand',
  Suspended: 'bg-danger-bg text-danger',
  Rejected: 'bg-danger-bg text-danger',
  High: 'bg-danger-bg text-danger',
  Medium: 'bg-warning-bg text-warning',
  Low: 'bg-table-head text-muted dark:bg-white/10 dark:text-papyrus-sand',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
        variants[status] || 'bg-info-bg text-info'
      }`}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      <span className="break-words">{status}</span>
    </span>
  );
}
