import { useCallback, useMemo, useState } from 'react';
import { EGYPT_CENTER, isWithinEgypt } from '../../components/admin/experience/experienceFormUtils';
import {
  getGovernorateFeature,
  getLocalityFeature,
  isPointInGovernorate,
  isPointInLocality,
} from '../../data/egyptGovernorateGeometry';

/**
 * Manages coordinate validation, boundary checks, and manual input state for AdminMapPickerInner.
 */
export function useAdminMapPicker({ value, onChange, governorate = '', city = '' }) {
  const [latInput, setLatInput] = useState(() => (value?.lat != null ? Number(value.lat).toFixed(6) : ''));
  const [lngInput, setLngInput] = useState(() => (value?.lng != null ? Number(value.lng).toFixed(6) : ''));
  const [prevVal, setPrevVal] = useState(value);
  const [validationError, setValidationError] = useState('');
  const [tileError, setTileError] = useState(false);
  const [flyTarget, setFlyTarget] = useState(null);
  const [regionViewVersion, setRegionViewVersion] = useState(0);

  const governorateFeature = useMemo(() => getGovernorateFeature(governorate), [governorate]);
  const localityFeature = useMemo(() => getLocalityFeature(governorate, city), [governorate, city]);
  const selectedBoundary = localityFeature || governorateFeature;
  const boundaryLabel = localityFeature ? city : governorate;

  if (value !== prevVal) {
    setPrevVal(value);
    setLatInput(value?.lat != null ? Number(value.lat).toFixed(6) : '');
    setLngInput(value?.lng != null ? Number(value.lng).toFixed(6) : '');
    setValidationError('');
  }

  const hasValidPosition = Boolean(
    value &&
      typeof value.lat === 'number' &&
      typeof value.lng === 'number' &&
      isWithinEgypt(value.lat, value.lng) &&
      (localityFeature
        ? isPointInLocality(governorate, city, value.lat, value.lng)
        : governorateFeature
        ? isPointInGovernorate(governorate, value.lat, value.lng)
        : true)
  );
  const existingPositionOutsideBoundary = Boolean(value && !hasValidPosition && selectedBoundary);
  const initialCenter = useMemo(() => (hasValidPosition ? [value.lat, value.lng] : EGYPT_CENTER), [hasValidPosition, value]);

  const validateCoords = useCallback(
    (lat, lng) => {
      if (!isWithinEgypt(lat, lng)) {
        return `Coordinates (${lat}, ${lng}) fall outside Egypt bounds [22.0° to 31.7° N, 24.7° to 36.9° E].`;
      }
      if (localityFeature && !isPointInLocality(governorate, city, lat, lng)) {
        return `Choose a point inside ${boundaryLabel}.`;
      }
      if (!localityFeature && governorate && !isPointInGovernorate(governorate, lat, lng)) {
        return `Choose a point inside ${governorate}.`;
      }
      return '';
    },
    [boundaryLabel, city, governorate, localityFeature]
  );

  const handlePickCoordinates = useCallback(
    (rawLat, rawLng) => {
      const lat = Number(Number(rawLat).toFixed(6));
      const lng = Number(Number(rawLng).toFixed(6));
      const err = validateCoords(lat, lng);
      if (err) {
        setValidationError(err);
        return false;
      }
      setValidationError('');
      setLatInput(lat.toFixed(6));
      setLngInput(lng.toFixed(6));
      if (typeof onChange === 'function') onChange({ lat, lng });
      return true;
    },
    [validateCoords, onChange]
  );

  const handleInputBlur = () => {
    if (!latInput.trim() && !lngInput.trim()) {
      setValidationError('');
      if (value !== null && typeof onChange === 'function') onChange(null);
      return;
    }
    const lat = Number.parseFloat(latInput);
    const lng = Number.parseFloat(lngInput);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return setValidationError('Both latitude and longitude must be valid numbers.');
    }
    const err = validateCoords(lat, lng);
    if (err) return setValidationError(err);

    setValidationError('');
    const cleanLat = Number(lat.toFixed(6));
    const cleanLng = Number(lng.toFixed(6));
    setLatInput(cleanLat.toFixed(6));
    setLngInput(cleanLng.toFixed(6));
    setFlyTarget([cleanLat, cleanLng]);
    if (typeof onChange === 'function') onChange({ lat: cleanLat, lng: cleanLng });
  };

  const handleClear = () => {
    setLatInput('');
    setLngInput('');
    setValidationError('');
    if (typeof onChange === 'function') onChange(null);
  };

  const handleResetEgyptView = () => {
    if (selectedBoundary) setRegionViewVersion((v) => v + 1);
    else setFlyTarget(EGYPT_CENTER);
  };

  return {
    latInput, setLatInput, lngInput, setLngInput,
    validationError, tileError, setTileError, flyTarget,
    regionViewVersion, localityFeature, selectedBoundary, boundaryLabel,
    hasValidPosition, existingPositionOutsideBoundary, initialCenter,
    handlePickCoordinates, handleInputBlur, handleClear, handleResetEgyptView,
  };
}
