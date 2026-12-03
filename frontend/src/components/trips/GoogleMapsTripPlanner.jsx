import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Building2,
  Check,
  MapPin,
  Navigation,
  PlusCircle,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { hotelsApi, tripsApi } from '../../services/api';
import { savedManager } from '../../services/savedManager';
import { tripsStorage } from '../../services/tripsStorage';

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function createPinIcon(bgColor, borderColor, label) {
  return L.divIcon({
    className: 'echo-planner-marker',
    html: `<div style="background:${bgColor};color:#fff;border:2px solid ${borderColor};border-radius:9999px;padding:3px 9px;font-size:11px;font-weight:700;box-shadow:0 4px 10px rgba(0,0,0,0.25);white-space:nowrap;">${label}</div>`,
    iconSize: [72, 26],
    iconAnchor: [36, 13],
  });
}

function FitPlannerBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    const valid = points.filter(
      (p) => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng))
    );
    if (valid.length === 0) return;
    if (valid.length === 1) {
      map.setView([Number(valid[0].lat), Number(valid[0].lng)], 13);
      return;
    }
    const bounds = L.latLngBounds(valid.map((p) => [Number(p.lat), Number(p.lng)]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [points, map]);
  return null;
}

// User-facing Google Maps search & nearby discovery panel on /trips.
export default function GoogleMapsTripPlanner({ onTripCreated }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('attractions');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  // Selected place & nearby hotels/restaurants state
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [nearbyPref, setNearbyPref] = useState('both'); // 'both' | 'restaurants' | 'hotels'
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyRestaurants, setNearbyRestaurants] = useState([]);
  const [nearbyHotels, setNearbyHotels] = useState([]);
  const [includedNearbyIds, setIncludedNearbyIds] = useState({});
  const [savedPlaceIds, setSavedPlaceIds] = useState(() =>
    Object.fromEntries(savedManager.getSavedPlaces().map((p) => [p.placeId || p.id, true]))
  );

  const [creating, setCreating] = useState(false);
  const [createdSuccess, setCreatedSuccess] = useState(false);

  useEffect(() => {
    const syncSaved = () => {
      setSavedPlaceIds(Object.fromEntries(savedManager.getSavedPlaces().map((p) => [p.placeId || p.id, true])));
    };
    window.addEventListener('echo:saved-changed', syncSaved);
    return () => window.removeEventListener('echo:saved-changed', syncSaved);
  }, []);

  const handleSearch = async (e) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError('');
    setSelectedPlace(null);
    setCreatedSuccess(false);
    try {
      const res = await hotelsApi.getHotels({
        type,
        governorate: 'All',
        search: q,
      });
      const list = res?.data?.hotels || [];
      setResults(list.slice(0, 6));
      if (list.length === 0) setError('No matching places found on Google Maps.');
    } catch (err) {
      setError(err.message || 'Could not search Google Maps.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const sortByProximity = (items, origin) => {
    const oLat = Number(origin?.location?.lat);
    const oLng = Number(origin?.location?.lng);
    if (!Number.isFinite(oLat) || !Number.isFinite(oLng)) {
      return items.filter((i) => i.placeId !== origin.placeId).slice(0, 6);
    }
    return items
      .filter((i) => i.placeId !== origin.placeId)
      .map((item) => {
        const iLat = Number(item.location?.lat);
        const iLng = Number(item.location?.lng);
        const distKm =
          Number.isFinite(iLat) && Number.isFinite(iLng)
            ? haversineKm(oLat, oLng, iLat, iLng)
            : null;
        return { ...item, distanceKm: distKm };
      })
      .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999))
      .slice(0, 6);
  };

  const handleSelectPlace = async (place) => {
    setSelectedPlace(place);
    setIncludedNearbyIds({});
    setCreatedSuccess(false);
    setNearbyLoading(true);
    setError('');

    const gov = place.governorate && place.governorate !== 'Egypt' ? place.governorate : 'All';
    const areaHint = gov === 'All' ? place.name.split(',')[0] : '';

    try {
      const [restRes, hotelRes] = await Promise.all([
        hotelsApi.getHotels({ type: 'restaurants', governorate: gov, search: areaHint }),
        hotelsApi.getHotels({ type: 'hotels', governorate: gov, search: areaHint }),
      ]);
      setNearbyRestaurants(sortByProximity(restRes?.data?.hotels || [], place));
      setNearbyHotels(sortByProximity(hotelRes?.data?.hotels || [], place));
    } catch {
      setNearbyRestaurants([]);
      setNearbyHotels([]);
    } finally {
      setNearbyLoading(false);
    }
  };

  const visibleNearby = useMemo(() => {
    const rests =
      nearbyPref === 'both' || nearbyPref === 'restaurants'
        ? nearbyRestaurants.map((r) => ({ ...r, _kind: 'restaurants' }))
        : [];
    const hots =
      nearbyPref === 'both' || nearbyPref === 'hotels'
        ? nearbyHotels.map((h) => ({ ...h, _kind: 'hotels' }))
        : [];
    return [...rests, ...hots];
  }, [nearbyPref, nearbyRestaurants, nearbyHotels]);

  const mapPoints = useMemo(() => {
    const pts = [];
    if (
      selectedPlace &&
      Number.isFinite(Number(selectedPlace.location?.lat)) &&
      Number.isFinite(Number(selectedPlace.location?.lng))
    ) {
      pts.push({
        lat: Number(selectedPlace.location.lat),
        lng: Number(selectedPlace.location.lng),
      });
    }
    visibleNearby.forEach((item) => {
      if (Number.isFinite(Number(item.location?.lat)) && Number.isFinite(Number(item.location?.lng))) {
        pts.push({ lat: Number(item.location.lat), lng: Number(item.location.lng) });
      }
    });
    return pts;
  }, [selectedPlace, visibleNearby]);

  const toggleIncludeNearby = (placeId) => {
    setIncludedNearbyIds((prev) => ({ ...prev, [placeId]: !prev[placeId] }));
  };

  const handleToggleSave = (item) => {
    const res = savedManager.toggleSavePlace(item, item._kind || 'hotels');
    setSavedPlaceIds((prev) => ({ ...prev, [item.placeId]: res.saved }));
  };

  const handleCreateTrip = async () => {
    if (!selectedPlace) return;
    setCreating(true);
    setError('');
    try {
      const today = new Date();
      const tomorrow = new Date(today.getTime() + 86400000);
      const chosenNearby = visibleNearby.filter((item) => includedNearbyIds[item.placeId]);
      const notes = [
        selectedPlace.address ? `Address: ${selectedPlace.address}` : '',
        selectedPlace.summary ? `Highlights: ${selectedPlace.summary}` : '',
        selectedPlace.googleMapsUri ? `Google Maps: ${selectedPlace.googleMapsUri}` : '',
        chosenNearby.length
          ? `Selected Nearby Stays & Dining:\n${chosenNearby
              .map((n) => `- ${n.name} (${n._kind === 'restaurants' ? 'Restaurant' : 'Hotel'})`)
              .join('\n')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await tripsApi.createTrip({
        title: selectedPlace.name,
        destination:
          selectedPlace.governorate && selectedPlace.governorate !== 'Egypt'
            ? `${selectedPlace.governorate}, Egypt`
            : 'Egypt',
        startDate: today.toISOString(),
        endDate: tomorrow.toISOString(),
        budget: 0,
        travelType:
          type === 'hotels'
            ? 'Stay & Retreat'
            : type === 'restaurants'
              ? 'Culinary'
              : 'Cultural Discovery',
        coverImage: selectedPlace.imageUrl || '/echo-logo.svg',
        notes,
      });

      const createdTripId = response?.data?.trip?._id || response?.data?.trip?.id;
      if (createdTripId) {
        tripsStorage.addPlaceToTrip(
          createdTripId,
          {
            name: selectedPlace.name,
            location: selectedPlace.address || selectedPlace.governorate || 'Egypt',
            category: type === 'hotels' ? 'Hotel / Stay' : type === 'restaurants' ? 'Restaurant / Cafe' : 'Landmark',
            visited: false,
            notes: selectedPlace.summary || '',
          },
          response?.data?.trip
        );
        chosenNearby.forEach((n) => {
          tripsStorage.addPlaceToTrip(
            createdTripId,
            {
              name: n.name,
              location: n.address || n.governorate || 'Egypt',
              category: n._kind === 'restaurants' ? 'Restaurant / Cafe' : 'Hotel / Stay',
              visited: false,
              notes: n.summary || '',
            },
            response?.data?.trip
          );
        });
      }

      setCreatedSuccess(true);
      if (onTripCreated) await onTripCreated();
    } catch (err) {
      setError(err.message || 'Could not create trip from this place.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <section className="mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E2D7] bg-white px-5 py-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#FAF5EA] text-[#8A661C] border border-[#E7E2D7]">
            <Sparkles size={18} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#1D1C15]">
              Add Any Place from Google Maps &amp; Discover Nearby
            </h2>
            <p className="text-xs text-[#626053]">
              Pick a place on the map to automatically see nearby restaurants &amp; hotels based on your preference.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-4 py-2 rounded-full bg-[#1D1C15] hover:bg-[#343128] text-[#FFDEA6] text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5"
        >
          <PlusCircle size={14} />
          {open ? 'Hide Map Planner' : 'Search Google Maps'}
        </button>
      </div>

      {open && (
        <div className="mt-3 rounded-2xl border border-[#E7E2D7] bg-white p-5 shadow-2xs space-y-5">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[#FAF5EA] border border-[#E7E2D7] text-xs font-semibold text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer"
            >
              <option value="attractions">Places &amp; Landmarks</option>
              <option value="hotels">Hotels &amp; Stays</option>
              <option value="restaurants">Restaurants &amp; Cafes</option>
            </select>

            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#626053]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any place in Egypt (e.g. Karnak Temple, Siwa, Old Cataract)..."
                className="w-full rounded-xl border border-[#E7E2D7] bg-[#FFF9EE]/40 py-2.5 pl-9 pr-3 text-sm text-[#1D1C15] focus:border-[#006375] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#006375] hover:bg-[#0b2d3a] text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Searching…' : 'Find Places'}
            </button>
          </form>

          {error && <p className="text-xs font-semibold text-rose-700">{error}</p>}

          {results.length > 0 && !selectedPlace && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {results.map((place) => (
                <div
                  key={place.placeId}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#E7E2D7] bg-[#FAF5EA]/50 p-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#1D1C15] line-clamp-1">{place.name}</h3>
                      {place.rating > 0 && (
                        <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-[#8A661C]">
                          <Star className="size-3.5 fill-[#D6A84F] text-[#D6A84F]" />
                          {place.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    {place.address && (
                      <p className="text-[11px] text-[#626053] flex items-start gap-1 line-clamp-2">
                        <MapPin className="size-3 shrink-0 text-[#006375] mt-0.5" />
                        <span>{place.address}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPlace(place)}
                    className="w-full py-2 px-3 rounded-lg bg-[#006375] hover:bg-[#0b2d3a] text-white text-xs font-bold transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Navigation size={13} />
                    Select &amp; Show Nearby Stays/Dining
                  </button>
                </div>
              ))}
            </div>
          )}

          {selectedPlace && (
            <div className="space-y-4 rounded-2xl border border-[#D6A84F]/50 bg-[#FFF9EE]/60 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7E2D7] pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#006375]">
                    Selected Destination on Map
                  </span>
                  <h3 className="text-lg font-serif font-bold text-[#1D1C15]">{selectedPlace.name}</h3>
                  {selectedPlace.address && (
                    <p className="text-xs text-[#626053] mt-0.5">{selectedPlace.address}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPlace(null)}
                    className="px-3 py-1.5 rounded-lg border border-[#E7E2D7] bg-white text-xs font-semibold text-[#626053] hover:text-[#1D1C15] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X size={13} />
                    Change Place
                  </button>
                  <button
                    type="button"
                    disabled={creating || createdSuccess}
                    onClick={handleCreateTrip}
                    className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                      createdSuccess
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#006375] hover:bg-[#0b2d3a] text-white disabled:opacity-60'
                    }`}
                  >
                    {createdSuccess ? (
                      <>
                        <Check size={14} />
                        Trip Created!
                      </>
                    ) : creating ? (
                      'Creating Trip…'
                    ) : (
                      <>
                        <PlusCircle size={14} />
                        Create Trip ({Object.values(includedNearbyIds).filter(Boolean).length + 1} places)
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Tourist Preference Filter */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#1D1C15]">Show nearby based on your choice:</span>
                  {[
                    { id: 'both', label: 'Restaurants & Hotels' },
                    { id: 'restaurants', label: 'Restaurants Only' },
                    { id: 'hotels', label: 'Hotels Only' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setNearbyPref(opt.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        nearbyPref === opt.id
                          ? 'bg-[#1D1C15] text-[#FFDEA6] border-[#1D1C15]'
                          : 'bg-white text-[#3e484c] border-[#E7E2D7] hover:border-[#006375]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {nearbyLoading && (
                  <span className="text-xs font-semibold text-[#006375] inline-flex items-center gap-1.5">
                    <RefreshCw size={13} className="animate-spin" />
                    Finding nearby places…
                  </span>
                )}
              </div>

              {/* Map + Nearby List */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="h-[320px] rounded-2xl overflow-hidden border border-[#E7E2D7] bg-white">
                  {mapPoints.length > 0 ? (
                    <MapContainer
                      center={[mapPoints[0].lat, mapPoints[0].lng]}
                      zoom={13}
                      scrollWheelZoom={true}
                      className="w-full h-full z-0"
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; OpenStreetMap'
                      />
                      <FitPlannerBounds points={mapPoints} />
                      {Number.isFinite(Number(selectedPlace.location?.lat)) && (
                        <Marker
                          position={[Number(selectedPlace.location.lat), Number(selectedPlace.location.lng)]}
                          icon={createPinIcon('#1D1C15', '#D6A84F', 'Selected')}
                        >
                          <Popup>
                            <div className="text-xs font-bold">{selectedPlace.name}</div>
                            <div className="text-[11px] text-[#626053]">{selectedPlace.address}</div>
                          </Popup>
                        </Marker>
                      )}
                      {visibleNearby.map((item) =>
                        Number.isFinite(Number(item.location?.lat)) ? (
                          <Marker
                            key={`${item._kind}-${item.placeId}`}
                            position={[Number(item.location.lat), Number(item.location.lng)]}
                            icon={createPinIcon(
                              item._kind === 'restaurants' ? '#936C17' : '#006375',
                              '#FFFFFF',
                              item._kind === 'restaurants' ? 'Dining' : 'Hotel'
                            )}
                          >
                            <Popup>
                              <div className="text-xs font-bold">{item.name}</div>
                              <div className="text-[11px] text-[#626053]">{item.address}</div>
                              {item.distanceKm != null && (
                                <div className="text-[11px] font-semibold text-[#006375] mt-1">
                                  {item.distanceKm.toFixed(1)} km away
                                </div>
                              )}
                            </Popup>
                          </Marker>
                        ) : null
                      )}
                    </MapContainer>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#888577]">
                      Map coordinates unavailable for this selection.
                    </div>
                  )}
                </div>

                <div className="max-h-[320px] overflow-y-auto space-y-2.5 pr-1">
                  {!nearbyLoading && visibleNearby.length === 0 && (
                    <div className="rounded-xl border border-[#E7E2D7] bg-white p-6 text-center text-xs text-[#626053]">
                      No nearby restaurants or hotels found for this area.
                    </div>
                  )}
                  {visibleNearby.map((item) => {
                    const included = Boolean(includedNearbyIds[item.placeId]);
                    const isSaved = Boolean(savedPlaceIds[item.placeId]);
                    const isRest = item._kind === 'restaurants';
                    return (
                      <div
                        key={`${item._kind}-${item.placeId}`}
                        className={`rounded-xl border p-3 bg-white flex flex-col gap-2 transition ${
                          included ? 'border-[#006375] ring-1 ring-[#006375]/30' : 'border-[#E7E2D7]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isRest ? 'bg-[#FFF4DC] text-[#765400]' : 'bg-[#E6F3F5] text-[#006375]'
                                }`}
                              >
                                {isRest ? <UtensilsCrossed size={10} /> : <Building2 size={10} />}
                                {isRest ? 'Restaurant' : 'Hotel'}
                              </span>
                              {item.distanceKm != null && (
                                <span className="text-[10px] text-[#626053] font-semibold">
                                  {item.distanceKm.toFixed(1)} km away
                                </span>
                              )}
                            </div>
                            <h4 className="text-xs font-bold text-[#1D1C15] truncate">{item.name}</h4>
                            {item.address && <p className="text-[11px] text-[#626053] truncate">{item.address}</p>}
                          </div>
                          {item.rating > 0 && (
                            <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-[#8A661C]">
                              <Star className="size-3 fill-[#D6A84F] text-[#D6A84F]" />
                              {item.rating.toFixed(1)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleIncludeNearby(item.placeId)}
                            className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition ${
                              included
                                ? 'bg-[#006375] text-white'
                                : 'bg-[#FAF5EA] hover:bg-[#F4E8CF] text-[#1D1C15] border border-[#E7E2D7]'
                            }`}
                          >
                            {included ? <Check size={12} /> : <PlusCircle size={12} />}
                            {included ? 'Included in Trip' : 'Include in Trip'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleSave(item)}
                            className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition ${
                              isSaved
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-white hover:bg-[#FAF5EA] text-[#1D1C15] border border-[#E7E2D7]'
                            }`}
                          >
                            <Bookmark size={12} className={isSaved ? 'fill-emerald-700' : ''} />
                            {isSaved ? 'Saved' : 'Save'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
