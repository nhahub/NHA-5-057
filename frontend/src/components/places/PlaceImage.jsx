import { useState } from 'react';
import { getPlaceFallbackImage, getPlaceImage, hasRealImage } from '../../utils/placeUtils';

export default function PlaceImage({ place, realClassName }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const src = getPlaceImage(place);
  const useLogoFallback = !hasRealImage(place) || failedUrl === src;

  if (useLogoFallback) {
    return (
      <div className="w-full h-full bg-[#1D1C15] flex items-center justify-center p-6">
        <img
          src={getPlaceFallbackImage(place)}
          alt={place.name}
          loading="lazy"
          className="max-h-14 w-auto object-contain opacity-90"
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={place.name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedUrl(src)}
      className={realClassName}
    />
  );
}
