export default function PlacesStylePills({ styles, activeStyle, onSelectStyle }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {styles.map((item) => {
        const active = activeStyle === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectStyle(item.id)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
              active
                ? 'bg-[#1D1C15] text-[#FFDEA6] border-[#1D1C15] shadow-xs'
                : 'bg-white text-[#3e484c] border-[#E7E2D7] hover:border-[#006375] hover:text-[#006375]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
