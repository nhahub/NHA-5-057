import { getPlaceFallbackImage, getPlaceImage } from '../../utils/placeUtils';

export default function PlaceImage({ place, realClassName }) {
  const fallbackSrc = getPlaceFallbackImage(place);

  return (
    <img
      src={getPlaceImage(place)}
      alt={place.name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={(e) => {
        if (e.currentTarget.dataset.fallbackApplied) return;
        e.currentTarget.dataset.fallbackApplied = 'true';
        e.currentTarget.src = fallbackSrc;
      }}
      className={realClassName}
    />
  );
}
