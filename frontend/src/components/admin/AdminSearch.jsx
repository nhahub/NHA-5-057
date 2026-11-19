import { Search } from 'lucide-react';

export default function AdminSearch({
  value,
  onChange,
  placeholder = 'Search',
}) {
  return (
    <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] border border-line bg-white px-3 dark:border-white/10 dark:bg-nile-navy">
      <Search className="size-4 shrink-0 text-muted" />
      <input
        className="w-full bg-transparent text-base text-ink placeholder:text-muted sm:text-xs dark:text-papyrus-sand"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </label>
  );
}
