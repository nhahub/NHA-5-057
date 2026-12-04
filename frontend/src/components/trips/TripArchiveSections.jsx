import { Link } from 'react-router-dom';
import { Calendar, Camera, CheckCircle2, CreditCard, MapPin, PlusCircle, Sparkles, Star } from 'lucide-react';
import TripNotesList from './TripNotesList';

export function TripArchiveHero({ trip, kpis, isCompleted }) {
  return (
    <section className="bg-white rounded-3xl border border-[#EFE8DA] overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-5 h-56 lg:h-auto bg-[#E6F3F5] relative">
        <img
          src={trip.coverImage || '/hero-pyramids.jpg'}
          alt={trip.title}
          onError={(e) => {
            if (!e.currentTarget.dataset.fallback) {
              e.currentTarget.dataset.fallback = '1';
              e.currentTarget.src = '/hero-pyramids.jpg';
            }
          }}
          className="w-full h-full object-cover"
        />
        <span className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white shadow-xs ${isCompleted ? 'bg-emerald-600' : 'bg-[#765400]'}`}>
          <CheckCircle2 size={12} /><span>{isCompleted ? 'Completed Archive' : 'Journey In Progress'}</span>
        </span>
      </div>
      <div className="lg:col-span-7 min-w-0 p-6 sm:p-8 flex flex-col justify-between space-y-6">
        <div className="space-y-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#006375]">
            <Sparkles size={13} /><span>EXPEDITION ARCHIVE DOSSIER</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-[#1D1C15] leading-tight break-words">{trip.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#626053] pt-1">
            <span className="inline-flex items-center gap-1.5"><MapPin size={13} className="text-[#006375]" />{trip.destination || 'Egypt'}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar size={13} className="text-[#765400]" />{trip.dateRange || 'Curated Dates'}</span>
          </div>
          <TripNotesList notes={trip.notes} className="pt-2" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#F3EDE2]">
          {kpis.map((k) => (
            <div key={k.label} className="p-3 rounded-2xl bg-[#FFF9EE] border border-[#EFE8DA]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#888577]">{k.label}</span>
              <p className={`text-lg font-serif font-bold mt-0.5 ${k.color}`}>{k.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TripArchiveVisits({ trip, tripId, visitedPlaces }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">Places Visited &amp; Reviews ({visitedPlaces.length})</h2>
        <Link to={`/trips/${trip.id || tripId}/progress`} className="text-xs font-semibold text-[#006375] hover:underline">Manage Visits &amp; Ratings →</Link>
      </div>
      {visitedPlaces.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#E7E2D7] p-8 text-center text-xs text-[#626053]">No stops have been marked as visited yet for this trip.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visitedPlaces.map((place, idx) => (
            <article key={place.id || idx} className="bg-white rounded-2xl border border-[#EFE8DA] p-5 shadow-2xs space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#006375]">Stop {String(place.order || idx + 1).padStart(2, '0')} · {place.address || trip.destination}</span>
                  <h3 className="text-base font-serif font-bold text-[#1D1C15] mt-0.5">{place.name}</h3>
                </div>
                {Number(place.rating) > 0 && (
                  <div className="flex items-center gap-0.5 text-[#765400] shrink-0">
                    {[1, 2, 3, 4, 5].map((s) => <Star key={s} size={13} className={s <= place.rating ? 'fill-[#765400] text-[#765400]' : 'text-slate-300'} />)}
                  </div>
                )}
              </div>
              {place.whatDid && <p className="text-xs text-[#3E484C]"><strong className="text-[#1D1C15]">Activity: </strong>{place.whatDid}</p>}
              {place.review && <blockquote className="border-l-2 border-[#006375] pl-3 italic text-xs text-[#55534A] leading-relaxed">&quot;{place.review}&quot;</blockquote>}
              <div className="flex items-center justify-between text-[11px] text-[#888577] pt-2 border-t border-[#F3EDE2]">
                <span>Paid: {Number(place.paidAmount || 0).toLocaleString()} EGP</span>
                <span>{place.visitedAt ? new Date(place.visitedAt).toLocaleDateString() : 'Visited'}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function TripArchiveMemories({ trip, memories }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">Captured Memories ({memories.length})</h2>
        <Link to="/create-memory" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#006375] text-white text-xs font-semibold hover:bg-[#004f5e]">
          <PlusCircle size={13} /><span>Add Memory</span>
        </Link>
      </div>
      {memories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#E7E2D7] p-8 text-center space-y-2">
          <Camera size={26} className="text-[#006375]/60 mx-auto" />
          <p className="text-xs text-[#626053]">No memories published for this trip yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {memories.map((m) => (
            <Link key={m._id || m.id} to={`/memories/${m._id || m.id}`} className="bg-white rounded-2xl border border-[#EFE8DA] overflow-hidden shadow-2xs hover:shadow-md transition-all group">
              <div className="h-44 bg-[#F3EDE2] overflow-hidden">
                <img src={m.images?.[0] || '/hero-nile.jpg'} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-4 space-y-1">
                <h3 className="text-base font-serif font-bold text-[#1D1C15] group-hover:text-[#006375] truncate">{m.title}</h3>
                <p className="text-xs text-[#626053] truncate">{m.experience?.name || m.location || trip.destination}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export function TripArchiveExpenses({ expensesList }) {
  if (!expensesList.length) return null;
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">Logged Trip Expenses ({expensesList.length})</h2>
      <div className="bg-white rounded-2xl border border-[#EFE8DA] divide-y divide-[#F3EDE2]">
        {expensesList.map((exp, idx) => (
          <div key={exp.id || idx} className="p-4 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <CreditCard size={15} className="text-[#006375]" />
              <div>
                <p className="font-semibold text-[#1D1C15]">{exp.title}</p>
                <p className="text-[11px] text-[#888577]">{exp.category} · {exp.date || 'Logged'}</p>
              </div>
            </div>
            <span className="font-bold text-[#1D1C15]">{Number(exp.amount || 0).toLocaleString()} EGP</span>
          </div>
        ))}
      </div>
    </section>
  );
}
