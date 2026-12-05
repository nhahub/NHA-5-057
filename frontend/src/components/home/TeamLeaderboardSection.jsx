import { Award, ExternalLink } from 'lucide-react';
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

function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(String(url || '').trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function TeamLeaderboardSection() {
  const { platformSettings } = useMaintenance();
  const rawList = platformSettings?.teamLeaderboard;
  const members = Array.isArray(rawList) && rawList.length > 0 ? rawList : DEFAULT_LEADERBOARD;
  const visibleMembers = members.filter((m) => String(m?.name || '').trim().length > 0);

  if (visibleMembers.length === 0) return null;

  return (
    <section className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D6A84F]" />
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#765400] uppercase">
              ECHO EGYPT BUILDERS
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1C15]">
            Project Team Leaderboard
          </h2>
          <p className="text-xs sm:text-sm text-[#3E484C]">
            Connect with the engineers and creators behind ECHO Egypt on LinkedIn.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {visibleMembers.map((member, index) => {
          const initial = member.name.trim().charAt(0).toUpperCase();
          const hasLinkedin = isSafeHttpUrl(member.linkedinUrl);

          return (
            <article
              key={member.id || `${member.name}-${index}`}
              className="bg-white rounded-2xl border border-[#E7E2D7] p-5 shadow-[0px_8px_24px_-6px_rgba(11,45,58,0.06)] hover:shadow-[0px_16px_36px_-8px_rgba(11,45,58,0.12)] hover:border-[#D6A84F] transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#006375] to-[#0B2D3A] text-white font-serif font-bold text-lg flex items-center justify-center shadow-xs shrink-0">
                    {initial}
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF5EA] border border-[#E7E2D7] text-[11px] font-bold text-[#765400]">
                    <Award className="w-3.5 h-3.5 text-[#D6A84F]" />
                    #{index + 1}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#1D1C15] leading-snug">
                    {member.name}
                  </h3>
                  {member.role && (
                    <p className="text-xs text-[#5E6B6E] mt-1 leading-relaxed line-clamp-2">
                      {member.role}
                    </p>
                  )}
                </div>
              </div>

              {hasLinkedin ? (
                <a
                  href={member.linkedinUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full px-3.5 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-semibold transition-colors"
                >
                  <LinkedInIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>LinkedIn Profile</span>
                  <ExternalLink className="w-3 h-3 opacity-80" />
                </a>
              ) : (
                <div className="inline-flex items-center justify-center gap-1.5 w-full px-3.5 py-2 rounded-xl bg-[#F5EFE6] text-[#888577] text-xs font-medium border border-[#E7E2D7]">
                  <LinkedInIcon className="w-3.5 h-3.5 shrink-0 opacity-60" />
                  <span>LinkedIn via Admin Settings</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
