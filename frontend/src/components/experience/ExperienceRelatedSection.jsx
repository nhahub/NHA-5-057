import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Section 07: Parallel/related experiences grid shown at the bottom of the page.
 */
export default function ExperienceRelatedSection({ relatedExperiences }) {
  if (!relatedExperiences?.length) return null;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center justify-between border-b border-[#ede8dd] pb-4">
        <div>
          <span className="text-[#765400] text-[12px] font-bold tracking-widest uppercase">PARALLEL VOYAGES</span>
          <h2 className="text-[#1d1c15] text-[26px] md:text-[32px] font-semibold tracking-tight mt-1">
            Travelers Who Loved This Also Explored
          </h2>
        </div>
        <Link to="/explore" className="text-[#147d92] hover:underline text-[13px] font-semibold">
          View all cultural escapes →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {relatedExperiences.map((exp) => {
          const expId = exp._id || exp.id;
          const expTitle = exp.name || exp.title || 'Curated Escape';
          const expImage = exp.images?.[0] || exp.heroImage || exp.image || '/hero-pyramids.jpg';
          const expPrice = exp.price || 0;
          const expLocation = exp.location || 'Egypt';
          const expCategory = exp.category || '';

          return (
            <div
              key={expId}
              className="min-w-0 bg-white rounded-[16px] overflow-hidden border border-[#ede8dd] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <div className="relative h-[180px]">
                  <img src={expImage} alt={expTitle} className="w-full h-full object-cover" />
                  {expCategory && (
                    <span className="absolute top-2.5 left-2.5 bg-[#fff9ee]/90 text-[#006375] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      {expCategory}
                    </span>
                  )}
                </div>
                <div className="p-4 flex flex-col gap-1.5">
                  <span className="text-[#6e797c] text-[11px] font-semibold">{expLocation}</span>
                  <h4 className="[overflow-wrap:anywhere] text-[#1d1c15] font-bold text-[17px] leading-snug">
                    <Link to={`/experiences/${expId}`} className="hover:text-[#147d92]">
                      {expTitle}
                    </Link>
                  </h4>
                  <p className="[overflow-wrap:anywhere] text-[#3e484c] text-[13px] line-clamp-2 mt-1">
                    {typeof exp.description === 'string' ? exp.description : exp.subtitle || ''}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0 border-t border-[#f3ede2] flex items-center justify-between mt-2">
                <span className="text-[#765400] font-bold text-[14px]">{expPrice.toLocaleString()} EGP</span>
                <Link
                  to={`/experiences/${expId}`}
                  className="text-[#147d92] hover:underline text-[13px] font-semibold flex items-center gap-1"
                >
                  <span>Explore</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
