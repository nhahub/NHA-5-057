import { CheckCircle2, Clock, Sparkles, XCircle } from 'lucide-react';

const STATUS_STYLES = {
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  'Under Review': 'bg-amber-50 text-amber-900 border-amber-300',
  Dismissed: 'bg-rose-50 text-rose-800 border-rose-300',
};

/**
 * Renders a color-coded status pill for a traveler report.
 */
export default function ReportStatusBadge({ status, showIcon = true }) {
  const styleClass =
    STATUS_STYLES[status] || 'bg-[#E6F3F5] text-[#006375] border-[#CEE7EB]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${styleClass}`}
    >
      {showIcon && status === 'Resolved' && (
        <CheckCircle2 size={12} className="text-emerald-600" />
      )}
      {showIcon && ['Under Review', 'Assigned', 'In Progress'].includes(status) && (
        <Clock size={12} className="text-amber-600" />
      )}
      {showIcon && status === 'Dismissed' && (
        <XCircle size={12} className="text-rose-600" />
      )}
      {showIcon && status === 'Received' && (
        <Sparkles size={12} className="text-[#006375]" />
      )}
      <span>{status}</span>
    </span>
  );
}
