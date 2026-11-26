import { Info, X } from 'lucide-react';
import ReportStatusBadge from './ReportStatusBadge';

/**
 * Modal displaying full details, status timeline, evidence photo, and ECHO replies for a report.
 */
export default function ReportDetailsModal({ report, onClose }) {
  if (!report) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E2D7] pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <ReportStatusBadge status={report.status} showIcon={false} />
              <span className="text-xs font-mono text-[#888577] bg-[#F5EFE6] px-2.5 py-0.5 rounded-md border border-[#E7E2D7]">
                ID: {report.id}
              </span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#1D1C15] mt-1">
              {report.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Status and public timeline */}
        <div className="bg-[#FFF9EE] border border-[#E7E2D7] p-4 rounded-2xl text-xs space-y-3">
          <div className="flex items-center justify-between font-bold text-[#1D1C15]">
            <span className="flex items-center gap-1.5">
              <Info size={14} className="text-[#936C17]" />
              <span>Report status</span>
            </span>
            <span className="text-[#888577] font-normal text-[11px]">
              Updated {new Date(report.updatedAt).toLocaleDateString()}
            </span>
          </div>
          {report.timeline?.length > 0 && (
            <ol className="space-y-2 border-t border-[#E7E2D7]/70 pt-3">
              {report.timeline.map((event, index) => (
                <li
                  key={`${event.status}-${event.changedAt || index}`}
                  className="flex items-center justify-between gap-3 text-[#626053]"
                >
                  <span>{event.displayStatus || event.status}</span>
                  {event.changedAt && (
                    <time>{new Date(event.changedAt).toLocaleString()}</time>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="space-y-2 text-xs">
          <span className="font-bold text-[#1D1C15] uppercase tracking-wider block">
            Detailed Report Description
          </span>
          <p className="text-sm text-[#55534A] leading-relaxed whitespace-pre-wrap bg-white p-4 rounded-xl border border-[#E7E2D7]">
            {report.description}
          </p>
        </div>

        {report.attachmentUrl && (
          <div className="space-y-2">
            <span className="font-bold text-xs text-[#1D1C15] uppercase tracking-wider block">
              Attached Photo Evidence
            </span>
            <div className="max-h-64 rounded-2xl overflow-hidden bg-[#E7E2D7] border border-[#E7E2D7]">
              <img
                src={report.attachmentUrl}
                alt="Report photo"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-[#F5EFE6]/50 rounded-xl border border-[#E7E2D7] text-xs">
          <div>
            <span className="text-[10px] font-bold text-[#888577] uppercase block">Category</span>
            <span className="font-bold text-[#1D1C15]">{report.category}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#888577] uppercase block">
              Related Destination
            </span>
            <span className="font-bold text-[#1D1C15]">
              {report.relatedPlace || report.relatedTripTitle}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#888577] uppercase block">Date Filed</span>
            <span className="font-bold text-[#1D1C15]">
              {new Date(report.submittedAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        {report.publicReply && (
          <div className="space-y-2 text-xs">
            <span className="font-bold text-[#1D1C15] uppercase tracking-wider block">
              Reply from ECHO
            </span>
            <p className="text-sm text-[#55534A] leading-relaxed whitespace-pre-wrap bg-[#E6F3F5] p-4 rounded-xl border border-[#CEE7EB]">
              {report.publicReply}
            </p>
          </div>
        )}

        <div className="flex items-center justify-end pt-3 border-t border-[#E7E2D7]">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Done Viewing
          </button>
        </div>
      </div>
    </div>
  );
}
