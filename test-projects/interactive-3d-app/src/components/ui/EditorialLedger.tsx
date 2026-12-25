import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface LedgerColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'right';
  mono?: boolean;
  render: (row: T) => React.ReactNode;
}

export interface EditorialLedgerProps<T extends { id: string }> {
  rows: T[];
  columns: LedgerColumn<T>[];
  onRowClick?: (row: T) => void;
  ariaLabel: string;
}

/**
 * Calm domain-authentic hardware ledger for Experience surfaces.
 * Zero admin checkboxes, zero copy-column clutter, zero CSV/Excel import chrome.
 */
export function EditorialLedger<T extends { id: string }>({
  rows,
  columns,
  onRowClick,
  ariaLabel,
}: EditorialLedgerProps<T>) {
  return (
    <div className="overflow-x-auto border-y border-studio-border bg-studio-base">
      <table
        aria-label={ariaLabel}
        className="w-full min-w-[640px] border-collapse text-left text-xs tabular-nums"
      >
        <thead className="sticky top-0 z-10 bg-studio-panel">
          <tr className="border-b border-studio-border text-ink-muted">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-3 py-2.5 font-medium uppercase tracking-wider text-[11px] whitespace-nowrap ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.label}
              </th>
            ))}
            {onRowClick && (
              <th className="w-10 px-3 py-2.5 text-right font-medium uppercase tracking-wider text-[11px]">
                <span className="sr-only">Xem</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-studio-border/80">
          {rows.map((row) => (
            <tr
              key={row.id}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={
                onRowClick
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onRowClick(row);
                      }
                    }
                  : undefined
              }
              className={`group transition-colors duration-150 ease-micro ${
                onRowClick
                  ? 'cursor-pointer hover:bg-studio-elevated/70 focus-visible:bg-studio-elevated/70 focus-visible:outline-none'
                  : ''
              }`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-3 py-3 leading-[1.45] whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  } ${col.mono ? 'font-mono' : ''}`}
                >
                  {col.render(row)}
                </td>
              ))}
              {onRowClick && (
                <td className="px-3 py-3 text-right">
                  <ArrowUpRight
                    className="ml-auto h-3.5 w-3.5 text-ink-muted opacity-50 transition-[transform,opacity] duration-150 ease-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
