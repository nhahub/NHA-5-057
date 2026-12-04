import { Link } from 'react-router-dom';
import { ExternalLink, Globe, MapPin, Sparkles, Star, X } from 'lucide-react';
import PlaceImage from './PlaceImage';
import PlaceSaveOrTripButton from './PlaceSaveOrTripButton';
import { buildPlaceAiPrompt, formatPriceLevel, isIllustrativeImage } from '../../utils/placeUtils';

export default function PlaceDetailsModal({
  place,
  section,
  isRestaurants,
  isAttractions,
  isSaved,
  isAddingTrip,
  isAddedToTrip,
  onClose,
  onToggleSave,
  onAddToTrip,
}) {
  if (!place) return null;

  const priceSymbol = formatPriceLevel(place.priceLevel);
  const isIllustrative = isIllustrativeImage(place);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#1D1C15]/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col">
        <div className="relative h-56 sm:h-64 bg-[#F4E8CF] shrink-0">
          <PlaceImage
            place={place}
            section={section}
            realClassName="w-full h-full object-cover"
            fallbackClassName="w-full h-full object-contain p-10 bg-[#FFF9EE]"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 text-[#1D1C15] hover:bg-[#F5EFE6] flex items-center justify-center shadow-md cursor-pointer"
            aria-label="Close details"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
            <span className="bg-[#1D1C15]/85 backdrop-blur-md text-[#FFDEA6] px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 fill-[#D6A84F] text-[#D6A84F]" />
              {place.rating ? place.rating.toFixed(1) : 'New'}
              {place.userRatingCount > 0 && (
                <span className="text-white/75 font-normal">
                  ({place.userRatingCount.toLocaleString()} reviews)
                </span>
              )}
            </span>
            <span className="bg-white/95 text-[#1D1C15] px-3 py-1 rounded-full text-xs font-bold">
              {place.governorate || 'Egypt'}
            </span>
            {priceSymbol && (
              <span className="bg-[#006375] text-white px-3 py-1 rounded-full text-xs font-bold">
                {priceSymbol}
              </span>
            )}
            {isIllustrative && (
              <span className="bg-[#1D1C15]/80 backdrop-blur-xs text-white/90 px-2.5 py-1 rounded-full text-[11px] font-medium">
                Illustrative image
              </span>
            )}
          </div>
          {place.photographer && (
            <div className="absolute bottom-4 right-4 bg-[#1D1C15]/75 backdrop-blur-xs text-white/90 px-2.5 py-1 rounded-full text-[10px]">
              {place.attributionUrl ? (
                <a
                  href={place.attributionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  Photo by {place.photographer}
                </a>
              ) : (
                <span>Photo by {place.photographer}</span>
              )}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-7 overflow-y-auto space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#006375]">
              {isRestaurants ? 'Restaurant & Cafe' : isAttractions ? 'Place & Landmark' : 'Hotel & Sanctuary Stay'}
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#1D1C15] mt-0.5">{place.name}</h2>
          </div>

          {place.address && (
            <div className="flex items-start gap-2 text-xs sm:text-sm text-[#626053] bg-[#FAF5EA] border border-[#E7E2D7] rounded-xl p-3">
              <MapPin className="w-4 h-4 text-[#006375] shrink-0 mt-0.5" />
              <span>{place.address}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#888577]">Overview &amp; Highlights</h3>
            <p className="text-sm text-[#3e484c] leading-relaxed">
              {place.summary ||
                `${place.name} is a top-rated ${isRestaurants ? 'dining destination' : isAttractions ? 'landmark' : 'stay'} in ${place.governorate || 'Egypt'}, curated via Google Places traveler reviews.`}
            </p>
          </div>

          {Number.isFinite(Number(place.location?.lat)) && Number.isFinite(Number(place.location?.lng)) && (
            <p className="text-[11px] text-[#888577]">
              Coordinates: {Number(place.location.lat).toFixed(4)}, {Number(place.location.lng).toFixed(4)}
            </p>
          )}

          <div className="pt-3 border-t border-[#E7E2D7] flex flex-wrap items-center gap-2.5">
            {place.websiteUri && (
              <a
                href={place.websiteUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#006375] hover:bg-[#0b2d3a] text-white text-xs font-semibold transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                Visit Website
              </a>
            )}

            {place.googleMapsUri && (
              <a
                href={place.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E7E2D7] bg-[#FAF5EA] hover:bg-[#F4E8CF] text-[#1D1C15] text-xs font-semibold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in Google Maps
              </a>
            )}

            <Link
              to={`/ai-curator?prompt=${encodeURIComponent(buildPlaceAiPrompt(place, section))}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1D1C15] hover:bg-[#343128] text-[#FFDEA6] text-xs font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask AI Curator
            </Link>

            <PlaceSaveOrTripButton
              place={place}
              isAttractions={isAttractions}
              isSaved={isSaved}
              isAddingTrip={isAddingTrip}
              isAddedToTrip={isAddedToTrip}
              onToggleSave={onToggleSave}
              onAddToTrip={onAddToTrip}
              className="ml-auto px-4 py-2.5 font-bold"
              addedLabel="Added to Trips"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
