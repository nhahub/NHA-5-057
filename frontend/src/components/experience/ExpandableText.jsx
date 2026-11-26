import { useState } from 'react';

/**
 * Renders multi-line text with an accessible "Read more / Show less" toggle when it exceeds 280 chars.
 */
export default function ExpandableText({ text, lines = 5, className = '' }) {
  const [expanded, setExpanded] = useState(false);
  const content = typeof text === 'string' ? text.trim() : '';
  if (!content) return null;

  const canExpand = content.length > 280;
  return (
    <div className="min-w-0">
      <p
        className={className}
        style={{
          overflowWrap: 'anywhere',
          ...(canExpand && !expanded
            ? { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden' }
            : {}),
        }}
      >
        {content}
      </p>
      {canExpand && (
        <button
          type="button"
          className="mt-2 min-h-10 text-sm font-semibold text-[#147d92] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147d92]"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
