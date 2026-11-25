import React from 'react';
import { Sparkles, Calendar } from 'lucide-react';

// Detect if text contains Arabic characters
export function isArabic(text) {
  return /[\u0600-\u06FF]/.test(text || '');
}

// Clean any markdown hashes and formatting markers from heading text
function cleanHashes(str) {
  if (!str) return '';
  return str
    .replace(/^(\*{1,2})?\s*#{1,6}\s*(\*{1,2})?/, '')
    .replace(/(\*{1,2})?\s*#{1,6}\s*(\*{1,2})?$/, '')
    .replace(/\*{1,2}/g, '')
    .trim();
}

// Check if string represents an itinerary day heading in Arabic or English
function isDayHeader(str) {
  const clean = cleanHashes(str);
  return /^(اليوم|Day)\b/i.test(clean);
}

// Preprocess text to ensure Day headers and time periods (Morning, Afternoon, Evening) are on separate lines
function preprocessMessageText(raw) {
  if (!raw) return '';
  let cleaned = raw;

  // Split daily periods onto their own lines if combined with hyphens or spaces
  cleaned = cleaned.replace(
    /\s*([–—-])\s*(\*{1,2})?\s*(Morning|Afternoon|Evening|Night|الصباح|الظهيرة|المساء)\s*(\*{1,2})?\s*:\s*(\*{1,2})?\s*/gi,
    (match, dash, s1, period) => `\n- **${period}:** `
  );

  return cleaned;
}

// Render inline text, converting **bold** into styled tags and stripping raw asterisks
function renderInlineContent(rawText) {
  if (!rawText) return null;
  const parts = rawText.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#006375]">
          {part.slice(2, -2).replace(/\*/g, '')}
        </strong>
      );
    }
    // Clean any orphan asterisks
    return part.replace(/\*\*/g, '');
  });
}

// Render formatted editorial markdown content
export default function FormattedMessage({ text }) {
  if (!text) return null;
  const isRtl = isArabic(text);

  // Preprocess text to ensure clean day separation
  const formattedText = preprocessMessageText(text);

  // Split text by markdown paragraphs
  const paragraphs = formattedText.split(/\n\s*\n/);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className={`space-y-4 text-xs sm:text-sm leading-relaxed ${isRtl ? 'text-right font-sans' : 'text-left'}`}>
      {paragraphs.map((para, pIdx) => {
        const trimmed = para.trim();
        if (!trimmed) return null;

        // Divider
        if (trimmed === '---' || trimmed === '***') {
          return (
            <div key={pIdx} className="my-4 border-t border-[#EDE8DD] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B47B10] -mt-1" />
            </div>
          );
        }

        // Heading at paragraph level
        const hasParagraphHashes = /^#{1,6}\s+/.test(trimmed);
        if (hasParagraphHashes) {
          const cleanHeading = cleanHashes(trimmed);

          // Check if this heading is an itinerary day block
          if (isDayHeader(cleanHeading)) {
            return (
              <div key={pIdx} className="p-3 sm:p-3.5 my-3 bg-[#FAF7F0] rounded-xl border border-[#E8DFCF] flex items-center gap-3 font-bold text-[#006375] shadow-2xs">
                <Calendar size={18} className="text-[#B47B10] shrink-0" />
                <span className="text-sm sm:text-base">{cleanHeading}</span>
              </div>
            );
          }

          // General clean heading
          return (
            <h3 key={pIdx} className="font-serif font-bold text-sm sm:text-base text-[#006375] pt-2 pb-1 flex items-center gap-2">
              <Sparkles size={15} className="text-[#B47B10] shrink-0" />
              <span>{cleanHeading}</span>
            </h3>
          );
        }

        // Blockquote
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote key={pIdx} className={`my-2 p-3.5 rounded-xl bg-[#FAF6EE] text-[#626053] italic text-xs sm:text-sm ${isRtl ? 'border-r-3 border-[#006375] pr-3.5' : 'border-l-3 border-[#006375] pl-3.5'}`}>
              {trimmed.replace(/^>\s+/, '').replace(/\*\*/g, '')}
            </blockquote>
          );
        }

        // Lines inside paragraph
        const lines = trimmed.split('\n');
        return (
          <div key={pIdx} className="space-y-2">
            {lines.map((line, lIdx) => {
              const lineTrimmed = line.trim();
              if (!lineTrimmed) return null;

              // Check if line starts with hashes or is day header
              const startsWithHashes = /^#{1,6}\s+/.test(lineTrimmed);
              const cleanLine = cleanHashes(lineTrimmed);

              if (isDayHeader(cleanLine)) {
                return (
                  <div key={lIdx} className="p-3 sm:p-3.5 my-2.5 bg-[#FAF7F0] rounded-xl border border-[#E8DFCF] flex items-center gap-3 font-bold text-[#006375] shadow-2xs">
                    <Calendar size={18} className="text-[#B47B10] shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold">{cleanLine}</span>
                  </div>
                );
              }

              if (startsWithHashes) {
                return (
                  <h4 key={lIdx} className="font-serif font-bold text-xs sm:text-sm text-[#006375] pt-2 pb-0.5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B47B10]" />
                    <span>{cleanLine}</span>
                  </h4>
                );
              }

              // Bullet points
              const isBullet = lineTrimmed.startsWith('- ') || lineTrimmed.startsWith('* ');
              const cleanBulletLine = isBullet ? lineTrimmed.substring(2) : lineTrimmed;
              const renderedContent = renderInlineContent(cleanBulletLine);

              if (isBullet) {
                return (
                  <div key={lIdx} className="flex items-start gap-2.5 my-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B47B10] mt-2 shrink-0" />
                    <span className="flex-1 leading-relaxed">{renderedContent}</span>
                  </div>
                );
              }

              return (
                <p key={lIdx} className="leading-relaxed">
                  {renderInlineContent(lineTrimmed)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
