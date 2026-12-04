import { Link } from 'react-router-dom';
import { ExternalLink, Eye, MapPin, Sparkles, Star } from 'lucide-react';
import PlaceImage from './PlaceImage';
import PlaceSaveOrTripButton from './PlaceSaveOrTripButton';
import { buildPlaceAiPrompt, formatPriceLevel, hasRealImage, isIllustrativeImage } from '../../utils/placeUtils';

export default function PlaceCard({
  place,
  section,
  isAttractions,
  isSaved,
  isAddingTrip,
  isAddedToTrip,
  onSelect,
  onToggleSave,
  onAddToTrip,
}) {
  const priceSymbol = formatPriceLevel(place.priceLevel);
  const isReal = hasRealImage(place);
  const isIllustrative = isIllustrativeImage(place);

  return (
    <article className="bg-white rounded-2xl border border-[#E7E2D7] overflow-hidden shadow-[0px_8px_24px_-6px_rgba(11,45,58,0.06)] hover:shadow-[0px_16px_36px_-8px_rgba(11,45,58,0.12)] hover:border-[#D6A84F] transition-all flex flex-col justify-between group">
      <div>
        <div
          className={`relative h-52 overflow-hidden ${
            isReal ? 'bg-[#F4E8CF]' : 'bg-gradient-to-br from-[#FFF9EE] via-[#FAF0DA] to-[#F2E2BE] border-b border-[#E7E2D7]'
          }`}
        >
          <PlaceImage
            place={place}
            section={section}
            realClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            fallbackClassName="w-full h-full object-contain p-12"
          />

          {isIllustrative && (
            <span
              className="absolute bottom-3 left-3 bg-[#1D1C15]/75 backdrop-blur-xs text-white/90 px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide"
              title={place.photographer ? `Illustrative photo by ${place.photographer}` : 'Illustrative stock image'}
            >
              Illustrative image
            </span>
          )}

          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#1D1C15]/85 backdrop-blur-md text-[#FFDEA6] px-3 py-1 rounded-full text-xs font-bold">
            <Star className="w-3.5 h-3.5 fill-[#D6A84F] text-[#D6A84F]" />
            <span>{place.rating ? place.rating.toFixed(1) : 'New'}</span>
            {place.userRatingCount > 0 && (
              <span className="text-white/75 font-normal">({place.userRatingCount.toLocaleString()})</span>
            )}
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <span className="bg-white/95 backdrop-blur-md text-[#1D1C15] px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs">
              {place.governorate}
            </span>
            {priceSymbol && (
              <span className="bg-[#006375] text-white px-2.5 py-1 rounded-full text-[11px] font-bold">
                {priceSymbol}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-2.5">
          <h2 className="text-lg font-sans font-bold text-[#1D1C15] leading-snug line-clamp-2">{place.name}</h2>

          {place.address && (
            <p className="text-xs text-[#626053] flex items-start gap-1.5 leading-relaxed">
              <MapPin className="w-3.5 h-3.5 text-[#006375] shrink-0 mt-0.5" />
              <span className="line-clamp-2">{place.address}</span>
            </p>
          )}

          {place.summary && (
            <p className="text-xs text-[#3e484c] leading-relaxed line-clamp-3 pt-1">{place.summary}</p>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-[#EFE8DA]/80 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelect(place)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#006375] hover:bg-[#0b2d3a] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            View Details
          </button>

          <PlaceSaveOrTripButton
            place={place}
            isAttractions={isAttractions}
            isSaved={isSaved}
            isAddingTrip={isAddingTrip}
            isAddedToTrip={isAddedToTrip}
            onToggleSave={onToggleSave}
            onAddToTrip={onAddToTrip}
            className="px-3 py-2.5 font-semibold"
          />
        </div>

        <div className="flex items-center gap-2">
          {place.googleMapsUri && (
            <a
              href={place.googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#E7E2D7] bg-[#FAF5EA] hover:bg-[#F4E8CF] text-[#1D1C15] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              Maps
            </a>
          )}

          <Link
            to={`/ai-curator?prompt=${encodeURIComponent(buildPlaceAiPrompt(place, section))}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1D1C15] hover:bg-[#343128] text-[#FFDEA6] text-xs font-semibold transition-colors whitespace-nowrap"
            title="Ask Echo AI Curator about this place"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            Ask AI
          </Link>
        </div>
      </div>
    </article>
  );
}
