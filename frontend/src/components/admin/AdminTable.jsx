import { useState } from 'react';
import { AdminButton } from './AdminModal';

export default function AdminTable({ columns, rows = [], page, onPageChange, label = '', serverPagination = false, serverPageSize = 10, totalRows = rows.length, totalPages = 1 }) {
  const [localPage, setLocalPage] = useState(1);
  const controlled = typeof page === 'number' && typeof onPageChange === 'function';
  const requestedPage = controlled ? page : localPage;
  const pageSize = serverPagination ? serverPageSize : 5;
  const pageCount = serverPagination ? Math.max(1, totalPages) : Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(Math.max(1, requestedPage), pageCount);
  const goToPage = next => controlled ? onPageChange(next) : setLocalPage(next);
  const start = totalRows ? (currentPage - 1) * pageSize + 1 : 0;
  const visibleRows = serverPagination ? rows : rows.slice(start ? start - 1 : 0, start ? start - 1 + pageSize : pageSize);
  const shownEnd = Math.min(currentPage * pageSize, totalRows);
  const footerLabel = serverPagination ? (label || `Showing ${start}-${shownEnd} of ${totalRows} results`) : (pageCount === 1 && label ? label : `Showing ${start}-${shownEnd} of ${rows.length} results`);
  return <div className="overflow-hidden rounded-2xl border border-line bg-white dark:border-white/10 dark:bg-[#0f3a48]">
    <div className="max-w-full overflow-x-auto overscroll-x-contain"><table className="w-full min-w-[760px] border-collapse text-left">
      <thead className="bg-table-head text-[10px] text-muted dark:bg-white/5 dark:text-sidebar-text"><tr>{columns.map(column => <th key={column.key} className="h-11 px-4 font-bold">{column.label}</th>)}</tr></thead>
      <tbody>{visibleRows.map((row, rowIndex) => <tr key={row.id || row.reference || row.name || row.subject || start + rowIndex} className="border-b border-line last:border-b-0 dark:border-white/10">{columns.map(column => <td key={column.key} className="h-[68px] px-4 py-3 text-xs text-ink dark:text-papyrus-sand">{column.render ? column.render(row) : row[column.key]}</td>)}</tr>)}{!visibleRows.length && <tr><td colSpan={columns.length} className="h-32 text-center text-sm text-muted">No matching results</td></tr>}</tbody>
    </table></div>
    <div className="flex flex-col items-start justify-between gap-3 px-3 py-3 sm:flex-row sm:items-center sm:px-4"><span className="text-[10px] text-muted">{footerLabel}</span>{pageCount > 1 && <nav aria-label="Table pagination" className="flex max-w-full flex-wrap items-center gap-1.5"><AdminButton className="px-2 sm:px-3.5" onClick={() => goToPage(Math.max(1, currentPage - 1))} disabled={currentPage <= 1}>Previous</AdminButton>{Array.from({ length: pageCount }, (_, index) => index + 1).map(item => <button type="button" key={item} onClick={() => goToPage(item)} aria-current={currentPage === item ? 'page' : undefined} aria-label={`Page ${item}`} className={`min-h-10 min-w-10 rounded-lg text-xs ${currentPage === item ? 'bg-accent-soft font-bold text-nile-blue' : 'text-ink dark:text-papyrus-sand'}`}>{item}</button>)}<AdminButton className="px-2 sm:px-3.5" onClick={() => goToPage(Math.min(pageCount, currentPage + 1))} disabled={currentPage >= pageCount}>Next</AdminButton></nav>}</div>
  </div>;
}
export function AdminTabs({ tabs, active, onChange }) { return <div className="flex gap-6 overflow-x-auto border-b border-line dark:border-white/10" role="tablist">{tabs.map(tab => <button key={tab.label} type="button" role="tab" aria-selected={active === tab.value} onClick={() => onChange(tab.value)} className={`shrink-0 border-b-2 pb-3 text-xs font-bold ${active === tab.value ? 'border-nile-blue text-nile-blue' : 'border-transparent text-muted'}`}>{tab.label} {tab.count}</button>)}</div>; }
