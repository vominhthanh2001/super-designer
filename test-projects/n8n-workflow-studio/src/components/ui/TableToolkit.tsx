import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileJson, Upload, X } from 'lucide-react';
import { Button, ButtonActionState } from './Button';
import { copyTextSafely } from './CopyableValue';

export function useInlineActionState() {
  const [state, setState] = useState<ButtonActionState>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const flash = (next: 'success' | 'error') => {
    setState(next);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setState('idle'), next === 'success' ? 1200 : 1600);
  };

  return { state, setState, flash };
}

export function ColumnCopyButton({
  values,
  label,
}: {
  values: string[];
  label: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const onClick = async () => {
    const ok = await copyTextSafely(values.join('\n'));
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Sao chép cột ${label}`}
      title={`Copy cột ${label}`}
      className={[
        'inline-flex items-center justify-center p-1 rounded-sm bg-transparent border-0',
        'transition-[opacity,color] duration-150 ease-micro',
        copied
          ? 'text-ok opacity-100'
          : 'text-ink-subtle opacity-60 hover:opacity-100 hover:text-ink',
      ].join(' ')}
    >
      {copied ? (
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
      )}
    </button>
  );
}

export function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function rowsToTsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: { key: keyof T; header: string }[]
): string {
  const head = columns.map((c) => c.header).join('\t');
  const lines = rows.map((r) =>
    columns
      .map((c) => String(r[c.key] ?? '').replace(/[\t\r\n]+/g, ' '))
      .join('\t')
  );
  return [head, ...lines].join('\n');
}

export function rowsToCsvUtf8Bom<T extends Record<string, unknown>>(
  rows: T[],
  columns: { key: keyof T; header: string }[]
): string {
  const escape = (val: unknown) => {
    const s = String(val ?? '');
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const head = columns.map((c) => escape(c.header)).join(',');
  const lines = rows.map((r) => columns.map((c) => escape(r[c.key])).join(','));
  return '\uFEFF' + [head, ...lines].join('\r\n');
}

export interface TableToolkitBarProps {
  selectedCount: number;
  totalCount: number;
  onClearSelection: () => void;
  onCopyAllTsv: () => Promise<boolean>;
  onCopySelectedTsv: () => Promise<boolean>;
  onCopyAllJson: () => Promise<boolean>;
  onExportCsv: () => void;
  onExportWorkflowJson: () => void;
  onOpenImport: () => void;
}

export function TableToolkitBar({
  selectedCount,
  totalCount,
  onClearSelection,
  onCopyAllTsv,
  onCopySelectedTsv,
  onCopyAllJson,
  onExportCsv,
  onExportWorkflowJson,
  onOpenImport,
}: TableToolkitBarProps) {
  const copySelTsv = useInlineActionState();
  const copyTsv = useInlineActionState();
  const copyJson = useInlineActionState();
  const csvExp = useInlineActionState();
  const wfExp = useInlineActionState();

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-line bg-inset/50 shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        {selectedCount > 0 ? (
          <>
            <span className="text-xs font-medium text-ink tabular-nums whitespace-nowrap">
              Đã chọn {selectedCount}/{totalCount}
            </span>
            <Button
              size="compact"
              variant="secondary"
              icon={<Copy className="w-3.5 h-3.5" />}
              actionState={copySelTsv.state}
              onClick={async () => copySelTsv.flash((await onCopySelectedTsv()) ? 'success' : 'error')}
            >
              Copy TSV
            </Button>
            <Button
              size="compact"
              variant="ghost"
              icon={<X className="w-3.5 h-3.5" />}
              onClick={onClearSelection}
            >
              Bỏ chọn
            </Button>
          </>
        ) : (
          <span className="text-xs text-ink-muted tabular-nums whitespace-nowrap">
            {totalCount} lượt chạy · Shift+Click chọn nhiều
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          size="compact"
          variant="secondary"
          icon={<Copy className="w-3.5 h-3.5" />}
          actionState={copyTsv.state}
          onClick={async () => copyTsv.flash((await onCopyAllTsv()) ? 'success' : 'error')}
        >
          <span className="sm:hidden">TSV</span>
          <span className="hidden sm:inline">Copy bảng</span>
        </Button>
        <Button
          size="compact"
          variant="secondary"
          icon={<FileJson className="w-3.5 h-3.5" />}
          actionState={copyJson.state}
          onClick={async () => copyJson.flash((await onCopyAllJson()) ? 'success' : 'error')}
        >
          <span className="sm:hidden">JSON</span>
          <span className="hidden sm:inline">Copy JSON</span>
        </Button>
        <Button
          size="compact"
          variant="secondary"
          icon={<Download className="w-3.5 h-3.5" />}
          actionState={csvExp.state}
          onClick={() => {
            onExportCsv();
            csvExp.flash('success');
          }}
        >
          CSV
        </Button>
        <Button
          size="compact"
          variant="secondary"
          icon={<Download className="w-3.5 h-3.5" />}
          actionState={wfExp.state}
          onClick={() => {
            onExportWorkflowJson();
            wfExp.flash('success');
          }}
        >
          <span className="sm:hidden">WF</span>
          <span className="hidden sm:inline">Workflow JSON</span>
        </Button>
        <Button
          size="compact"
          variant="secondary"
          icon={<Upload className="w-3.5 h-3.5" />}
          onClick={onOpenImport}
        >
          Import
        </Button>
      </div>
    </div>
  );
}
