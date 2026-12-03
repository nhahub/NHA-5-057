import { AlertCircle, LoaderCircle } from 'lucide-react';
import { AdminButton } from './AdminModal';

export function AdminLoading({ label = 'Loading records…' }) {
  return (
    <div role="status" className="flex min-h-36 items-center justify-center gap-2 rounded-2xl border border-line bg-white text-sm text-muted">
      <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      {label}
    </div>
  );
}

export function AdminError({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-danger">
      <span className="flex min-w-0 items-start gap-2"><AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{message}</span>
      {onRetry && <AdminButton onClick={onRetry}>Retry</AdminButton>}
    </div>
  );
}

export function AdminEmpty({ title, description, children }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center">
      <p className="text-sm font-semibold text-ink">{title || children || 'No records found.'}</p>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
  );
}
