export default function PageEyebrow({ label, sublabel, icon: Icon, className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border border-[#E7E2D7] bg-[#F5EFE6]/90 px-3.5 py-1 text-[11px] shadow-2xs w-fit ${className}`.trim()}
    >
      {Icon ? (
        <Icon className="w-3.5 h-3.5 text-[#765400] shrink-0" />
      ) : (
        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#765400] shrink-0" />
      )}
      <span className="font-bold tracking-[0.14em] uppercase text-[#765400]">{label}</span>
      {sublabel && (
        <>
          <span aria-hidden="true" className="text-[#C8BFA9]">/</span>
          <span className="font-semibold text-[#3E484C] tracking-wide">{sublabel}</span>
        </>
      )}
    </div>
  );
}
