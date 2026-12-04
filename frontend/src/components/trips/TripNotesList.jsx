import { ExternalLink } from 'lucide-react';

/**
 * Renders multi-line trip notes cleanly, preserving line breaks and converting
 * URLs (such as Google Maps and Website links) into wrapped clickable links.
 */
export default function TripNotesList({ notes, className = '' }) {
  const normalizedNotes =
    typeof notes === 'string'
      ? notes.replace(/\s+(?=(?:Address|Highlights|Google Maps|Website):)/gi, '\n')
      : '';
  const lines = normalizedNotes
    ? normalizedNotes
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  if (lines.length === 0) return null;

  return (
    <div className={`space-y-1.5 min-w-0 ${className}`.trim()}>
      {lines.map((line, idx) => {
        const labeledMatch = line.match(/^(Address|Highlights|Google Maps|Website):\s*(.+)$/i);
        if (labeledMatch) {
          const [, label, value] = labeledMatch;
          const trimmed = value.trim();
          const isUrl = /^https?:\/\/\S+$/i.test(trimmed);
          const isMaps = label.toLowerCase() === 'google maps';

          return (
            <div key={idx} className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-xs sm:text-sm text-[#3E484C] leading-relaxed min-w-0">
              <span className="font-semibold text-[#1D1C15] shrink-0">{label}:</span>
              {isUrl ? (
                <a
                  href={trimmed}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#006375] font-medium hover:underline break-all min-w-0"
                >
                  <span>{isMaps ? 'Open in Google Maps' : trimmed}</span>
                  <ExternalLink size={12} className="inline ml-1 align-text-bottom shrink-0" />
                </a>
              ) : (
                <span className="break-words min-w-0">{value}</span>
              )}
            </div>
          );
        }

        const parts = line.split(/(https?:\/\/\S+)/gi);
        return (
          <p key={idx} className="text-xs sm:text-sm text-[#3E484C] leading-relaxed break-words">
            {parts.map((part, pIdx) =>
              /^https?:\/\/\S+$/i.test(part) ? (
                <a
                  key={pIdx}
                  href={part}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#006375] font-medium hover:underline break-all"
                >
                  {part}
                </a>
              ) : (
                part
              )
            )}
          </p>
        );
      })}
    </div>
  );
}
