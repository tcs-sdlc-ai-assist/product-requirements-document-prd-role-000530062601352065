import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { SearchIcon, AlertCircleIcon, FileTextIcon } from '../icons/index.jsx';

/* ── Skeleton row for loading state ── */
function SkeletonRow({ colCount }) {
  return (
    <tr>
      {Array.from({ length: colCount }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 rounded bg-surface-raised motion-safe:animate-pulse" />
        </td>
      ))}
    </tr>
  );
}

SkeletonRow.propTypes = {
  colCount: PropTypes.number.isRequired,
};

/* ── Inline search ── */
function TableSearch({ value, onChange, placeholder }) {
  const [localValue, setLocalValue] = useState(value);
  const timerRef = useRef(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  function handleChange(e) {
    const next = e.target.value;
    setLocalValue(next);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      onChange(next);
    }, 300);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <div className="relative">
      <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-muted" />
      <input
        type="text"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full max-w-xs pl-9 pr-3 py-2 text-sm border border-border rounded-md bg-surface text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-ring transition-shadow duration-150 ease-out"
        aria-label={placeholder}
      />
    </div>
  );
}

TableSearch.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string.isRequired,
};

/* ── Sort indicator ── */
function SortIndicator({ direction }) {
  if (!direction) return null;

  return (
    <span className="ml-1 inline-block text-foreground-muted" aria-hidden="true">
      {direction === 'ascending' ? '↑' : '↓'}
    </span>
  );
}

SortIndicator.propTypes = {
  direction: PropTypes.oneOf(['ascending', 'descending']),
};

/* ── DataTable ── */
export function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No data available',
  emptyIcon,
  searchable = false,
  searchPlaceholder = 'Search...',
  pageSize = 10,
  onRowAction,
  actions,
  error,
  onRetry,
  className = '',
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDirection, setSortDirection] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  /* Reset page when search changes */
  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
    setCurrentPage(1);
  }, []);

  /* Toggle sort */
  const handleSort = useCallback(
    (key) => {
      if (sortKey === key) {
        if (sortDirection === 'ascending') {
          setSortDirection('descending');
        } else {
          setSortKey(null);
          setSortDirection(null);
        }
      } else {
        setSortKey(key);
        setSortDirection('ascending');
      }
      setCurrentPage(1);
    },
    [sortKey, sortDirection]
  );

  /* Filter data by search */
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;

    const lower = searchTerm.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = row[col.key];
        return typeof val === 'string' && val.toLowerCase().includes(lower);
      })
    );
  }, [data, searchTerm, columns]);

  /* Sort filtered data */
  const sortedData = useMemo(() => {
    if (!sortKey || !sortDirection) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];

      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let comparison = 0;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        comparison = aVal.localeCompare(bVal);
      } else {
        comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      }

      return sortDirection === 'ascending' ? comparison : -comparison;
    });
  }, [filteredData, sortKey, sortDirection]);

  /* Paginate */
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, sortedData.length);
  const pageData = sortedData.slice(startIndex, endIndex);

  /* Reset page if out of bounds */
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const hasActions = Array.isArray(actions) && actions.length > 0;
  const totalColCount = columns.length + (hasActions ? 1 : 0);

  /* ── Error state ── */
  if (error) {
    return (
      <div className={clsx('border border-border rounded-md bg-surface', className)}>
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <AlertCircleIcon className="h-10 w-10 text-foreground-muted mb-4" />
          <p className="text-sm text-foreground-muted mb-4">
            Something went wrong loading the data.
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-primary-600 text-white hover:bg-primary-700 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('border border-border rounded-md bg-surface', className)}>
      {/* Search bar */}
      {searchable && (
        <div className="px-4 py-3 border-b border-border">
          <TableSearch
            value={searchTerm}
            onChange={handleSearch}
            placeholder={searchPlaceholder}
          />
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const ariaSort = isSorted ? sortDirection : 'none';

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={col.sortable ? ariaSort : undefined}
                    className={clsx(
                      'px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-foreground-muted',
                      col.sortable && 'cursor-pointer select-none hover:text-foreground'
                    )}
                    onClick={col.sortable ? () => handleSort(col.key) : undefined}
                  >
                    <span className="inline-flex items-center">
                      {col.label}
                      {col.sortable && isSorted && (
                        <SortIndicator direction={sortDirection} />
                      )}
                    </span>
                  </th>
                );
              })}
              {hasActions && (
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-foreground-muted"
                >
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {/* Loading skeleton */}
            {loading &&
              Array.from({ length: 6 }).map((_, i) => (
                <SkeletonRow key={`skeleton-${i}`} colCount={totalColCount} />
              ))}

            {/* Data rows */}
            {!loading &&
              pageData.length > 0 &&
              pageData.map((row, rowIndex) => (
                <tr
                  key={row.id ?? rowIndex}
                  className="border-b border-border last:border-b-0 hover:bg-surface-raised transition-colors duration-150 ease-out"
                  onClick={onRowAction ? () => onRowAction(row) : undefined}
                  style={onRowAction ? { cursor: 'pointer' } : undefined}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-foreground">
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
                  {hasActions && (
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {actions.map((action, actionIndex) => {
                          const actionVariants = {
                            primary:
                              'text-primary-600 hover:text-primary-700',
                            danger:
                              'text-error hover:text-red-700',
                            ghost:
                              'text-foreground-muted hover:text-foreground',
                          };

                          return (
                            <button
                              key={actionIndex}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                action.onClick(row);
                              }}
                              className={clsx(
                                'text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded px-1',
                                actionVariants[action.variant] || actionVariants.ghost
                              )}
                            >
                              {action.label}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  )}
                </tr>
              ))}

            {/* Empty: no data at all */}
            {!loading && data.length === 0 && (
              <tr>
                <td colSpan={totalColCount} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center">
                    {emptyIcon ? (
                      <div className="mb-4 text-foreground-muted">{emptyIcon}</div>
                    ) : (
                      <FileTextIcon className="h-10 w-10 text-foreground-muted mb-4" />
                    )}
                    <p className="text-sm text-foreground-muted">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            )}

            {/* Empty: filtered results empty */}
            {!loading && data.length > 0 && pageData.length === 0 && (
              <tr>
                <td colSpan={totalColCount} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center">
                    <SearchIcon className="h-10 w-10 text-foreground-muted mb-4" />
                    <p className="text-sm text-foreground-muted">
                      No results match your search
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination footer */}
      {!loading && sortedData.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
          <p className="text-sm text-foreground-muted">
            Showing {startIndex + 1}-{endIndex} of {sortedData.length}
          </p>

          {totalPages > 1 && (
            <nav aria-label="Table pagination" className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center justify-center h-8 px-3 text-sm rounded-md text-foreground-muted hover:bg-surface-raised disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 ease-out"
              >
                Prev
              </button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const page = i + 1;

                /* Show ellipsis for large page counts */
                if (totalPages > 7) {
                  if (
                    page !== 1 &&
                    page !== totalPages &&
                    Math.abs(page - currentPage) > 1
                  ) {
                    if (page === 2 && currentPage > 3) {
                      return (
                        <span
                          key={page}
                          className="inline-flex items-center justify-center h-8 w-8 text-sm text-foreground-muted"
                        >
                          &hellip;
                        </span>
                      );
                    }
                    if (page === totalPages - 1 && currentPage < totalPages - 2) {
                      return (
                        <span
                          key={page}
                          className="inline-flex items-center justify-center h-8 w-8 text-sm text-foreground-muted"
                        >
                          &hellip;
                        </span>
                      );
                    }
                    return null;
                  }
                }

                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    aria-current={page === currentPage ? 'page' : undefined}
                    className={clsx(
                      'inline-flex items-center justify-center h-8 w-8 rounded-md text-sm font-medium transition-colors duration-150 ease-out',
                      page === currentPage
                        ? 'bg-primary-600 text-white'
                        : 'text-foreground hover:bg-surface-raised'
                    )}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center justify-center h-8 px-3 text-sm rounded-md text-foreground-muted hover:bg-surface-raised disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 ease-out"
              >
                Next
              </button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}

DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      sortable: PropTypes.bool,
      render: PropTypes.func,
    })
  ).isRequired,
  data: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  emptyMessage: PropTypes.string,
  emptyIcon: PropTypes.element,
  searchable: PropTypes.bool,
  searchPlaceholder: PropTypes.string,
  pageSize: PropTypes.number,
  onRowAction: PropTypes.func,
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      onClick: PropTypes.func.isRequired,
      variant: PropTypes.oneOf(['primary', 'danger', 'ghost']),
    })
  ),
  error: PropTypes.bool,
  onRetry: PropTypes.func,
  className: PropTypes.string,
};
