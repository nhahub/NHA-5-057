import { getPlaceImage, hasRealImage } from './placeUtils';

export default function PlaceImage({ place, realClassName, fallbackClassName }) {
  const isReal = hasRealImage(place);

  return (
    <img
      src={getPlaceImage(place)}
      alt={place.name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={(e) => {
        e.currentTarget.src = '/echo-logo.svg';
        e.currentTarget.className = fallbackClassName;
      }}
      className={isReal ? realClassName : fallbackClassName}
    />
  );
}
