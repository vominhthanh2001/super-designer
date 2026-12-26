import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Columns3,
  Copy,
  Download,
  FileJson,
  FileSpreadsheet,
  Lock,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { PatientRecord, TriageStatus } from '../../types/clinical';
import { Button, useActionMorph } from './Button';
import { Combobox, ComboboxOption } from './Combobox';
import { CopyableValue, copyTextSafely } from './CopyableValue';
import { Input } from './Input';
import { StatusBadge, StatusTone } from './StatusBadge';

export interface DataTableColumnDef {
  id: string;
  label: string;
  align?: 'left' | 'right';
  defaultVisible: boolean;
  copyable?: boolean;
  extractText: (row: PatientRecord) => string;
}

export const STATUS_META: Record<TriageStatus, { label: string; tone: StatusTone }> = {
  critical: { label: 'Urgent', tone: 'critical' },
  waiting_lab: { label: 'Lab Ready', tone: 'warn' },
  in_exam: { label: 'In Exam', tone: 'ok' },
  waiting: { label: 'Waiting', tone: 'neutral' },
  stable: { label: 'Stable', tone: 'ok' },
};

const ALL_COLUMNS: DataTableColumnDef[] = [
  {
    id: 'department',
    label: 'Department',
    align: 'left',
    defaultVisible: true,
    copyable: true,
    extractText: (r) => `${r.department} — ${r.chiefComplaint}`,
  },
  {
    id: 'vitals',
    label: 'Vitals',
    align: 'right',
    defaultVisible: true,
    copyable: true,
    extractText: (r) =>
      `SpO2 ${r.vitals.spo2}% · BP ${r.vitals.bpSystolic}/${r.vitals.bpDiastolic} · ${r.vitals.heartRate} bpm`,
  },
  {
    id: 'status',
    label: 'Status',
    align: 'left',
    defaultVisible: true,
    copyable: true,
    extractText: (r) => STATUS_META[r.status].label,
  },
  {
    id: 'wait',
    label: 'Wait',
    align: 'right',
    defaultVisible: true,
    copyable: true,
    extractText: (r) => `${r.waitMinutes} min`,
  },
  {
    id: 'bloodType',
    label: 'Blood Type',
    align: 'left',
    defaultVisible: false,
    copyable: true,
    extractText: (r) => r.bloodType,
  },
  {
    id: 'insurance',
    label: 'Insurance ID',
    align: 'left',
    defaultVisible: false,
    copyable: true,
    extractText: (r) => r.insuranceId,
  },
  {
    id: 'doctor',
    label: 'Attending',
    align: 'left',
    defaultVisible: false,
    copyable: true,
    extractText: (r) => r.doctor,
  },
];

const STATUS_FILTER_OPTIONS: ComboboxOption<'all' | TriageStatus>[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'critical', label: 'Urgent', dotClass: 'bg-status-badDot' },
  { value: 'waiting_lab', label: 'Lab Ready', dotClass: 'bg-status-warnDot' },
  { value: 'in_exam', label: 'In Exam', dotClass: 'bg-status-okDot' },
  { value: 'waiting', label: 'Waiting', dotClass: 'bg-status-neutralDot' },
  { value: 'stable', label: 'Stable', dotClass: 'bg-status-okDot' },
];

const PAGE_SIZE_OPTIONS: ComboboxOption<string>[] = [
  { value: '10', label: '10 rows' },
  { value: '25', label: '25 rows' },
  { value: '50', label: '50 rows' },
];

function getInitials(name: string): string {
  const clean = name.split('—')[0].trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function useAnimatedPopover(open: boolean) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 160);
    return () => window.clearTimeout(timer);
  }, [open]);

  return { mounted, visible };
}

interface DataTableProps {
  rows: PatientRecord[];
  search: string;
  onSearchChange: (val: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  statusFilter: 'all' | TriageStatus;
  onStatusFilterChange: (val: 'all' | TriageStatus) => void;
  hourFilter?: number | null;
  onClearHourFilter?: () => void;
  highlightedRowIds?: Set<string>;
  selectedPatientId: string | null;
  onSelectPatient: (patient: PatientRecord) => void;
  onOpenIntake: () => void;
  onOpenImport: () => void;
  onBulkMarkStable: (ids: string[]) => void;
  readOnly: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({
  rows,
  search,
  onSearchChange,
  searchInputRef,
  statusFilter,
  onStatusFilterChange,
  hourFilter = null,
  onClearHourFilter,
  highlightedRowIds,
  selectedPatientId,
  onSelectPatient,
  onOpenIntake,
  onOpenImport,
  onBulkMarkStable,
  readOnly,
}) => {
  const [visibleCols, setVisibleCols] = useState<string[]>(() =>
    ALL_COLUMNS.filter((c) => c.defaultVisible).map((c) => c.id)
  );
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<string>('10');
  const [displayMenuOpen, setDisplayMenuOpen] = useState(false);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);
  const [copiedColId, setCopiedColId] = useState<string | null>(null);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [doneDataAction, setDoneDataAction] = useState<string | null>(null);

  const lastCheckedIndexRef = useRef<number | null>(null);
  const displayMenuRef = useRef<HTMLDivElement>(null);
  const dataMenuRef = useRef<HTMLDivElement>(null);

  const displayPop = useAnimatedPopover(displayMenuOpen);
  const dataPop = useAnimatedPopover(dataMenuOpen);
  const dataMenuMorph = useActionMorph();
  const bulkCopyMorph = useActionMorph();

  const numericPageSize = Number(pageSize) || 10;
  const totalPages = Math.max(1, Math.ceil(rows.length / numericPageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * numericPageSize;
    return rows.slice(start, start + numericPageSize);
  }, [rows, safePage, numericPageSize]);

  const activeColumns = useMemo(
    () => ALL_COLUMNS.filter((c) => visibleCols.includes(c.id)),
    [visibleCols]
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, hourFilter, pageSize]);

  useEffect(() => {
    const existing = new Set(rows.map((r) => r.id));
    setSelectedIds((prev) => {
      let changed = false;
      const next = new Set<string>();
      prev.forEach((id) => {
        if (existing.has(id)) next.add(id);
        else changed = true;
      });
      return changed ? next : prev;
    });
  }, [rows]);

  useEffect(() => {
    if (!displayMenuOpen && !dataMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (displayMenuOpen && !displayMenuRef.current?.contains(target)) {
        setDisplayMenuOpen(false);
      }
      if (dataMenuOpen && !dataMenuRef.current?.contains(target)) {
        setDataMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setDisplayMenuOpen(false);
        setDataMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [displayMenuOpen, dataMenuOpen]);

  const toggleColumn = useCallback((colId: string) => {
    setVisibleCols((prev) =>
      prev.includes(colId) ? prev.filter((id) => id !== colId) : [...prev, colId]
    );
  }, []);

  const allPageSelected =
    paginatedRows.length > 0 && paginatedRows.every((r) => selectedIds.has(r.id));

  const toggleSelectPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        paginatedRows.forEach((r) => next.delete(r.id));
      } else {
        paginatedRows.forEach((r) => next.add(r.id));
      }
      return next;
    });
  };

  const toggleSelectRow = (rowIndex: number, id: string, shiftKey: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (shiftKey && lastCheckedIndexRef.current !== null) {
        const start = Math.min(lastCheckedIndexRef.current, rowIndex);
        const end = Math.max(lastCheckedIndexRef.current, rowIndex);
        for (let i = start; i <= end; i += 1) {
          const item = paginatedRows[i];
          if (item) next.add(item.id);
        }
      } else if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      lastCheckedIndexRef.current = rowIndex;
      return next;
    });
  };

  const buildTsv = useCallback(
    (targetRows: PatientRecord[]) => {
      const headers = ['MRN', 'Patient', ...activeColumns.map((c) => c.label)];
      const body = targetRows.map((r) =>
        [r.id, r.fullName, ...activeColumns.map((c) => c.extractText(r))].join('\t')
      );
      return [headers.join('\t'), ...body].join('\n');
    },
    [activeColumns]
  );

  const buildCsv = useCallback(
    (targetRows: PatientRecord[]) => {
      const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
      const headers = ['MRN', 'Patient', ...activeColumns.map((c) => c.label)].map(escape);
      const body = targetRows.map((r) =>
        [r.id, r.fullName, ...activeColumns.map((c) => c.extractText(r))].map(escape).join(',')
      );
      return `\uFEFF${[headers.join(','), ...body].join('\r\n')}`;
    },
    [activeColumns]
  );

  const copyColumn = useCallback(
    (colId: string, extractor: (r: PatientRecord) => string) => {
      const text = rows.map(extractor).join('\n');
      copyTextSafely(text);
      setCopiedColId(colId);
      window.setTimeout(() => {
        setCopiedColId((cur) => (cur === colId ? null : cur));
      }, 1200);
    },
    [rows]
  );

  const copySingleRow = useCallback(
    (e: React.MouseEvent, row: PatientRecord) => {
      e.stopPropagation();
      copyTextSafely(buildTsv([row]));
      setCopiedRowId(row.id);
      window.setTimeout(() => {
        setCopiedRowId((cur) => (cur === row.id ? null : cur));
      }, 1200);
    },
    [buildTsv]
  );

  const runDataAction = useCallback(
    (actionId: string, fn: () => void) => {
      setDoneDataAction(actionId);
      dataMenuMorph.trigger(() => {
        fn();
      }, 180);
      window.setTimeout(() => {
        setDoneDataAction((cur) => (cur === actionId ? null : cur));
        setDataMenuOpen(false);
      }, 650);
    },
    [dataMenuMorph]
  );

  const selectedRows = useMemo(
    () => rows.filter((r) => selectedIds.has(r.id)),
    [rows, selectedIds]
  );

  const rowPadY = density === 'compact' ? 'py-2' : 'py-3';

  return (
    <div className="rounded-[10px] border border-line-card bg-surface shadow-card">
      {/* Calm Desktop Toolbar: Search + Status + Display + Export / Import + Primary CTA */}
      <div className="flex flex-wrap min-[1360px]:flex-nowrap items-center justify-between gap-2 border-b border-line px-3 py-2.5">
        <div className="flex flex-1 min-w-0 flex-wrap sm:flex-nowrap items-center gap-2">
          <Input
            ref={searchInputRef}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search patient or MRN..."
            aria-label="Search patient queue"
            wrapperClassName="w-full sm:min-w-[216px] sm:flex-1 sm:max-w-[260px]"
            leadingIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
            trailingHint={
              !search ? (
                <kbd className="hidden sm:inline-block rounded-[4px] border border-line bg-canvas px-1.5 py-0.5 tabular-mono text-[10px] text-ink-muted">
                  Ctrl K
                </kbd>
              ) : undefined
            }
          />
          <Combobox
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS}
            onChange={onStatusFilterChange}
            ariaLabel="Filter by triage status"
            className="w-full sm:w-[152px] shrink-0"
          />
        </div>

        <div className="flex w-full sm:w-auto flex-wrap items-center gap-1.5 min-[1360px]:shrink-0">
          {/* Grouped Display Menu (Columns + Row Density) */}
          <div ref={displayMenuRef} className="relative">
            <Button
              variant="secondary"
              aria-expanded={displayMenuOpen}
              onClick={() => {
                setDataMenuOpen(false);
                setDisplayMenuOpen((prev) => !prev);
              }}
              icon={<Columns3 className="h-4 w-4" strokeWidth={1.5} />}
            >
              Display
            </Button>
            {displayPop.mounted && (
              <div
                data-popover="true"
                className={`combobox-menu-panel absolute left-0 sm:left-auto sm:right-0 top-full z-40 mt-1.5 w-[236px] origin-top rounded-[8px] border border-line-strong bg-surface p-2 shadow-popover ${
                  displayPop.visible
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 -translate-y-1 scale-[0.98] pointer-events-none'
                }`}
              >
                <div className="px-1.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Row Density
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-[6px] bg-band p-0.5 mb-2">
                  <button
                    type="button"
                    onClick={() => setDensity('comfortable')}
                    className={`min-h-[44px] sm:min-h-[30px] rounded-[4px] px-2 py-1 text-xs font-medium leading-[1.4] transition-colors ${
                      density === 'comfortable'
                        ? 'bg-surface text-ink-primary shadow-[0_1px_2px_rgba(19,26,24,0.08)]'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    Comfortable
                  </button>
                  <button
                    type="button"
                    onClick={() => setDensity('compact')}
                    className={`min-h-[44px] sm:min-h-[30px] rounded-[4px] px-2 py-1 text-xs font-medium leading-[1.4] transition-colors ${
                      density === 'compact'
                        ? 'bg-surface text-ink-primary shadow-[0_1px_2px_rgba(19,26,24,0.08)]'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    Compact
                  </button>
                </div>

                <div className="border-t border-line pt-2 px-1.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Visible Columns ({activeColumns.length + 2})
                </div>
                <div className="space-y-0.5">
                  {ALL_COLUMNS.map((col) => {
                    const checked = visibleCols.includes(col.id);
                    return (
                      <label
                        key={col.id}
                        className="flex min-h-[44px] sm:min-h-[34px] cursor-pointer items-center justify-between gap-2 rounded-[5px] px-2 py-1 text-xs font-medium text-ink-primary hover:bg-subtle"
                      >
                        <span>{col.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleColumn(col.id)}
                          className="h-4 w-4 accent-[#0F6E65]"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Grouped Export / Copy / Import Menu */}
          <div ref={dataMenuRef} className="relative">
            <Button
              variant="secondary"
              aria-expanded={dataMenuOpen}
              actionState={dataMenuMorph.state}
              onClick={() => {
                setDisplayMenuOpen(false);
                setDataMenuOpen((prev) => !prev);
              }}
              icon={<Download className="h-4 w-4" strokeWidth={1.5} />}
            >
              <span className="inline-flex items-center gap-1">
                <span>Export / Import</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-150 ${
                    dataMenuOpen ? 'rotate-180' : 'rotate-0'
                  }`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
            </Button>

            {dataPop.mounted && (
              <div
                data-popover="true"
                className={`combobox-menu-panel absolute right-0 top-full z-40 mt-1.5 w-[244px] origin-top rounded-[8px] border border-line-strong bg-surface p-1.5 shadow-popover ${
                  dataPop.visible
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 -translate-y-1 scale-[0.98] pointer-events-none'
                }`}
              >
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Copy Table ({rows.length} rows)
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runDataAction('copy-tsv', () => copyTextSafely(buildTsv(rows)))
                  }
                  className="flex min-h-[44px] sm:min-h-[34px] w-full items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs font-medium leading-[1.4] text-ink-primary hover:bg-subtle"
                >
                  <span className="inline-flex items-center gap-2">
                    {doneDataAction === 'copy-tsv' ? (
                      <Check className="h-3.5 w-3.5 text-clinical" strokeWidth={1.75} />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} />
                    )}
                    <span>Copy TSV (for Excel)</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runDataAction('copy-json', () => copyTextSafely(JSON.stringify(rows, null, 2)))
                  }
                  className="flex min-h-[44px] sm:min-h-[34px] w-full items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs font-medium leading-[1.4] text-ink-primary hover:bg-subtle"
                >
                  <span className="inline-flex items-center gap-2">
                    {doneDataAction === 'copy-json' ? (
                      <Check className="h-3.5 w-3.5 text-clinical" strokeWidth={1.75} />
                    ) : (
                      <FileJson className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} />
                    )}
                    <span>Copy JSON Array</span>
                  </span>
                </button>

                <div className="my-1 border-t border-line" />
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Data Files
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runDataAction('exp-csv', () =>
                      downloadFile(
                        'alder-clinical-queue.csv',
                        buildCsv(rows),
                        'text/csv;charset=utf-8;'
                      )
                    )
                  }
                  className="flex min-h-[44px] sm:min-h-[34px] w-full items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs font-medium leading-[1.4] text-ink-primary hover:bg-subtle"
                >
                  <span className="inline-flex items-center gap-2">
                    {doneDataAction === 'exp-csv' ? (
                      <Check className="h-3.5 w-3.5 text-clinical" strokeWidth={1.75} />
                    ) : (
                      <FileSpreadsheet className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} />
                    )}
                    <span>Export CSV (UTF-8 Excel)</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runDataAction('exp-json', () =>
                      downloadFile(
                        'alder-clinical-queue.json',
                        JSON.stringify(rows, null, 2),
                        'application/json;charset=utf-8;'
                      )
                    )
                  }
                  className="flex min-h-[44px] sm:min-h-[34px] w-full items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs font-medium leading-[1.4] text-ink-primary hover:bg-subtle"
                >
                  <span className="inline-flex items-center gap-2">
                    {doneDataAction === 'exp-json' ? (
                      <Check className="h-3.5 w-3.5 text-clinical" strokeWidth={1.75} />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} />
                    )}
                    <span>Export JSON File</span>
                  </span>
                </button>

                <div className="my-1 border-t border-line" />
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => {
                    setDataMenuOpen(false);
                    onOpenImport();
                  }}
                  className="flex min-h-[44px] sm:min-h-[34px] w-full items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs font-medium leading-[1.4] text-clinical-ink hover:bg-clinical-soft/70 disabled:opacity-50"
                >
                  <span className="inline-flex items-center gap-2">
                    {readOnly ? (
                      <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
                    ) : (
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                    <span>Import CSV / Excel / JSON...</span>
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* 1 Primary Workspace CTA */}
          <Button
            variant="primary"
            disabled={readOnly}
            onClick={onOpenIntake}
            icon={readOnly ? <Lock className="h-3.5 w-3.5" strokeWidth={1.5} /> : undefined}
          >
            + Admit
          </Button>
        </div>
      </div>

      {/* Active Chart Cross-Filter Indicator */}
      {hourFilter !== null && onClearHourFilter && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-clinical-border bg-clinical-soft/45 px-3 py-1.5 text-xs">
          <span className="inline-flex items-center gap-2 font-medium text-clinical-ink">
            <span className="h-2 w-2 rounded-full bg-clinical" aria-hidden="true" />
            <span>
              Chart cross-filter:{' '}
              <strong className="tabular-mono">
                {String(hourFilter).padStart(2, '0')}:00–{String(hourFilter).padStart(2, '0')}:59
              </strong>{' '}
              arrivals ({rows.length} {rows.length === 1 ? 'patient' : 'patients'})
            </span>
          </span>
          <button
            type="button"
            onClick={onClearHourFilter}
            className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[28px] sm:min-w-0 items-center justify-center gap-1 rounded-[5px] border border-clinical-border bg-surface px-2.5 py-0.5 text-xs font-medium text-clinical-ink transition-colors hover:bg-clinical-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
          >
            <span>Clear hour</span>
            <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Desktop Table (md+) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-20 bg-band text-xs font-semibold text-ink-secondary">
            <tr className="border-b border-line">
              <th className="sticky left-0 z-30 w-10 min-w-[40px] max-w-[40px] bg-band px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={toggleSelectPage}
                  aria-label="Select all rows on page"
                  className="h-4 w-4 accent-[#0F6E65]"
                />
              </th>
              <th className="group/th sticky left-10 z-30 min-w-[192px] max-w-[208px] bg-band px-2 py-2.5 shadow-[1px_0_0_rgba(17,24,22,0.08)]">
                <div className="flex items-center justify-between gap-1.5">
                  <span>Patient</span>
                  <button
                    type="button"
                    onClick={() => copyColumn('patient', (r) => `${r.id}\t${r.fullName}`)}
                    aria-label="Copy Patient column"
                    title="Copy Patient column"
                    className={`inline-flex h-6 w-6 items-center justify-center bg-transparent text-ink-muted transition-opacity duration-150 hover:text-ink-primary focus-visible:opacity-100 ${
                      copiedColId === 'patient'
                        ? 'opacity-100'
                        : 'opacity-0 group-hover/th:opacity-70 hover:!opacity-100'
                    }`}
                  >
                    {copiedColId === 'patient' ? (
                      <Check className="h-3.5 w-3.5 text-clinical" strokeWidth={1.75} />
                    ) : (
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </th>

              {activeColumns.map((col) => (
                <th
                  key={col.id}
                  className={`group/th whitespace-nowrap px-2.5 py-2.5 ${
                    col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                  }`}
                >
                  <div
                    className={`inline-flex items-center gap-1.5 ${
                      col.align === 'right' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <span>{col.label}</span>
                    {col.copyable && (
                      <button
                        type="button"
                        onClick={() => copyColumn(col.id, col.extractText)}
                        aria-label={`Copy ${col.label} column`}
                        title={`Copy ${col.label} column`}
                        className={`inline-flex h-6 w-6 items-center justify-center bg-transparent text-ink-muted transition-opacity duration-150 hover:text-ink-primary focus-visible:opacity-100 ${
                          copiedColId === col.id
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/th:opacity-70 hover:!opacity-100'
                        }`}
                      >
                        {copiedColId === col.id ? (
                          <Check className="h-3.5 w-3.5 text-clinical" strokeWidth={1.75} />
                        ) : (
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                      </button>
                    )}
                  </div>
                </th>
              ))}

              <th className="w-[68px] px-2.5 py-2.5 text-right">Chart</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {paginatedRows.map((row, rowIdx) => {
              const isChecked = selectedIds.has(row.id);
              const isActive = selectedPatientId === row.id;
              const isArrived = highlightedRowIds?.has(row.id) ?? false;
              const statusMeta = STATUS_META[row.status];
              const rowBg = isActive
                ? 'bg-clinical-soft/65'
                : isChecked
                  ? 'bg-subtle'
                  : 'bg-surface hover:bg-subtle/75';
              const stickyBg = isActive
                ? 'bg-[#EAF4F1]'
                : isChecked
                  ? 'bg-subtle'
                  : 'bg-surface group-hover:bg-[#F3F6F4]';

              return (
                <tr
                  key={row.id}
                  onClick={() => onSelectPatient(row)}
                  className={`group cursor-pointer transition-colors duration-100 ${rowBg}`}
                >
                  <td
                    onClick={(e) => e.stopPropagation()}
                    className={`sticky left-0 z-10 w-10 min-w-[40px] max-w-[40px] px-3 ${rowPadY} ${stickyBg}`}
                  >
                    {isArrived && (
                      <span
                        aria-hidden="true"
                        className="row-arrival-flash pointer-events-none absolute inset-0 border-l-2 border-clinical bg-clinical-soft/90"
                      />
                    )}
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      onClick={(e) => toggleSelectRow(rowIdx, row.id, e.shiftKey)}
                      aria-label={`Select ${row.fullName}`}
                      className="relative h-4 w-4 accent-[#0F6E65]"
                    />
                  </td>

                  <td
                    className={`sticky left-10 z-10 max-w-[208px] px-2 ${rowPadY} shadow-[1px_0_0_rgba(17,24,22,0.08)] ${stickyBg}`}
                  >
                    {isArrived && (
                      <span
                        aria-hidden="true"
                        className="row-arrival-flash pointer-events-none absolute inset-0 bg-clinical-soft/85"
                      />
                    )}
                    <div className="relative flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border text-xs font-semibold tabular-mono ${
                          row.status === 'critical'
                            ? 'border-status-badBorder bg-status-badBg text-status-badInk'
                            : row.hasAvatar
                              ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                              : 'border-line bg-band text-ink-secondary'
                        }`}
                        aria-hidden="true"
                      >
                        {getInitials(row.fullName)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-ink-primary leading-[1.4] truncate">
                          {row.fullName}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-ink-muted leading-[1.4] whitespace-nowrap">
                          <CopyableValue
                            value={row.id}
                            label={`Copy MRN ${row.id}`}
                            revealOnGroupHover
                            className="text-xs text-ink-secondary shrink-0"
                          />
                          <span>·</span>
                          <span className="tabular-nums shrink-0">
                            {row.age}y · {row.gender === 'Female' ? 'F' : 'M'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {activeColumns.map((col) => {
                    const flashOverlay = isArrived ? (
                      <span
                        aria-hidden="true"
                        className="row-arrival-flash pointer-events-none absolute inset-0 bg-clinical-soft/75"
                      />
                    ) : null;
                    if (col.id === 'department') {
                      return (
                        <td key={col.id} className={`relative max-w-[180px] px-2.5 ${rowPadY}`}>
                          {flashOverlay}
                          <div className="relative font-medium text-ink-primary leading-[1.4] truncate">
                            {row.department}
                          </div>
                          <div className="relative text-xs text-ink-muted leading-[1.4] truncate">
                            {row.chiefComplaint}
                          </div>
                        </td>
                      );
                    }
                    if (col.id === 'vitals') {
                      const vitalAlert =
                        row.vitals.spo2 < 95 || row.vitals.bpSystolic >= 150;
                      const highTemp = row.vitals.tempC >= 38.5;
                      return (
                        <td
                          key={col.id}
                          className={`relative whitespace-nowrap px-2.5 ${rowPadY} text-right tabular-mono`}
                        >
                          {flashOverlay}
                          <div
                            className={`relative text-[13px] leading-[1.4] ${
                              vitalAlert
                                ? 'text-status-badInk font-semibold'
                                : 'text-ink-primary font-medium'
                            }`}
                          >
                            {row.vitals.spo2}% · {row.vitals.heartRate} bpm
                          </div>
                          <div
                            className={`relative text-xs leading-[1.4] ${
                              highTemp ? 'text-status-warnInk font-medium' : 'text-ink-muted'
                            }`}
                          >
                            {row.vitals.bpSystolic}/{row.vitals.bpDiastolic}
                            {highTemp ? ` · ${row.vitals.tempC.toFixed(1)}°C` : ' mmHg'}
                          </div>
                        </td>
                      );
                    }
                    if (col.id === 'status') {
                      return (
                        <td key={col.id} className={`relative whitespace-nowrap px-2.5 ${rowPadY}`}>
                          {flashOverlay}
                          <span className="relative">
                            <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
                          </span>
                        </td>
                      );
                    }
                    if (col.id === 'wait') {
                      const overSla = row.waitMinutes > 15 && row.status !== 'stable';
                      return (
                        <td
                          key={col.id}
                          className={`relative whitespace-nowrap px-2.5 ${rowPadY} text-right tabular-mono`}
                        >
                          {flashOverlay}
                          <div
                            className={`relative inline-flex items-center justify-end gap-1.5 text-[13px] font-medium leading-[1.4] ${
                              overSla ? 'text-status-warnInk' : 'text-ink-primary'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                overSla
                                  ? 'bg-status-warnDot'
                                  : row.status === 'stable'
                                    ? 'bg-status-okDot'
                                    : 'bg-clinical'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{row.waitMinutes} min</span>
                          </div>
                          <div className="relative text-xs text-ink-muted leading-[1.4]">
                            In {row.arrivalTime}
                          </div>
                        </td>
                      );
                    }
                    if (col.id === 'bloodType') {
                      return (
                        <td
                          key={col.id}
                          className={`relative whitespace-nowrap px-3 ${rowPadY} tabular-mono font-medium text-ink-primary`}
                        >
                          {flashOverlay}
                          <span className="relative">{row.bloodType}</span>
                        </td>
                      );
                    }
                    if (col.id === 'insurance') {
                      return (
                        <td
                          key={col.id}
                          className={`relative whitespace-nowrap px-3 ${rowPadY} tabular-mono text-xs text-ink-secondary`}
                        >
                          {flashOverlay}
                          <span className="relative">{row.insuranceId}</span>
                        </td>
                      );
                    }
                    return (
                      <td
                        key={col.id}
                        className={`relative whitespace-nowrap px-3 ${rowPadY} text-xs text-ink-secondary`}
                      >
                        {flashOverlay}
                        <span className="relative">{row.doctor}</span>
                      </td>
                    );
                  })}

                  <td
                    onClick={(e) => e.stopPropagation()}
                    className={`relative whitespace-nowrap px-2.5 ${rowPadY} text-right`}
                  >
                    {isArrived && (
                      <span
                        aria-hidden="true"
                        className="row-arrival-flash pointer-events-none absolute inset-0 bg-clinical-soft/75"
                      />
                    )}
                    <div className="relative inline-flex items-center justify-end gap-0.5">
                      <button
                        type="button"
                        onClick={(e) => copySingleRow(e, row)}
                        aria-label={`Copy row ${row.id}`}
                        title="Copy row (TSV)"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-[5px] text-ink-muted transition-opacity duration-150 hover:text-ink-primary focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35 ${
                          copiedRowId === row.id
                            ? 'opacity-100'
                            : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {copiedRowId === row.id ? (
                          <Check className="h-3.5 w-3.5 text-clinical" strokeWidth={1.75} />
                        ) : (
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPatient(row)}
                        aria-label={`Open chart for ${row.fullName}`}
                        title="Open chart"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] text-ink-muted hover:text-clinical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
                      >
                        <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Lossless Mobile Stacked Cards (< md, 375x812 clean, >= 44px touch targets) */}
      <div className="divide-y divide-line md:hidden">
        {paginatedRows.map((row) => {
          const statusMeta = STATUS_META[row.status];
          const isArrived = highlightedRowIds?.has(row.id) ?? false;
          const vitalAlert = row.vitals.spo2 < 95 || row.vitals.bpSystolic >= 150;
          const overSla = row.waitMinutes > 15 && row.status !== 'stable';

          return (
            <button
              key={row.id}
              type="button"
              onClick={() => onSelectPatient(row)}
              className={`relative flex min-h-[88px] w-full flex-col gap-2 px-3.5 py-3 text-left transition-colors active:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-clinical/35 ${
                selectedPatientId === row.id ? 'bg-clinical-soft/55' : 'bg-surface'
              }`}
            >
              {isArrived && (
                <span
                  aria-hidden="true"
                  className="row-arrival-flash pointer-events-none absolute inset-0 border-l-2 border-clinical bg-clinical-soft/80"
                />
              )}

              <div className="relative flex w-full items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-sm font-semibold leading-[1.4] text-ink-primary">
                    <span className="truncate">{row.fullName}</span>
                    <span className="tabular-mono text-xs font-normal text-ink-muted shrink-0">
                      {row.age}y {row.gender === 'Female' ? 'F' : 'M'}
                    </span>
                  </div>
                  <div className="mt-0.5 tabular-mono text-xs text-ink-muted truncate">
                    {row.id} · {row.department}
                  </div>
                </div>
                <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
              </div>

              <div className="relative text-xs leading-[1.45] text-ink-secondary line-clamp-2">
                {row.chiefComplaint}
              </div>

              <div className="relative flex w-full flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2 text-xs tabular-mono">
                <span className={vitalAlert ? 'font-semibold text-status-badInk' : 'text-ink-primary'}>
                  SpO2 {row.vitals.spo2}% · BP {row.vitals.bpSystolic}/{row.vitals.bpDiastolic} ·{' '}
                  {row.vitals.heartRate} bpm
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    overSla ? 'text-status-warnInk' : 'text-ink-secondary'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      overSla ? 'bg-status-warnDot' : 'bg-clinical'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {row.waitMinutes}m · In {row.arrivalTime}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 sm:px-4 py-2.5 text-xs text-ink-secondary">
        <span className="tabular-mono">
          Showing {rows.length === 0 ? 0 : (safePage - 1) * numericPageSize + 1}–
          {Math.min(safePage * numericPageSize, rows.length)} of {rows.length} patients
        </span>

        <div className="flex items-center gap-2">
          <Combobox
            value={pageSize}
            options={PAGE_SIZE_OPTIONS}
            onChange={setPageSize}
            ariaLabel="Rows per page"
            menuAlign="right"
            className="w-[108px]"
          />
          <div className="inline-flex items-center gap-1">
            <Button
              variant="secondary"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            <span className="tabular-mono px-2 text-ink-primary">
              {safePage}/{totalPages}
            </span>
            <Button
              variant="secondary"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Floating Contextual Bulk-Action Bar */}
      {selectedRows.length > 0 && (
        <div
          data-floating="true"
          className="fixed bottom-3 left-1/2 z-30 w-[calc(100%-24px)] max-w-[660px] -translate-x-1/2 safe-pb-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-line-strong bg-ink-primary px-3.5 py-2 text-surface shadow-floatbar surface-enter">
            <div className="flex items-center gap-2">
              <span className="tabular-mono text-xs font-semibold">
                {selectedRows.length} selected
              </span>
              <span className="hidden sm:inline text-xs text-band/80">
                (Hold Shift to select range)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                actionState={bulkCopyMorph.state}
                onClick={() =>
                  bulkCopyMorph.trigger(() => {
                    copyTextSafely(buildTsv(selectedRows));
                  }, 180)
                }
                icon={<Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
              >
                Copy TSV
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  downloadFile(
                    `alder-clinical-selected-${selectedRows.length}.csv`,
                    buildCsv(selectedRows),
                    'text/csv;charset=utf-8;'
                  )
                }
                icon={<Download className="h-3.5 w-3.5" strokeWidth={1.5} />}
              >
                Export CSV
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={readOnly}
                onClick={() => {
                  onBulkMarkStable(selectedRows.map((r) => r.id));
                  setSelectedIds(new Set());
                }}
                icon={
                  readOnly ? (
                    <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
                  ) : (
                    <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                  )
                }
              >
                Mark Stable
              </Button>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                aria-label="Clear selection"
                className="inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[5px] text-band hover:text-surface"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
