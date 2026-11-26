import { Star, X } from 'lucide-react';

/**
 * Modals for logging a visited stop + rating/review and adding/editing actual expenses.
 */
export default function TripProgressModals({
  visitModal,
  setVisitModal,
  onSaveVisitModal,
  expenseModal,
  setExpenseModal,
  onSaveExpense,
}) {
  return (
    <>
      {visitModal.isOpen && visitModal.place && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setVisitModal({ ...visitModal, isOpen: false })}
          />
          <div className="relative w-full max-w-lg bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-3 border-b border-[#E7E2D7] pb-4">
              <div>
                <span className="text-[11px] font-bold text-[#006375] uppercase tracking-wider block">Log Place Visit</span>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">{visitModal.place.name}</h3>
                <span className="text-xs text-[#888577] block mt-0.5">{visitModal.place.address}</span>
              </div>
              <button
                type="button"
                onClick={() => setVisitModal({ ...visitModal, isOpen: false })}
                className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={onSaveVisitModal} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">What did you actually do?</label>
                <input
                  type="text"
                  value={visitModal.whatDid}
                  onChange={(e) => setVisitModal({ ...visitModal, whatDid: e.target.value })}
                  placeholder="e.g., Coastal cliff walk, photography check, hot sage tea"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                />
              </div>

              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">How much did you pay at this stop? (EGP)</label>
                <input
                  type="number"
                  value={visitModal.paidAmount}
                  onChange={(e) => setVisitModal({ ...visitModal, paidAmount: e.target.value })}
                  placeholder="e.g., 650"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                />
              </div>

              <div>
                <label className="font-bold text-[#1D1C15] block mb-1.5">Your Rating (1 to 5 Stars)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setVisitModal({ ...visitModal, rating: star })}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        size={22}
                        className={star <= visitModal.rating ? 'fill-[#936C17] text-[#936C17]' : 'text-[#E7E2D7]'}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#936C17] ml-2">{visitModal.rating} of 5 Stars</span>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">Short Review &amp; Notes</label>
                <textarea
                  rows={3}
                  value={visitModal.review}
                  onChange={(e) => setVisitModal({ ...visitModal, review: e.target.value })}
                  placeholder="Share authentic tips, timing advice, or memories for fellow voyagers..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E7E2D7]">
                <button
                  type="button"
                  onClick={() => setVisitModal({ ...visitModal, isOpen: false })}
                  className="px-4 py-2.5 rounded-xl border border-[#E7E2D7] text-[#626053] hover:bg-[#F5EFE6] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white font-bold rounded-xl shadow-xs cursor-pointer">
                  Save Visited &amp; Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {expenseModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setExpenseModal({ ...expenseModal, isOpen: false })}
          />
          <div className="relative w-full max-w-md bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-3 border-b border-[#E7E2D7] pb-4">
              <div>
                <span className="text-[11px] font-bold text-[#006375] uppercase tracking-wider block">
                  {expenseModal.isEdit ? 'Edit Actual Expense' : 'Log New Actual Expense'}
                </span>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                  {expenseModal.isEdit ? 'Update Record' : 'Record Expense'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setExpenseModal({ ...expenseModal, isOpen: false })}
                className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={onSaveExpense} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">Expense Description</label>
                <input
                  type="text"
                  required
                  value={expenseModal.title}
                  onChange={(e) => setExpenseModal({ ...expenseModal, title: e.target.value })}
                  placeholder="e.g., Bedouin dinner tea, 4x4 desert transit"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                />
              </div>

              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">Category</label>
                <select
                  value={expenseModal.category}
                  onChange={(e) => setExpenseModal({ ...expenseModal, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                >
                  <option value="Food & Culinary">Food &amp; Culinary</option>
                  <option value="Accommodation">Accommodation</option>
                  <option value="Transit & Logistics">Transit &amp; Logistics</option>
                  <option value="Curated Experiences">Curated Experiences</option>
                  <option value="Tips & Miscellaneous">Tips &amp; Miscellaneous</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#1D1C15] block mb-1">Amount (EGP)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={expenseModal.amount}
                    onChange={(e) => setExpenseModal({ ...expenseModal, amount: e.target.value })}
                    placeholder="e.g., 450"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#1D1C15] block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={expenseModal.date}
                    onChange={(e) => setExpenseModal({ ...expenseModal, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E7E2D7]">
                <button
                  type="button"
                  onClick={() => setExpenseModal({ ...expenseModal, isOpen: false })}
                  className="px-4 py-2.5 rounded-xl border border-[#E7E2D7] text-[#626053] hover:bg-[#F5EFE6] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white font-bold rounded-xl shadow-xs cursor-pointer">
                  {expenseModal.isEdit ? 'Update Expense' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
