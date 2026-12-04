import { useState } from 'react';
import { getPlaceFallbackImage, getPlaceImage, hasRealImage } from '../../utils/placeUtils';

export default function PlaceImage({
  place,
  section,
  realClassName,
  fallbackClassName = 'w-full h-full object-cover',
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const [loadedUrl, setLoadedUrl] = useState(null);

  const src = getPlaceImage(place, section);
  const fallbackSrc = getPlaceFallbackImage(place, section);
  const useFallback = !hasRealImage(place) || failedUrl === src;
  const activeSrc = useFallback ? fallbackSrc : src;
  const isLoaded = loadedUrl === activeSrc;

  return (
    <div className="relative w-full h-full">
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#EFE8DA] via-[#F7F1E5] to-[#EFE8DA] animate-pulse"
        />
      )}
      <img
        src={activeSrc}
        alt={place?.name || 'ECHO Egypt destination'}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoadedUrl(activeSrc)}
        onError={() => {
          if (!useFallback) {
            setFailedUrl(src);
          } else {
            setLoadedUrl(activeSrc);
          }
        }}
        className={`${useFallback ? fallbackClassName : realClassName} transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
