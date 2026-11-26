import { Calendar, CreditCard, Edit2, Plus, Trash2 } from 'lucide-react';

const EXPENSE_CATEGORIES = [
  'all',
  'Food & Culinary',
  'Accommodation',
  'Transit & Logistics',
  'Curated Experiences',
  'Tips & Miscellaneous',
];

/**
 * Tab 2: Actual Expense Tracker with category filters, ledger CRUD, and budget summary.
 */
export default function TripExpensesTab({
  expensesList,
  displayedExpenses,
  expenseCategoryFilter,
  setExpenseCategoryFilter,
  placesExpensesTotal,
  generalExpensesTotal,
  totalActualExpenses,
  targetBudget,
  remainingBudget,
  isOverBudget,
  onOpenAddExpense,
  onOpenEditExpense,
  onDeleteExpense,
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15]">Actual Expense Tracker</h2>
          <p className="text-xs text-[#626053] mt-1">
            Record, edit, and organize every expense incurred during this journey. Totals update dynamically against your budget.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddExpense}
          className="px-4 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus size={15} />
          <span>Add Actual Expense</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {EXPENSE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setExpenseCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
              expenseCategoryFilter === cat
                ? 'bg-[#006375] text-white shadow-xs'
                : 'bg-white border border-[#E7E2D7] text-[#626053] hover:bg-[#F5EFE6]'
            }`}
          >
            {cat === 'all' ? `All Expenses (${expensesList.length})` : cat}
          </button>
        ))}
      </div>

      {displayedExpenses.length === 0 ? (
        <div className="bg-[#FFFDF9] rounded-2xl border border-dashed border-[#E7E2D7] p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#F5EFE6] text-[#006375] flex items-center justify-center mx-auto">
            <CreditCard size={22} />
          </div>
          <h3 className="text-base font-serif font-bold text-[#1D1C15]">No Expenses Logged Yet</h3>
          <p className="text-xs text-[#626053] max-w-md mx-auto">
            Click &quot;+ Add Actual Expense&quot; to record transit, snacks, meals, tips, or extra workshops.
          </p>
          <button
            type="button"
            onClick={onOpenAddExpense}
            className="px-4 py-2 bg-[#006375] text-white text-xs font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1"
          >
            <Plus size={13} />
            <span>Log First Expense</span>
          </button>
        </div>
      ) : (
        <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] overflow-hidden shadow-xs divide-y divide-[#E7E2D7]">
          {displayedExpenses.map((exp) => (
            <div
              key={exp.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#FFF9EE]/50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#1D1C15]">{exp.title}</span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#E6F3F5] text-[#006375]">{exp.category}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[#888577]">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {exp.date}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto">
                <span className="text-base sm:text-lg font-serif font-bold text-[#006375]">{exp.amount.toLocaleString()} EGP</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenEditExpense(exp)}
                    className="p-2 text-[#626053] hover:text-[#006375] hover:bg-[#F5EFE6] rounded-lg transition-colors cursor-pointer"
                    title="Edit expense"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(exp.id)}
                    className="p-2 text-[#888577] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete expense"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="text-xs space-y-1">
          <span className="text-[#888577] block uppercase tracking-wider font-bold">Total Actual Spend</span>
          <span className="text-2xl font-serif font-bold text-[#1D1C15]">{totalActualExpenses.toLocaleString()} EGP</span>
          <span className="text-[#626053] block text-[11px]">
            Places: {placesExpensesTotal.toLocaleString()} EGP · Ledger: {generalExpensesTotal.toLocaleString()} EGP
          </span>
        </div>

        <div
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            isOverBudget ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-[#E6F3F5] text-[#006375]'
          }`}
        >
          {isOverBudget
            ? `Exceeds Target Budget by ${(totalActualExpenses - targetBudget).toLocaleString()} EGP`
            : `${remainingBudget.toLocaleString()} EGP Remaining under Budget`}
        </div>
      </div>
    </section>
  );
}
