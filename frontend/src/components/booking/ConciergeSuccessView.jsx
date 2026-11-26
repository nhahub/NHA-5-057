import { CheckCircle2, Compass } from 'lucide-react';

/**
 * Confirmation receipt view shown after scheduling a concierge booking.
 */
export default function ConciergeSuccessView({ confirmedBooking, onClose, onTrackProgress }) {
  return (
    <div className="text-center py-4 space-y-5 animate-in fade-in zoom-in-95">
      <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
        <CheckCircle2 size={32} />
      </div>

      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-emerald-800 tracking-wider uppercase bg-emerald-100/60 px-3 py-1 rounded-full border border-emerald-200">
          Reservation Confirmed · {confirmedBooking.reference}
        </span>
        <h3 className="text-2xl font-serif font-bold text-[#1D1C15] pt-2">
          Your Sanctuary is Reserved!
        </h3>
        <p className="text-xs text-[#446271] max-w-sm mx-auto leading-relaxed">
          Dear {confirmedBooking.contactName}, your personalized voyage for{' '}
          <strong>&ldquo;{confirmedBooking.title}&rdquo;</strong> has been logged in your Trips logbook.
        </p>
      </div>

      <div className="bg-[#FAF8F5] border border-[#E7E2D7] rounded-2xl p-4 text-xs space-y-2 text-left">
        <div className="flex items-center justify-between border-b border-[#E7E2D7] pb-2">
          <span className="text-[#888577]">Destination</span>
          <span className="font-semibold text-[#1D1C15]">{confirmedBooking.location}</span>
        </div>
        <div className="flex items-center justify-between border-b border-[#E7E2D7] pb-2">
          <span className="text-[#888577]">Expedition Dates</span>
          <span className="font-semibold text-[#1D1C15]">{confirmedBooking.dateRange}</span>
        </div>
        <div className="flex items-center justify-between border-b border-[#E7E2D7] pb-2">
          <span className="text-[#888577]">Voyagers &amp; Group</span>
          <span className="font-semibold text-[#1D1C15]">
            {confirmedBooking.travelers} Persons ({confirmedBooking.travelType})
          </span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-[#888577]">Total Budget Target</span>
          <span className="font-bold text-[#006375] font-serif text-sm">
            {confirmedBooking.totalPrice.toLocaleString()} EGP
          </span>
        </div>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onTrackProgress}
          className="w-full sm:w-auto px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Compass size={14} />
          <span>Track Expedition Progress</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="w-full sm:w-auto px-5 py-2.5 bg-white border border-[#E7E2D7] hover:bg-[#F5EFE6] text-[#1D1C15] text-xs font-semibold rounded-xl cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}
