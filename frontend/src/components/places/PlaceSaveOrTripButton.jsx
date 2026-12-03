import { Bookmark, Check, PlusCircle } from 'lucide-react';

export default function PlaceSaveOrTripButton({
  place,
  isAttractions,
  isSaved,
  isAddingTrip,
  isAddedToTrip,
  onToggleSave,
  onAddToTrip,
  className = '',
  addedLabel = 'In Trips',
}) {
  if (isAttractions) {
    return (
      <button
        type="button"
        disabled={isAddingTrip || isAddedToTrip}
        onClick={() => onAddToTrip(place)}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap ${
          isAddedToTrip
            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
            : 'bg-[#F4E8CF] hover:bg-[#D6A84F]/40 text-[#1D1C15]'
        } ${className}`}
        title="Add this landmark to My Trips"
      >
        {isAddedToTrip ? (
          <>
            <Check className="w-3.5 h-3.5 shrink-0" />
            {addedLabel}
          </>
        ) : isAddingTrip ? (
          'Adding…'
        ) : (
          <>
            <PlusCircle className="w-3.5 h-3.5 shrink-0" />
            Add to Trip
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onToggleSave(place)}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap ${
        isSaved
          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
          : 'bg-[#F4E8CF] hover:bg-[#D6A84F]/40 text-[#1D1C15]'
      } ${className}`}
      title={isSaved ? 'Saved to your collection' : 'Save this place'}
    >
      <Bookmark className={`w-3.5 h-3.5 shrink-0 ${isSaved ? 'fill-emerald-700' : ''}`} />
      {isSaved ? 'Saved' : 'Save'}
    </button>
  );
}
