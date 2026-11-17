export default function AdminStats({ items = [] }) {
  return (
    <section className="grid gap-3 min-[375px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.label}
            className="flex min-h-36 min-w-0 flex-1 flex-col gap-3 rounded-2xl border border-line bg-white p-5 dark:border-white/10 dark:bg-[#0f3a48]"
          >
            <div className="flex items-start justify-between text-muted">
              <span className="text-xs">{item.label}</span>
              {Icon && (
                <Icon className="size-[18px] text-nile-blue" strokeWidth={1.8} />
              )}
            </div>
            <div className="flex items-center justify-between">
              <strong className="text-3xl font-extrabold text-ink dark:text-warm-cream">
                {item.value}
              </strong>
              {item.trend && (
                <span
                  className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                    String(item.trend).startsWith('-')
                      ? 'bg-danger-bg text-danger'
                      : 'bg-success-bg text-success'
                  }`}
                >
                  {item.trend}
                </span>
              )}
            </div>
            <span className="text-[10px] text-muted">{item.description || 'Based on loaded records'}</span>
          </article>
        );
      })}
    </section>
  );
}
