import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';
import { Button, type ButtonActionState } from './Button';
import { copyText } from './clipboard';

export interface DataExportColumn<T> {
  key: string;
  header: string;
  getValue: (row: T) => string;
}

export function buildTsv<T>(rows: T[], cols: DataExportColumn<T>[]): string {
  const head = cols.map((c) => c.header).join('\t');
  const body = rows.map((r) =>
    cols.map((c) => c.getValue(r).replace(/[\t\r\n]+/g, ' ')).join('\t')
  );
  return [head, ...body].join('\n');
}

export function buildCsv<T>(rows: T[], cols: DataExportColumn<T>[]): string {
  const esc = (v: string) => {
    const clean = v.replace(/"/g, '""');
    return /[",\n\r]/.test(clean) ? `"${clean}"` : clean;
  };
  const head = cols.map((c) => esc(c.header)).join(',');
  const body = rows.map((r) => cols.map((c) => esc(c.getValue(r))).join(','));
  return [head, ...body].join('\n');
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface ColumnCopyButtonProps {
  label: string;
  getText: () => string;
}

/**
 * Header copy icon (transparent hover, in-place Copy -> Check morph, zero toast).
 */
export const ColumnCopyButton: React.FC<ColumnCopyButtonProps> = ({ label, getText }) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyText(getText());
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Sao chép cột ${label}`}
      aria-label={`Sao chép cột ${label}`}
      className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center bg-transparent text-ink-muted opacity-50 transition-opacity duration-150 hover:text-ink hover:opacity-100"
    >
      {copied ? (
        <Check className="animate-icon-pop h-3 w-3 text-ok" aria-hidden="true" />
      ) : (
        <Copy className="h-3 w-3" aria-hidden="true" />
      )}
    </button>
  );
};

interface TableToolkitMenuProps<T> {
  rows: T[];
  columns: DataExportColumn<T>[];
  filePrefix: string;
  onOpenImport: () => void;
}

/**
 * Data copy/export/import controls with in-place Button actionState morph
 * (zero routine corner toast spam).
 */
export function TableToolkitMenu<T>({
  rows,
  columns,
  filePrefix,
  onOpenImport,
}: TableToolkitMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);
  const [dataState, setDataState] = useState<ButtonActionState>('idle');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const stateTimerRef = useRef<number | null>(null);

  const flashState = (next: ButtonActionState) => {
    setDataState(next);
    if (stateTimerRef.current !== null) window.clearTimeout(stateTimerRef.current);
    stateTimerRef.current = window.setTimeout(() => setDataState('idle'), 1200);
  };

  useEffect(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (open) {
      setMounted(true);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setEntered(true));
      });
      return () => window.cancelAnimationFrame(raf);
    } else if (mounted) {
      setEntered(false);
      timerRef.current = window.setTimeout(() => setMounted(false), 155);
    }
  }, [open, mounted]);

  useEffect(() => {
    return () => {
      if (stateTimerRef.current !== null) window.clearTimeout(stateTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleCopyTsv = async () => {
    setOpen(false);
    const ok = await copyText(buildTsv(rows, columns));
    flashState(ok ? 'success' : 'error');
  };

  const handleCopyJson = async () => {
    setOpen(false);
    const jsonRows = rows.map((r) =>
      Object.fromEntries(columns.map((c) => [c.key, c.getValue(r)]))
    );
    const ok = await copyText(JSON.stringify(jsonRows, null, 2));
    flashState(ok ? 'success' : 'error');
  };

  const handleExportCsv = () => {
    setOpen(false);
    setDataState('loading');
    downloadTextFile(
      `${filePrefix}-${rows.length}ns.csv`,
      `\uFEFF${buildCsv(rows, columns)}`,
      'text/csv;charset=utf-8;'
    );
    window.setTimeout(() => flashState('success'), 220);
  };

  const handleExportJson = () => {
    setOpen(false);
    setDataState('loading');
    const jsonRows = rows.map((r) =>
      Object.fromEntries(columns.map((c) => [c.key, c.getValue(r)]))
    );
    downloadTextFile(
      `${filePrefix}-${rows.length}ns.json`,
      JSON.stringify(jsonRows, null, 2),
      'application/json;charset=utf-8;'
    );
    window.setTimeout(() => flashState('success'), 220);
  };

  return (
    <div className="flex items-center gap-2">
      <div ref={rootRef} className="relative">
        <Button
          variant="secondary"
          size="sm"
          actionState={dataState}
          leadingIcon={<Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          Dữ liệu
        </Button>

        {mounted && (
          <div
            data-popover=""
            data-state={entered ? 'open' : 'closed'}
            className="popover-panel absolute right-0 top-[calc(100%+6px)] z-30 w-56 rounded-card border border-line-strong bg-surface p-1.5 shadow-popover"
          >
            <p className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-ink-muted">
              Sao chép toàn bảng ({rows.length})
            </p>
            <button
              type="button"
              onClick={handleCopyTsv}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs leading-[1.4] text-ink hover:bg-subtle sm:min-h-[34px]"
            >
              <Copy className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              Copy TSV (Excel / Sheets)
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs leading-[1.4] text-ink hover:bg-subtle sm:min-h-[34px]"
            >
              <Copy className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              Copy JSON
            </button>
            <div className="my-1 border-t border-line" />
            <p className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-ink-muted">
              Xuất tệp
            </p>
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs leading-[1.4] text-ink hover:bg-subtle sm:min-h-[34px]"
            >
              <Download className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              Xuất CSV (UTF-8 BOM)
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs leading-[1.4] text-ink hover:bg-subtle sm:min-h-[34px]"
            >
              <Download className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              Xuất JSON
            </button>
          </div>
        )}
      </div>

      <Button
        variant="secondary"
        size="sm"
        leadingIcon={<Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
        onClick={onOpenImport}
      >
        Nhập
      </Button>
    </div>
  );
}
