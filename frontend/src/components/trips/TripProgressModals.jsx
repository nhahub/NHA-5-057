import { MapPin, RefreshCw, Star, X } from 'lucide-react';

// Modals for logging a visited stop + rating/review and adding/editing actual expenses.
export default function TripProgressModals({
  visitModal,
  setVisitModal,
  onSaveVisitModal,
  expenseModal,
  setExpenseModal,
  onSaveExpense,
  addPlaceModal,
  setAddPlaceModal,
  onSaveAddPlace,
  nearbySuggestions = [],
  nearbyLoading = false,
  tripTitle = '',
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
                        className={star <= visitModal.rating ? 'fill-[#765400] text-[#765400]' : 'text-[#E7E2D7]'}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#765400] ml-2">{visitModal.rating} of 5 Stars</span>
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

      {addPlaceModal?.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setAddPlaceModal({ ...addPlaceModal, isOpen: false })}
          />
          <div className="relative w-full max-w-md bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-3 border-b border-[#E7E2D7] pb-4">
              <div>
                <span className="text-[11px] font-bold text-[#006375] uppercase tracking-wider block">
                  Google Places &amp; Custom Stop
                </span>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">Add Visited Place</h3>
              </div>
              <button
                type="button"
                onClick={() => setAddPlaceModal({ ...addPlaceModal, isOpen: false })}
                className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={onSaveAddPlace} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">Place Name *</label>
                <input
                  type="text"
                  required
                  value={addPlaceModal.name}
                  onChange={(e) => setAddPlaceModal({ ...addPlaceModal, name: e.target.value })}
                  placeholder="e.g., Karnak Temple, Khan El Khalili, Old Cataract"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#1D1C15] block mb-1">Visit Date *</label>
                  <input
                    type="date"
                    required
                    value={addPlaceModal.visitDate}
                    onChange={(e) => setAddPlaceModal({ ...addPlaceModal, visitDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#1D1C15] block mb-1">
                    Price Paid (EGP) <span className="font-normal text-[#888577]">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={addPlaceModal.price}
                    onChange={(e) => setAddPlaceModal({ ...addPlaceModal, price: e.target.value })}
                    placeholder="Optional (e.g., 350)"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#1D1C15] block mb-1">Category</label>
                  <select
                    value={addPlaceModal.category}
                    onChange={(e) => setAddPlaceModal({ ...addPlaceModal, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                  >
                    <option value="Landmark">Landmark</option>
                    <option value="Restaurant / Cafe">Restaurant / Cafe</option>
                    <option value="Hotel / Stay">Hotel / Stay</option>
                    <option value="Museum">Museum</option>
                    <option value="Market / Souk">Market / Souk</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-[#1D1C15] block mb-1">
                    Area / Location <span className="font-normal text-[#888577]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={addPlaceModal.location}
                    onChange={(e) => setAddPlaceModal({ ...addPlaceModal, location: e.target.value })}
                    placeholder="e.g., Luxor, Zamalek"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
                  />
                </div>
              </div>

              {(nearbyLoading || nearbySuggestions.length > 0) && (
                <div className="rounded-2xl border border-[#E7E2D7] bg-[#FAF5EA]/70 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#006375]">
                      Nearby {addPlaceModal.category} near {tripTitle || 'your trip'}
                    </span>
                    {nearbyLoading && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#626053]">
                        <RefreshCw size={11} className="animate-spin" />
                        Loading…
                      </span>
                    )}
                  </div>
                  {!nearbyLoading && nearbySuggestions.length > 0 && (
                    <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                      {nearbySuggestions.map((item) => {
                        const isSelected = addPlaceModal.name === item.name;
                        return (
                          <button
                            key={item.placeId}
                            type="button"
                            onClick={() =>
                              setAddPlaceModal({
                                ...addPlaceModal,
                                name: item.name,
                                location: item.address || item.governorate || addPlaceModal.location,
                              })
                            }
                            className={`w-full text-left px-3 py-2 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                              isSelected
                                ? 'bg-[#006375] text-white border-[#006375]'
                                : 'bg-white hover:bg-[#FFF9EE] text-[#1D1C15] border-[#E7E2D7]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-[11px] truncate">{item.name}</div>
                              {item.address && (
                                <div className={`text-[10px] truncate flex items-center gap-1 ${isSelected ? 'text-white/80' : 'text-[#626053]'}`}>
                                  <MapPin size={10} className="shrink-0" />
                                  <span className="truncate">{item.address}</span>
                                </div>
                              )}
                            </div>
                            {item.rating > 0 && (
                              <span className={`shrink-0 text-[10px] font-bold ${isSelected ? 'text-[#FFDEA6]' : 'text-[#8A661C]'}`}>
                                ★ {item.rating.toFixed(1)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="font-bold text-[#1D1C15] block mb-1">
                  What did you do? / Notes <span className="font-normal text-[#888577]">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={addPlaceModal.notes}
                  onChange={(e) => setAddPlaceModal({ ...addPlaceModal, notes: e.target.value })}
                  placeholder="Highlights, tips, or memories from this visit..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E7E2D7]">
                <button
                  type="button"
                  onClick={() => setAddPlaceModal({ ...addPlaceModal, isOpen: false })}
                  className="px-4 py-2.5 rounded-xl border border-[#E7E2D7] text-[#626053] hover:bg-[#F5EFE6] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white font-bold rounded-xl shadow-xs cursor-pointer">
                  Save Visited Place
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
