import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search } from 'lucide-react';

const FALLBACK_LANGUAGES = [
  { code: 'en', label: 'English (Original)' },
  { code: 'ar', label: 'Arabic (العربية)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'it', label: 'Italian (Italiano)' },
  { code: 'pt', label: 'Portuguese (Português)' },
  { code: 'ru', label: 'Russian (Русский)' },
  { code: 'zh-CN', label: 'Chinese (Simplified)' },
  { code: 'ja', label: 'Japanese (日本語)' },
  { code: 'ko', label: 'Korean (한국어)' },
  { code: 'tr', label: 'Turkish (Türkçe)' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'nl', label: 'Dutch (Nederlands)' },
  { code: 'pl', label: 'Polish (Polski)' },
  { code: 'id', label: 'Indonesian (Bahasa Indonesia)' },
];

function getActiveLanguageFromCookie() {
  if (typeof document === 'undefined') return 'en';
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return 'en';
  const parts = decodeURIComponent(match[1]).split('/').filter(Boolean);
  return parts[1] || 'en';
}

function setGoogleTranslateCookie(langCode) {
  if (typeof document === 'undefined') return;
  const hostname = window.location.hostname;
  if (!langCode || langCode === 'en') {
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${hostname};`;
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${hostname};`;
    return;
  }
  const value = `/en/${langCode}`;
  document.cookie = `googtrans=${value}; path=/;`;
  if (hostname && hostname !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
    document.cookie = `googtrans=${value}; path=/; domain=.${hostname};`;
  }
}

function readComboLanguages() {
  if (typeof document === 'undefined') return [];
  const select = document.querySelector('select.goog-te-combo');
  if (!select || !select.options) return [];
  const items = [];
  for (let i = 0; i < select.options.length; i += 1) {
    const opt = select.options[i];
    const code = String(opt.value || '').trim();
    const label = String(opt.textContent || '').trim();
    if (!code || !label || label.toLowerCase().includes('select language')) continue;
    items.push({ code, label });
  }
  return items;
}

/**
 * Searchable world-languages switcher powered by Google Translate Website Translator.
 */
export default function LanguageSwitcher({ variant = 'desktop' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeLang, setActiveLang] = useState(() => getActiveLanguageFromCookie());
  const [googleLanguages, setGoogleLanguages] = useState(() => readComboLanguages());
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const syncLanguages = () => {
      const items = readComboLanguages();
      if (items.length > 0) {
        setGoogleLanguages(items);
      }
    };

    syncLanguages();
    window.addEventListener('echo:gt-ready', syncLanguages);
    const interval = setInterval(() => {
      const items = readComboLanguages();
      if (items.length > 0) {
        setGoogleLanguages(items);
        clearInterval(interval);
      }
    }, 500);
    const stopTimer = setTimeout(() => clearInterval(interval), 10000);

    return () => {
      window.removeEventListener('echo:gt-ready', syncLanguages);
      clearInterval(interval);
      clearTimeout(stopTimer);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    const focusId = setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
      clearTimeout(focusId);
    };
  }, [open]);

  const languages = useMemo(() => {
    const base = googleLanguages.length > 0 ? googleLanguages : FALLBACK_LANGUAGES;
    const withoutEn = base.filter((l) => l.code !== 'en');
    return [{ code: 'en', label: 'English (Original)' }, ...withoutEn];
  }, [googleLanguages]);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter(
      (l) => l.label.toLowerCase().includes(q) || l.code.toLowerCase().includes(q)
    );
  }, [languages, query]);

  const handleSelect = (code) => {
    setOpen(false);
    setQuery('');
    setActiveLang(code);
    setGoogleTranslateCookie(code);

    if (code === 'en') {
      window.location.reload();
      return;
    }

    const select = document.querySelector('select.goog-te-combo');
    if (select) {
      select.value = code;
      select.dispatchEvent(new Event('change'));
    } else {
      window.location.reload();
    }
  };

  const shortCode = activeLang.split('-')[0].toUpperCase();

  return (
    <div ref={containerRef} className={`relative notranslate ${variant === 'mobile' ? 'w-full' : ''}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Change website language"
        aria-expanded={open}
        title="Translate website (All World Languages)"
        className={
          variant === 'mobile'
            ? 'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F4EDE0] border border-[#E7E2D7] text-[#1D1C15] text-xs font-semibold cursor-pointer hover:border-[#006375]/40 transition-colors'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4EDE0] hover:bg-[#EDE4D3] border border-[#E7E2D7] text-[#1D1C15] text-xs font-semibold transition-colors cursor-pointer'
        }
      >
        <span className="inline-flex items-center gap-1.5">
          <Globe size={14} className="text-[#006375]" />
          <span>{variant === 'mobile' ? `Language: ${shortCode}` : shortCode}</span>
        </span>
        <ChevronDown size={13} className={`text-[#5E6B6E] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-2 w-64 rounded-2xl border border-[#E7E2D7] bg-[#FFF9EE] shadow-xl overflow-hidden ${
            variant === 'mobile' ? 'left-0 right-0 w-full' : 'right-0'
          }`}
        >
          <div className="p-2.5 border-b border-[#E7E2D7] bg-[#FAF5EA]">
            <div className="relative flex items-center">
              <Search size={13} className="absolute left-2.5 text-[#5E6B6E]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any language..."
                className="w-full rounded-xl border border-[#E7E2D7] bg-white pl-8 pr-2.5 py-1.5 text-xs text-[#1D1C15] placeholder:text-[#888577] focus:border-[#006375] focus:outline-none"
              />
            </div>
          </div>

          <ul className="max-h-64 overflow-y-auto py-1 divide-y divide-[#E7E2D7]/40">
            {filteredLanguages.length === 0 ? (
              <li className="px-3.5 py-4 text-center text-xs text-[#5E6B6E]">No matching language</li>
            ) : (
              filteredLanguages.map((lang) => {
                const isSelected = activeLang === lang.code;
                return (
                  <li key={lang.code}>
                    <button
                      type="button"
                      onClick={() => handleSelect(lang.code)}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#006375]/10 text-[#006375] font-bold'
                          : 'text-[#1D1C15] hover:bg-[#F4EDE0]'
                      }`}
                    >
                      <span className="truncate">{lang.label}</span>
                      {isSelected && <Check size={13} className="text-[#006375] shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
