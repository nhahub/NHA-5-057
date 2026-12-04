import { Star, MessageSquareQuote } from 'lucide-react';

// Public Voyager Ratings & Reviews section displayed on ExperienceDetails for all users.
export default function ExperienceReviewsSection({ experience }) {
  const reviews = Array.isArray(experience?.reviews) ? experience.reviews : [];
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
      : Number(experience?.rating || 0).toFixed(1);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold tracking-[0.2em] text-[#006375] uppercase">
            VOYAGER RATINGS &amp; REVIEWS
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15] mt-1">
            Traveler Impressions
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 bg-white border border-[#E7E2D7] px-4 py-2 rounded-xl self-start sm:self-auto shadow-2xs">
          <Star size={16} className="fill-[#765400] text-[#765400]" />
          <span className="font-serif font-bold text-base text-[#1D1C15]">{avgRating}</span>
          <span className="text-xs text-[#626053]">
            ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EDE8DD] p-8 text-center space-y-2">
          <MessageSquareQuote className="w-8 h-8 text-[#006375]/60 mx-auto" />
          <p className="text-sm font-serif font-bold text-[#1D1C15]">No voyager reviews yet</p>
          <p className="text-xs text-[#626053]">
            Travelers who visit this sanctuary and rate it in their trip progress will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((item, idx) => {
            const reviewerName = item.user?.name || 'Voyager';
            const reviewerAvatar = item.user?.image;
            return (
              <article
                key={item._id || `${reviewerName}-${idx}`}
                className="bg-white rounded-2xl border border-[#EDE8DD] p-5 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {reviewerAvatar ? (
                      <img
                        src={reviewerAvatar}
                        alt={reviewerName}
                        className="w-9 h-9 rounded-full object-cover border border-[#E7E2D7] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#E6F3F5] text-[#006375] flex items-center justify-center text-xs font-bold shrink-0">
                        {reviewerName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1D1C15] truncate">{reviewerName}</p>
                      {item.placeName && (
                        <p className="text-[11px] text-[#006375] font-medium truncate">
                          Stop: {item.placeName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[#765400] shrink-0">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={13}
                        className={star <= Number(item.rating || 0) ? 'fill-[#765400] text-[#765400]' : 'text-slate-300'}
                      />
                    ))}
                  </div>
                </div>

                {item.whatDid && (
                  <p className="text-xs text-[#626053]">
                    <strong className="text-[#1D1C15]">Activity: </strong>
                    {item.whatDid}
                  </p>
                )}

                {item.review && (
                  <p className="text-xs sm:text-sm text-[#3E484C] leading-relaxed italic border-l-2 border-[#006375] pl-3">
                    &quot;{item.review}&quot;
                  </p>
                )}

                <p className="text-[11px] text-[#888577] pt-1">
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Verified Visit'}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
