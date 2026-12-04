import { useState } from 'react';
import clsx from 'clsx';
import { Check, MapPin, Search, Sparkles, Star } from 'lucide-react';
import { hotelsApi } from '../../../services/api';

// Lets admins search Google Maps (Places API) and auto-fill experience details & coordinates.
export default function GoogleMapsImportPanel({ onImport }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [importedId, setImportedId] = useState('');

  const handleSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError('');
    try {
      const res = await hotelsApi.getHotels({
        type: 'attractions',
        governorate: 'All',
        search: q,
      });
      const list = res?.data?.hotels || [];
      setResults(list.slice(0, 6));
      if (list.length === 0) {
        setError('No matching places found on Google Maps.');
      }
    } catch (err) {
      setError(err.message || 'Failed to search Google Maps.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (place) => {
    onImport(place);
    setImportedId(place.placeId);
  };
  return (
    <div className={clsx('mx-5', 'mt-5', 'rounded-2xl', 'border', 'border-[#D6A84F]/40', 'bg-[#FAF5EA]', 'p-4', 'sm:mx-8', 'dark:border-white/10', 'dark:bg-white/5')}>
      <div className={clsx('flex', 'flex-wrap', 'items-center', 'justify-between', 'gap-2')}>
        <div className={clsx('flex', 'items-center', 'gap-2')}>
          <Sparkles className={clsx('size-4', 'text-[#8A661C]')} />
          <span className={clsx('text-xs', 'font-bold', 'uppercase', 'tracking-wider', 'text-[#8A661C]')}>
            Quick Import from Google Maps
          </span>
        </div>
        <span className={clsx('text-[11px]', 'text-muted')}>
          Auto-fills name, description, address, governorate &amp; coordinates
        </span>
      </div>

      <div className={clsx('mt-3', 'flex', 'flex-col', 'gap-2', 'sm:flex-row')}>
        <div className={clsx('relative', 'flex-1')}>
          <Search className={clsx('pointer-events-none', 'absolute', 'left-3', 'top-1/2', 'size-4', '-translate-y-1/2', 'text-muted')} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search a place in Egypt (e.g. Karnak Temple, Wadi El Rayan, Khan El Khalili)..."
            className={clsx('w-full', 'rounded-xl', 'border', 'border-[#E7E2D7]', 'bg-white', 'py-2.5', 'pl-9', 'pr-3', 'text-sm', 'text-[#1D1C15]', 'focus:border-[#006375]', 'focus:outline-none', 'dark:border-white/15', 'dark:bg-[#0b2d3a]', 'dark:text-white')}
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={loading || !query.trim()}
          className={clsx('inline-flex', 'items-center', 'justify-center', 'gap-2', 'rounded-xl', 'bg-[#006375]', 'px-4', 'py-2.5', 'text-xs', 'font-bold', 'text-white', 'transition', 'hover:bg-[#0b2d3a]', 'disabled:opacity-50', 'cursor-pointer')}
        >
          <Search className="size-3.5" />
          {loading ? 'Searching…' : 'Search Google Maps'}
        </button>
      </div>

      {error && <p className={clsx('mt-2.5', 'text-xs', 'font-medium', 'text-rose-700')}>{error}</p>}

      {results.length > 0 && (
        <div className={clsx('mt-3', 'grid', 'gap-2.5', 'sm:grid-cols-2', 'lg:grid-cols-3')}>
          {results.map((place) => {
            const isImported = importedId === place.placeId;
            return (
              <div
                key={place.placeId}
                className={clsx('flex', 'flex-col', 'justify-between', 'gap-2', 'rounded-xl', 'border', 'border-[#E7E2D7]', 'bg-white', 'p-3', 'text-xs', 'dark:border-white/10', 'dark:bg-[#0f3a48]')}
              >
                <div className="space-y-1">
                  <div className={clsx('flex', 'items-start', 'justify-between', 'gap-2')}>
                    <p className={clsx('font-bold', 'text-[#1D1C15]', 'dark:text-white', 'line-clamp-1')}>
                      {place.name}
                    </p>
                    {place.rating > 0 && (
                      <span className={clsx('inline-flex', 'shrink-0', 'items-center', 'gap-1', 'font-semibold', 'text-[#8A661C]')}>
                        <Star className={clsx('size-3', 'fill-[#D6A84F]', 'text-[#D6A84F]')} />
                        {place.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  {place.address && (
                    <p className={clsx('flex', 'items-start', 'gap-1', 'text-[11px]', 'text-muted', 'line-clamp-2')}>
                      <MapPin className={clsx('mt-0.5', 'size-3', 'shrink-0', 'text-[#006375]')} />
                      <span>{place.address}</span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleSelect(place)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                    isImported
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-[#FAF5EA] text-[#006375] hover:bg-[#006375] hover:text-white'
                  }`}
                >
                  {isImported ? (
                    <>
                      <Check className="size-3.5" />
                      Imported into Form
                    </>
                  ) : (
                    'Import Place'
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
