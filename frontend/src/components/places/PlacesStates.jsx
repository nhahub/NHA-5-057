import { Building2, Compass, UtensilsCrossed } from 'lucide-react';

export function PlacesErrorBanner({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 flex items-center justify-between gap-4">
      <span>{error}</span>
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-1.5 rounded-xl bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
      >
        Retry
      </button>
    </div>
  );
}

export function PlacesLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-[#E7E2D7] overflow-hidden animate-pulse">
          <div className="h-52 bg-[#F4E8CF]/60" />
          <div className="p-5 space-y-3">
            <div className="h-5 w-3/4 bg-[#E7E2D7] rounded" />
            <div className="h-4 w-1/2 bg-[#F4E8CF] rounded" />
            <div className="h-12 w-full bg-[#FAF5EA] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PlacesEmptyState({ isRestaurants, isAttractions, onReset }) {
  const Icon = isRestaurants ? UtensilsCrossed : isAttractions ? Compass : Building2;
  const heading = isRestaurants
    ? 'No restaurants matched your filter'
    : isAttractions
      ? 'No landmarks matched your filter'
      : 'No stays matched your filter';

  return (
    <div className="bg-white rounded-2xl border border-[#E7E2D7] p-12 text-center space-y-3">
      <Icon className="w-10 h-10 text-[#936C17] mx-auto" />
      <h3 className="text-lg font-sans font-bold text-[#1D1C15]">{heading}</h3>
      <p className="text-sm text-[#626053]">
        Try clearing your search or selecting &ldquo;All Egypt&rdquo; to see top-rated places.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="px-5 py-2 rounded-full bg-[#006375] text-white text-xs font-semibold cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );
}
