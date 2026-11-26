import { Link } from 'react-router-dom';
import { MessageCircle, Quote, Send, Sparkles, Trash2 } from 'lucide-react';
import { formatSafeDate } from '../../utils/security';

/**
 * Left 8-column chronicle: full story paragraphs, quote, tags, and community reflections.
 */
export default function MemoryReflectionsSection({
  description,
  location,
  reflections,
  isAuthenticated,
  currentUser,
  isAdmin,
  newReflectionText,
  setNewReflectionText,
  isSubmittingReflection,
  reflectionError,
  onAddReflection,
  onDeleteReflection,
}) {
  return (
    <div className="lg:col-span-8 space-y-10">
      <article className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EFE8DA] shadow-xs space-y-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#765400] uppercase tracking-wider">
          <Sparkles size={14} />
          <span>Traveler Reflections &amp; Sensory Notes</span>
        </div>

        <div className="text-[#1D1C15] text-base sm:text-lg leading-relaxed space-y-4 font-sans font-normal break-words">
          {description
            .split('\n')
            .filter(Boolean)
            .map((para, idx) => (
              <p key={idx} className="leading-relaxed">
                {para}
              </p>
            ))}
        </div>

        <div className="p-6 bg-[#FFF9EE] rounded-2xl border-l-4 border-[#006375] space-y-2 mt-6">
          <Quote size={24} className="text-[#006375]/40" />
          <p className="text-sm sm:text-base font-serif italic text-[#1D1C15]">
            “Egypt cannot be hurried. Its sacred temples and silent desert wadis speak only to those who pause and listen.”
          </p>
          <span className="text-[11px] font-semibold text-[#936C17] uppercase tracking-wider block">
            — ECHO Cultural Archives
          </span>
        </div>

        <div className="pt-6 border-t border-[#F3EDE2] flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#8A857C] font-semibold mr-1">Impressions:</span>
          <span className="px-3 py-1 rounded-full bg-[#F9F3E8] text-[#006375] font-medium border border-[#EFE8DA]">Slow Travel</span>
          <span className="px-3 py-1 rounded-full bg-[#F9F3E8] text-[#006375] font-medium border border-[#EFE8DA]">{location}</span>
          <span className="px-3 py-1 rounded-full bg-[#F9F3E8] text-[#765400] font-medium border border-[#EFE8DA]">Cultural Sanctuary</span>
          <span className="px-3 py-1 rounded-full bg-[#F9F3E8] text-[#446271] font-medium border border-[#EFE8DA]">Analog Memories</span>
        </div>
      </article>

      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EFE8DA] shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#F3EDE2]">
          <div className="flex items-center gap-2">
            <MessageCircle size={18} className="text-[#006375]" />
            <h3 className="text-lg font-serif font-bold text-[#1D1C15]">Wayfarer Notes &amp; Reflections ({reflections.length})</h3>
          </div>
          <span className="text-xs text-[#446271]">Community Ledger</span>
        </div>

        {!isAuthenticated ? (
          <div className="p-4 sm:p-5 bg-[#FFF9EE] rounded-2xl border border-[#E7E2D7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-[#1D1C15]">Join the Living Chronicle</p>
              <p className="text-[11px] text-[#446271]">Sign in with your traveler passport to contribute real notes and reflections.</p>
            </div>
            <Link
              to="/login"
              className="px-4 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-all whitespace-nowrap cursor-pointer shrink-0"
            >
              Sign In to Note
            </Link>
          </div>
        ) : (
          <form onSubmit={onAddReflection} className="space-y-3">
            {reflectionError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                <span>{reflectionError}</span>
              </div>
            )}
            <textarea
              rows={3}
              maxLength={500}
              value={newReflectionText}
              onChange={(e) => setNewReflectionText(e.target.value)}
              placeholder={`Write your thoughtful reflection as ${currentUser?.name || 'Voyager'}...`}
              className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-2xl text-xs sm:text-sm text-[#1D1C15] leading-relaxed transition-all resize-none shadow-2xs"
            />
            <div className="flex justify-between items-center text-[11px] text-[#8A857C]">
              <span>{500 - newReflectionText.length} characters left</span>
              <button
                type="submit"
                disabled={!newReflectionText.trim() || isSubmittingReflection}
                className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-50 text-white text-xs font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isSubmittingReflection ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Posting...</span>
                  </>
                ) : (
                  <>
                    <Send size={13} />
                    <span>Post Note</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3.5 pt-2">
          {reflections.length === 0 ? (
            <div className="text-center py-8 px-4 bg-[#FFF9EE] rounded-2xl border border-dashed border-[#E7E2D7] space-y-2">
              <MessageCircle size={28} className="text-[#006375]/40 mx-auto" />
              <p className="text-xs font-bold text-[#1D1C15]">No wayfarer notes recorded yet</p>
              <p className="text-[11px] text-[#8A857C]">Be the first traveler to write your reflection on this sacred memory.</p>
            </div>
          ) : (
            reflections.map((ref) => {
              const commentUser = ref.user || {};
              const commenterName = commentUser.name || ref.author || 'Voyager';
              const commenterAvatar = commentUser.image || null;
              const commenterBadge =
                commentUser.role === 'admin' ? 'Chief Curator' : commentUser.badge || ref.role || 'Verified Voyager';
              const canDelete =
                currentUser &&
                (String(commentUser._id || commentUser.id || ref.user) === String(currentUser._id || currentUser.id) || isAdmin);
              const formattedDate = ref.createdAt
                ? formatSafeDate(ref.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })
                : ref.date || 'Recent';

              return (
                <div
                  key={ref._id || ref.id}
                  className="p-4 bg-[#FFF9EE] rounded-2xl border border-[#EFE8DA] space-y-2 transition-all hover:border-[#006375]/30 group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#006375] text-white flex items-center justify-center font-bold text-xs overflow-hidden shrink-0 shadow-2xs">
                        {commenterAvatar ? (
                          <img
                            src={commenterAvatar}
                            alt={commenterName}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>{(commenterName.charAt(0) || 'W').toUpperCase()}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#1D1C15]">{commenterName}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            commentUser.role === 'admin' ? 'bg-[#936C17]/15 text-[#936C17]' : 'bg-[#E5F3F6] text-[#006375]'
                          }`}
                        >
                          {commenterBadge}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#8A857C]">{formattedDate}</span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteReflection(ref._id || ref.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-600 transition-all cursor-pointer rounded-md hover:bg-red-50"
                          title="Delete reflection"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#3E484C] leading-relaxed break-words pl-10.5">{ref.text}</p>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
