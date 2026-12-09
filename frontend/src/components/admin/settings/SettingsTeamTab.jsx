import { ArrowDown, ArrowUp, Plus, Trash2, Users } from 'lucide-react';

function LinkedInIcon({ className = 'size-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export default function SettingsTeamTab({ team = [], onChange, saving = false }) {
  const members = Array.isArray(team) ? team : [];

  const updateMembers = (nextList) => {
    onChange(
      'teamLeaderboard',
      nextList.map((m, idx) => ({ ...m, order: idx + 1 }))
    );
  };

  const handleFieldChange = (index, field, value) => {
    const next = members.map((m, idx) => (idx === index ? { ...m, [field]: value } : m));
    updateMembers(next);
  };

  const handleAdd = () => {
    const id = `member-${Date.now()}`;
    updateMembers([
      ...members,
      { id, name: '', role: '', linkedinUrl: '', order: members.length + 1 },
    ]);
  };

  const handleRemove = (index) => {
    updateMembers(members.filter((_, idx) => idx !== index));
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= members.length) return;
    const next = [...members];
    [next[index], next[target]] = [next[target], next[index]];
    updateMembers(next);
  };

  return (
    <section className="space-y-6 rounded-2xl border border-line bg-white p-4 shadow-2xs sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink">Team Leaderboard &amp; LinkedIn Directory</h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted">
            Manage the project team members, roles, and LinkedIn profiles displayed on the homepage leaderboard.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-nile-blue px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-nile-blue/90 cursor-pointer disabled:opacity-50"
        >
          <Plus className="size-3.5" />
          Add Member
        </button>
      </header>

      {members.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center">
          <Users className="mx-auto size-8 text-muted mb-2" />
          <p className="text-xs font-semibold text-ink">No team members configured yet.</p>
          <p className="text-[11px] text-muted mt-1">Click &ldquo;Add Member&rdquo; to populate the homepage leaderboard.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {members.map((member, index) => (
            <div
              key={member.id || index}
              className="rounded-2xl border border-line bg-surface p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-nile-blue/10 px-2.5 py-1 text-[11px] font-bold text-nile-blue">
                  #{index + 1} Contributor
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0 || saving}
                    className="rounded-lg border border-line bg-white p-1.5 text-muted hover:text-ink disabled:opacity-40 cursor-pointer"
                    title="Move up"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === members.length - 1 || saving}
                    className="rounded-lg border border-line bg-white p-1.5 text-muted hover:text-ink disabled:opacity-40 cursor-pointer"
                    title="Move down"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    disabled={saving}
                    className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
                    title="Remove member"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={member.name || ''}
                    onChange={(e) => handleFieldChange(index, 'name', e.target.value)}
                    placeholder="e.g. Abdulaziz Al-Saadani"
                    className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink focus:border-nile-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                    Role / Track
                  </label>
                  <input
                    type="text"
                    value={member.role || ''}
                    onChange={(e) => handleFieldChange(index, 'role', e.target.value)}
                    placeholder="e.g. Full-Stack & AI Architecture"
                    className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink focus:border-nile-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                    LinkedIn URL
                  </label>
                  <div className="relative flex items-center">
                    <LinkedInIcon className="absolute left-3 size-3.5 text-[#0A66C2]" />
                    <input
                      type="text"
                      value={member.linkedinUrl || ''}
                      onChange={(e) => handleFieldChange(index, 'linkedinUrl', e.target.value)}
                      onBlur={(e) => {
                        const val = e.target.value.trim();
                        if (val && !/^https?:\/\//i.test(val)) {
                          handleFieldChange(index, 'linkedinUrl', `https://${val}`);
                        }
                      }}
                      placeholder="https://www.linkedin.com/in/..."
                      className="w-full rounded-xl border border-line bg-white pl-8 pr-3 py-2 text-xs text-ink focus:border-nile-blue focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
