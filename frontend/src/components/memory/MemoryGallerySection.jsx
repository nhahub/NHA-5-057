import { Camera } from 'lucide-react';
import { DEFAULT_FALLBACK_IMAGE } from '../../utils/security';

/**
 * Displays the main visual plate and interactive thumbnail strip when multiple images exist.
 */
export default function MemoryGallerySection({ images, safeIdx, activeImage, title, location, onSelectImage }) {
  return (
    <section className="mb-12 space-y-4">
      <div className="relative w-full h-80 sm:h-[460px] lg:h-[520px] rounded-3xl overflow-hidden bg-[#F3EDE2] border border-[#EFE8DA] shadow-xs group">
        <img
          src={activeImage}
          alt={title}
          onError={(e) => {
            e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
          }}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-end justify-between text-white">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
            <Camera size={15} className="text-[#FFDEA6]" />
            <span>
              Visual Plate {safeIdx + 1} of {images.length}
            </span>
            <span className="text-white/60">•</span>
            <span className="text-white/80">{location}</span>
          </div>

          {images.length > 1 && (
            <div className="text-[11px] font-semibold text-white/90 bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded-md">
              Click thumbnails below to switch plate
            </div>
          )}
        </div>
      </div>

      {images.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectImage(idx)}
              className={`relative w-24 sm:w-28 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                safeIdx === idx ? 'border-[#006375] shadow-md scale-102' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img}
                alt={`Plate ${idx + 1}`}
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                }}
                className="w-full h-full object-cover"
              />
              {safeIdx === idx && <div className="absolute inset-0 bg-[#006375]/15" />}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
