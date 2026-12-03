import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Calendar, CheckCircle2, Clock, Compass, MapPin } from 'lucide-react';

// Summary card for a single planned or completed expedition on the Trips page.
export default function TripCard({ trip }) {
  const tripId = trip._id || trip.id;
  const isCompleted = trip.status === 'Completed';
  const isOngoing = trip.status === 'Ongoing';
  const hasProgress = typeof trip.totalPlaces === 'number' && trip.totalPlaces > 0;

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-[#EFE8DA] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
      <div className={`relative h-48 w-full overflow-hidden ${
        !trip.coverImage || trip.coverImage === '/echo-logo.svg'
          ? 'bg-[#FFF9EE] border-b border-[#EFE8DA]'
          : 'bg-[#E6F3F5]'
      }`}>
        <img
          src={trip.coverImage || '/echo-logo.svg'}
          alt={trip.title}
          onError={(e) => {
            e.currentTarget.src = '/echo-logo.svg';
            e.currentTarget.className = 'w-full h-full object-contain p-8 bg-[#FFF9EE]';
          }}
          className={
            !trip.coverImage || trip.coverImage === '/echo-logo.svg'
              ? 'w-full h-full object-contain p-8'
              : 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90'
          }
        />
        {trip.coverImage && trip.coverImage !== '/echo-logo.svg' && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        )}

        <div className="absolute top-4 left-4">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase backdrop-blur-md shadow-xs ${
              isCompleted
                ? 'bg-emerald-500/90 text-white'
                : isOngoing
                ? 'bg-[#936C17]/90 text-white'
                : 'bg-white/90 text-[#006375]'
            }`}
          >
            {isCompleted ? <CheckCircle2 size={12} /> : <Clock size={12} />}
            <span>{trip.status || 'Planned'}</span>
          </span>
        </div>

        <div className="absolute bottom-3 right-4 px-3 py-1 rounded-full bg-[#1D1C15]/80 backdrop-blur-md text-[11px] font-semibold text-[#FFDEA6]">
          {Number(trip.budget || 0).toLocaleString()} EGP Budget
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#006375] font-semibold">
            <MapPin size={13} />
            <span className="truncate">{trip.destination}</span>
          </div>

          <h3 className="text-xl font-serif font-bold text-[#1D1C15] leading-snug group-hover:text-[#006375] transition-colors">
            {trip.title}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            {trip.experiences?.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-[#006375] font-semibold bg-[#E6F3F5] px-2.5 py-1 rounded-lg w-fit">
                <Compass size={12} />
                <span>
                  {trip.experiences.length} {trip.experiences.length === 1 ? 'Sanctuary' : 'Sanctuaries'}
                </span>
              </div>
            )}
            {hasProgress && (
              <div className="flex items-center gap-1.5 text-xs text-[#936C17] font-semibold bg-[#FFF4DC] px-2.5 py-1 rounded-lg w-fit">
                <CheckCircle2 size={12} />
                <span>{trip.visitedCount} / {trip.totalPlaces} Visited</span>
              </div>
            )}
          </div>

          {trip.notes && <p className="text-xs text-[#446271] line-clamp-3 leading-relaxed">{trip.notes}</p>}

          {!!trip.experiences?.length && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {trip.experiences.map((exp) => {
                const expId = exp?._id || exp?.id;
                return expId ? (
                  <Link
                    key={expId}
                    to={`/experiences/${expId}`}
                    className="rounded-lg bg-[#E6F3F5] px-2.5 py-1 text-[11px] font-semibold text-[#006375] hover:underline"
                  >
                    {exp.name || 'View experience'}
                  </Link>
                ) : null;
              })}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[#F3EDE2] flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-[#8A857C]">
            <div className="flex items-center gap-1.5">
              <Calendar size={13} className="text-[#936C17]" />
              <span>
                {trip.dateRange
                  ? trip.dateRange
                  : trip.startDate
                  ? `${new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${
                      trip.endDate
                        ? new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : 'Ongoing'
                    }`
                  : 'Flexible Dates'}
              </span>
            </div>

            <Link to="/profile" className="text-[#888577] hover:text-[#006375] font-semibold hover:underline inline-flex items-center gap-1 text-[11px]">
              <span>Dossier</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          <Link
            to={`/trips/${tripId}/progress`}
            className="w-full py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl transition-all inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer active:scale-98"
          >
            <Activity size={13} />
            <span>Track Trip Progress</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
