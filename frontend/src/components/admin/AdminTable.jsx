import { useState } from 'react';
import { AdminButton } from './AdminModal';

function getCellValue(column, row) {
  return column.render ? column.render(row) : row[column.key];
}

export function AdminTabs({ active, onChange, tabs = [] }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter users by status">
      {tabs.map((tab) => {
        const selected = active === tab.value;
        return (
          <button
            key={tab.value || 'all'}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(tab.value)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              selected
                ? 'border-nile-blue bg-nile-blue text-white shadow-xs'
                : 'border-line bg-white text-muted hover:bg-surface hover:text-ink'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count ? (
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${selected ? 'bg-white/15 text-white' : 'bg-surface text-muted'}`}>
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function MobileTableCards({ columns, rows, getRowKey, onRowClick }) {
  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-line bg-white px-4 py-10 text-center text-sm text-muted">
        No matching results
      </div>
    );
  }

  return (
    <div className="space-y-3 p-3 xl:hidden">
      {rows.map((row, rowIndex) => (
        <article
          key={getRowKey(row, rowIndex)}
          onClick={onRowClick ? () => onRowClick(row) : undefined}
          onKeyDown={onRowClick ? (event) => handleRowKeyDown(event, row, onRowClick) : undefined}
          role={onRowClick ? 'button' : undefined}
          tabIndex={onRowClick ? 0 : undefined}
          className={`min-w-0 rounded-2xl border border-line bg-white p-4 shadow-xs ${onRowClick ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-nile-blue' : ''}`}
        >
          {columns[0] && (
            <div className="min-w-0 border-b border-line pb-3">
              {getCellValue(columns[0], row)}
            </div>
          )}

          <dl className="mt-3 grid min-w-0 grid-cols-2 gap-x-4 gap-y-3">
            {columns.slice(1).map((column) => (
              <div
                key={column.key}
                className={`min-w-0 ${column.key === 'actions' || column.key === 'action' ? 'col-span-2 border-t border-line pt-2' : ''}`}
              >
                <dt className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">
                  {column.label}
                </dt>
                <dd className="min-w-0 break-words text-xs text-ink">
                  {getCellValue(column, row)}
                </dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
    </div>
  );
}

function handleRowKeyDown(event, row, onRowClick) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onRowClick(row);
  }
}

export default function AdminTable({
  columns,
  rows = [],
  page,
  onPageChange,
  label = '',
  serverPagination = false,
  serverPageSize = 10,
  totalRows = rows.length,
  totalPages = 1,
  onRowClick,
}) {
  const [localPage, setLocalPage] = useState(1);
  const controlled = typeof page === 'number' && typeof onPageChange === 'function';
  const requestedPage = controlled ? page : localPage;
  const pageSize = serverPagination ? serverPageSize : 5;
  const pageCount = serverPagination
    ? Math.max(1, totalPages)
    : Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(Math.max(1, requestedPage), pageCount);
  const start = totalRows ? (currentPage - 1) * pageSize + 1 : 0;
  const visibleRows = serverPagination
    ? rows
    : rows.slice(start ? start - 1 : 0, start ? start - 1 + pageSize : pageSize);
  const shownEnd = Math.min(currentPage * pageSize, totalRows);
  const footerLabel = serverPagination
    ? label || `Showing ${start}-${shownEnd} of ${totalRows} results`
    : pageCount === 1 && label
      ? label
      : `Showing ${start}-${shownEnd} of ${rows.length} results`;

  const getRowKey = (row, index) =>
    row.id || row._id || row.reference || row.name || row.subject || `${start}-${index}`;
  const goToPage = (nextPage) => {
    if (controlled) onPageChange(nextPage);
    else setLocalPage(nextPage);
  };

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white" aria-label={label || 'Data table'}>
      <MobileTableCards columns={columns} rows={visibleRows} getRowKey={getRowKey} onRowClick={onRowClick} />

      <div className="hidden max-w-full overflow-x-auto overscroll-x-contain xl:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="bg-table-head text-[10px] text-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className="h-11 whitespace-nowrap px-4 font-bold">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, rowIndex) => (
              <tr
                key={getRowKey(row, rowIndex)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={onRowClick ? (event) => handleRowKeyDown(event, row, onRowClick) : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                className={`border-b border-line last:border-b-0 ${onRowClick ? 'cursor-pointer hover:bg-surface focus-visible:outline-2 focus-visible:outline-nile-blue' : ''}`}
              >
                {columns.map((column) => (
                  <td key={column.key} className="min-w-0 px-4 py-3 text-xs text-ink">
                    {getCellValue(column, row)}
                  </td>
                ))}
              </tr>
            ))}
            {!visibleRows.length && (
              <tr>
                <td colSpan={columns.length} className="h-32 text-center text-sm text-muted">
                  No matching results
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex min-w-0 flex-col items-start justify-between gap-3 border-t border-line px-3 py-3 sm:flex-row sm:items-center sm:px-4">
        <span className="text-[10px] text-muted">{footerLabel}</span>
        {pageCount > 1 && (
          <nav aria-label="Table pagination" className="flex max-w-full flex-wrap items-center gap-1.5">
            <AdminButton className="px-2 sm:px-3.5" onClick={() => goToPage(Math.max(1, currentPage - 1))} disabled={currentPage <= 1}>
              Previous
            </AdminButton>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => goToPage(item)}
                aria-current={currentPage === item ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={`min-h-10 min-w-10 rounded-lg text-xs ${currentPage === item ? 'bg-accent-soft font-bold text-nile-blue' : 'text-ink'}`}
              >
                {item}
              </button>
            ))}
            <AdminButton className="px-2 sm:px-3.5" onClick={() => goToPage(Math.min(pageCount, currentPage + 1))} disabled={currentPage >= pageCount}>
              Next
            </AdminButton>
          </nav>
        )}
      </div>
    </section>
  );
}
