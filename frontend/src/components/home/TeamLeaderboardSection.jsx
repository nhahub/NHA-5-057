import { ArrowUpRight } from 'lucide-react';
import { useMaintenance } from '../../maintenance/maintenanceContext';

function LinkedInIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

const DEFAULT_LEADERBOARD = [
  { id: 'member-1', name: 'Abdulaziz Arafa Al-Saadani', role: 'Full-Stack Architecture, Auth, Places & AI Curator', linkedinUrl: '' },
  { id: 'member-2', name: 'Hassan Gamal Obaed', role: 'Admin Portal, RBAC, Users, Settings & Audit Log', linkedinUrl: '' },
  { id: 'member-3', name: 'Ibrahim Mohamed Fathallah', role: 'Experiences, Memories & Support System', linkedinUrl: '' },
  { id: 'member-4', name: 'Arwa Mohamed Salah', role: 'Trips Planner, Progress, Saved & Reports Moderation', linkedinUrl: '' },
];

function normalizeLinkedinUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

function getInitials(name = '') {
  const first = String(name).trim().charAt(0);
  return first ? first.toUpperCase() : 'E';
}

export default function TeamLeaderboardSection() {
  const { platformSettings } = useMaintenance();
  const rawList = platformSettings?.teamLeaderboard;
  const members = Array.isArray(rawList) && rawList.length > 0 ? rawList : DEFAULT_LEADERBOARD;
  const visibleMembers = [...members]
    .filter((m) => String(m?.name || '').trim().length > 0)
    .sort((a, b) => (Number(a?.order) || 0) - (Number(b?.order) || 0));

  if (visibleMembers.length === 0) return null;

  return (
    <section className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="rounded-3xl bg-gradient-to-br from-[#FAF5EA] via-[#FFFDF9] to-[#F4E8CF]/45 border border-[#E7E2D7] p-6 sm:p-10 shadow-[0px_10px_36px_-10px_rgba(11,45,58,0.07)] space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7E2D7]/80 pb-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFDEA6]/45 border border-[#D6A84F]/30">
              <span className="w-2 h-2 rounded-full bg-[#006375]" />
              <span className="text-[10px] font-bold tracking-[0.18em] text-[#765400] uppercase">
                ECHO EGYPT • BUILDERS
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-[#1D1C15]">
              The Team Behind ECHO Egypt
            </h2>
            <p className="text-xs sm:text-sm text-[#5E6B6E] max-w-xl">
              Crafted with care by Egyptian engineers and storytellers—connect with us on LinkedIn.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#006375] bg-white px-3.5 py-1.5 rounded-full border border-[#E7E2D7] shadow-2xs self-start sm:self-auto">
            {visibleMembers.length} Core Contributors
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleMembers.map((member, index) => {
            const initials = getInitials(member.name);
            const linkedinHref = normalizeLinkedinUrl(member.linkedinUrl);
            const hasLinkedin = Boolean(linkedinHref);

            return (
              <article
                key={member.id || `${member.name}-${index}`}
                className="group relative bg-white rounded-2xl border border-[#E7E2D7] overflow-hidden shadow-[0px_6px_20px_-6px_rgba(11,45,58,0.06)] hover:shadow-[0px_16px_36px_-8px_rgba(11,45,58,0.14)] hover:border-[#D6A84F] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-[#006375] via-[#D6A84F] to-[#006375]" />

                <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#006375] to-[#0B2D3A] text-[#FFF9EE] font-serif font-bold text-base flex items-center justify-center shadow-xs ring-2 ring-[#FFDEA6]/60 shrink-0">
                        {initials}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FAF5EA] text-[#765400] border border-[#E7E2D7]">
                        Core Team
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-[15px] font-serif font-bold text-[#1D1C15] leading-snug group-hover:text-[#006375] transition-colors">
                        {member.name}
                      </h3>
                      {member.role && (
                        <p className="text-xs text-[#5E6B6E] leading-relaxed line-clamp-3">
                          {member.role}
                        </p>
                      )}
                    </div>
                  </div>

                  {hasLinkedin ? (
                    <a
                      href={linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors shadow-2xs bg-[#0A66C2] hover:bg-[#004182] text-white"
                    >
                      <span className="inline-flex items-center gap-2">
                        <LinkedInIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>LinkedIn</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-85" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#F5EFE6] text-[#888577] border border-[#E7E2D7]">
                      <span className="inline-flex items-center gap-2">
                        <LinkedInIcon className="w-3.5 h-3.5 shrink-0 opacity-60" />
                        <span>LinkedIn Not Set</span>
                      </span>
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
