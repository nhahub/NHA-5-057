import { Edit2, Star } from 'lucide-react';

// Tab 3: Displays all visited stops in the trip so users can rate or edit reviews directly here.
export default function TripReviewsTab({ visitedPlaces = [], reviewsList = [], avgRating, onEditVisit, onGoToPlaces }) {
  const items = visitedPlaces.length > 0 ? visitedPlaces : reviewsList;

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15]">Ratings &amp; Voyager Reviews</h2>
          <p className="text-xs text-[#626053] mt-1">
            Visited stops in your trip — rate and review each place directly here. Your ratings also appear on the Experience Details page.
          </p>
        </div>

        {reviewsList.length > 0 && (
          <div className="flex items-center gap-2 bg-[#FFFDF9] border border-[#E7E2D7] px-4 py-2 rounded-xl self-start sm:self-auto">
            <Star size={16} className="fill-[#765400] text-[#765400]" />
            <span className="font-serif font-bold text-base text-[#1D1C15]">{avgRating}</span>
            <span className="text-xs text-[#888577]">Average Rating ({reviewsList.length} rated)</span>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-[#FFFDF9] rounded-2xl border border-dashed border-[#E7E2D7] p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#F5EFE6] text-[#765400] flex items-center justify-center mx-auto">
            <Star size={22} />
          </div>
          <h3 className="text-base font-serif font-bold text-[#1D1C15]">No Visited Places Yet</h3>
          <p className="text-xs text-[#626053] max-w-md mx-auto">
            Mark any stop as visited in &quot;Planned vs. Visited&quot; first, then it will appear here for rating and review.
          </p>
          <button
            type="button"
            onClick={onGoToPlaces}
            className="px-4 py-2 bg-[#006375] text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Go to Places List
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((place) => {
            const hasRating = Number(place.rating) > 0;
            return (
              <div key={place.id} className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-[#006375] uppercase tracking-wider block">
                      Stop 0{place.order} · {place.address || place.experienceName || 'Visited Stop'}
                    </span>
                    <h4 className="text-base font-serif font-bold text-[#1D1C15] mt-0.5">{place.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditVisit(place)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      hasRating
                        ? 'text-[#626053] hover:text-[#006375] bg-[#F5EFE6]'
                        : 'bg-[#006375] hover:bg-[#004f5e] text-white'
                    }`}
                  >
                    {hasRating ? <Edit2 size={12} /> : <Star size={12} />}
                    <span>{hasRating ? 'Edit Rating' : 'Rate Place'}</span>
                  </button>
                </div>

                {hasRating ? (
                  <div className="flex items-center gap-1 text-[#765400]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        className={star <= place.rating ? 'fill-[#765400] text-[#765400]' : 'text-slate-300'}
                      />
                    ))}
                    <span className="text-xs font-bold text-[#1D1C15] ml-1.5">{place.rating}.0 / 5.0</span>
                  </div>
                ) : (
                  <p className="text-xs text-[#765400] font-medium">Visited — click &quot;Rate Place&quot; to add your rating &amp; review.</p>
                )}

                {place.whatDid && (
                  <p className="text-xs text-[#626053]">
                    <strong className="text-[#1D1C15]">Activity: </strong>
                    {place.whatDid}
                  </p>
                )}

                {place.review && (
                  <blockquote className="border-l-2 border-[#006375] pl-3 italic text-xs text-[#55534A] leading-relaxed">
                    &quot;{place.review}&quot;
                  </blockquote>
                )}

                <div className="flex items-center justify-between text-[11px] text-[#888577] pt-2 border-t border-[#E7E2D7]/60">
                  <span>Paid: {place.paidAmount ? `${place.paidAmount.toLocaleString()} EGP` : '0 EGP'}</span>
                  <span>{place.reviewCreatedAt ? new Date(place.reviewCreatedAt).toLocaleDateString() : 'Visited'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
