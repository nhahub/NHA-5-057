import { Calendar, Eye, Layers, MapPin } from 'lucide-react';
import ReportStatusBadge from './ReportStatusBadge';

/**
 * Summary card for a single traveler report in the reports list.
 */
export default function ReportCard({ report, onSelect }) {
  return (
    <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 sm:p-6 shadow-xs hover:border-[#006375]/40 transition-all flex flex-col justify-between space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <ReportStatusBadge status={report.status} />
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#F5EFE6] text-[#626053]">
              {report.category}
            </span>
            <span className="text-[11px] font-mono text-[#888577]">
              ID: {report.id}
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-serif font-bold text-[#1D1C15]">
            {report.title}
          </h3>

          <p className="text-xs text-[#626053] leading-relaxed line-clamp-2">
            {report.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#888577] pt-1">
            {report.relatedTripTitle && (
              <span className="flex items-center gap-1 text-[#006375] font-medium">
                <Layers size={13} />
                {report.relatedTripTitle}
              </span>
            )}
            {report.relatedPlace && (
              <span className="flex items-center gap-1">
                <MapPin size={13} className="text-[#936C17]" />
                {report.relatedPlace}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {new Date(report.submittedAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>

        {report.attachmentUrl && (
          <div className="w-24 h-20 rounded-xl overflow-hidden bg-[#E7E2D7] shrink-0 border border-[#E7E2D7]">
            <img
              src={report.attachmentUrl}
              alt="Report attachment"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7E2D7]/60 text-xs">
        <span className="text-[11px] text-[#888577]">
          Report code:{' '}
          <strong className="font-mono text-[#1D1C15]">
            {report.reportCode || report.id}
          </strong>
        </span>

        <button
          type="button"
          onClick={() => onSelect(report)}
          className="px-4 py-1.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Eye size={13} />
          <span>View Details</span>
        </button>
      </div>
    </div>
  );
}
