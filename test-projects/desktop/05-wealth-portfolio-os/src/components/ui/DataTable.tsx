import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Columns3,
  Copy,
  Download,
  FileJson,
  Filter,
  Lock,
  Plus,
  Search,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import {
  AssetCategoryId,
  AssetGroup,
  RoleKey,
  STATUS_META,
  TransactionStatus,
  WealthTransaction,
} from '../../data/wealthData';
import { formatUsd } from '../../lib/format';
import { Button, ButtonActionState } from './Button';
import { Combobox } from './Combobox';
import { CopyableValue, writeClipboardSafe } from './CopyableValue';
import { StatusBadge } from './StatusBadge';
import { TableImportModal } from './TableImportModal';

export interface DataTableProps {
  rows: WealthTransaction[];
  role: RoleKey;
  assetGroups: AssetGroup[];
  assetFilter: AssetCategoryId | 'all';
  onAssetFilterChange: (val: AssetCategoryId | 'all') => void;
  arrivedRowIds?: Set<string>;
  filterPulseSeq?: number;
  onSelectRow: (tx: WealthTransaction) => void;
  onImportRows: (rows: WealthTransaction[]) => void;
  onBulkToggleTax: (ids: string[]) => void;
  onBulkReconcile: (ids: string[]) => void;
  onOpenRecordModal: () => void;
  externalStatusFilter?: TransactionStatus | 'all';
  onExternalStatusReset?: () => void;
}

type ColumnKey =
  | 'id'
  | 'category'
  | 'account'
  | 'recordedAt'
  | 'amount'
  | 'status'
  | 'fee'
  | 'taxNote';

interface ColumnDef {
  key: ColumnKey;
  label: string;
  align: 'left' | 'right';
  defaultVisible: boolean;
  stickyLeft?: boolean;
  extractText: (tx: WealthTransaction) => string;
}

interface PopoverCoords {
  top: number;
  left: number;
  openUpward: boolean;
}

const COLUMNS: ColumnDef[] = [
  {
    key: 'id',
    label: 'Entry ID',
    align: 'left',
    defaultVisible: true,
    stickyLeft: true,
    extractText: (tx) => tx.id,
  },
  {
    key: 'category',
    label: 'Description',
    align: 'left',
    defaultVisible: true,
    extractText: (tx) => `${tx.category} (${tx.fundOrCounterparty})`,
  },
  {
    key: 'account',
    label: 'Account',
    align: 'left',
    defaultVisible: true,
    extractText: (tx) => tx.accountName,
  },
  {
    key: 'recordedAt',
    label: 'Date',
    align: 'right',
    defaultVisible: true,
    extractText: (tx) => tx.recordedAt,
  },
  {
    key: 'amount',
    label: 'Amount (USD)',
    align: 'right',
    defaultVisible: true,
    extractText: (tx) => formatUsd(tx.amountUsd, true),
  },
  {
    key: 'status',
    label: 'Status',
    align: 'left',
    defaultVisible: true,
    extractText: (tx) => STATUS_META[tx.status].label,
  },
  {
    key: 'fee',
    label: 'Fee',
    align: 'right',
    defaultVisible: false,
    extractText: (tx) => formatUsd(tx.feeUsd, false, true),
  },
  {
    key: 'taxNote',
    label: 'Tax Note',
    align: 'left',
    defaultVisible: false,
    extractText: (tx) => tx.taxNote,
  },
];

function rowsToTsv(items: WealthTransaction[], cols: ColumnDef[]): string {
  const header = cols.map((c) => c.label).join('\t');
  const body = items.map((row) =>
    cols.map((c) => c.extractText(row).replace(/\t|\r?\n/g, ' ')).join('\t')
  );
  return [header, ...body].join('\n');
}

function rowsToCsv(items: WealthTransaction[], cols: ColumnDef[]): string {
  const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const header = cols.map((c) => escapeCell(c.label)).join(',');
  const body = items.map((row) => cols.map((c) => escapeCell(c.extractText(row))).join(','));
  return `\uFEFF${[header, ...body].join('\r\n')}`;
}

function triggerDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function computeClampedPopover(trigger: HTMLElement | null, menuWidth: number, estHeight: number): PopoverCoords | null {
  if (!trigger) return null;
  const rect = trigger.getBoundingClientRect();
  const pad = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clampedW = Math.min(menuWidth, vw - pad * 2);
  let left = rect.right - clampedW;
  left = Math.max(pad, Math.min(left, vw - clampedW - pad));
  const spaceBelow = vh - rect.bottom - pad;
  const spaceAbove = rect.top - pad;
  const openUpward = spaceBelow < estHeight && spaceAbove > spaceBelow;
  const top = openUpward
    ? Math.max(pad, rect.top - estHeight - 6)
    : Math.min(vh - pad - 44, rect.bottom + 6);
  return { top: Math.round(top), left: Math.round(left), openUpward };
}

export const DataTable: React.FC<DataTableProps> = ({
  rows,
  role,
  assetGroups,
  assetFilter,
  onAssetFilterChange,
  arrivedRowIds,
  filterPulseSeq = 0,
  onSelectRow,
  onImportRows,
  onBulkToggleTax,
  onBulkReconcile,
  onOpenRecordModal,
  externalStatusFilter = 'all',
  onExternalStatusReset,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'all'>(externalStatusFilter);
  const [density, setDensity] = useState<'compact' | 'comfortable'>('comfortable');
  const [visibleCols, setVisibleCols] = useState<Record<ColumnKey, boolean>>({
    id: true,
    category: true,
    account: true,
    recordedAt: true,
    amount: true,
    status: true,
    fee: false,
    taxNote: false,
  });

  // Portaled & viewport-clamped Display (Columns + Density) Popover
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [colMenuMounted, setColMenuMounted] = useState(false);
  const [colMenuVisible, setColMenuVisible] = useState(false);
  const [colMenuCoords, setColMenuCoords] = useState<PopoverCoords | null>(null);
  const colTriggerRef = useRef<HTMLButtonElement>(null);
  const colPopoverRef = useRef<HTMLDivElement>(null);

  // Portaled & viewport-clamped Data Toolkit Popover
  const [dataMenuOpen, setDataMenuOpen] = useState(false);
  const [dataMenuMounted, setDataMenuMounted] = useState(false);
  const [dataMenuVisible, setDataMenuVisible] = useState(false);
  const [dataMenuCoords, setDataMenuCoords] = useState<PopoverCoords | null>(null);
  const dataTriggerRef = useRef<HTMLButtonElement>(null);
  const dataPopoverRef = useRef<HTMLDivElement>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const lastClickedIdxRef = useRef<number | null>(null);
  const shiftPressedRef = useRef(false);

  const [copiedColKey, setCopiedColKey] = useState<ColumnKey | null>(null);
  const [dataActionState, setDataActionState] = useState<ButtonActionState>('idle');
  const [copyRowsState, setCopyRowsState] = useState<ButtonActionState>('idle');
  const [exportSelectedState, setExportSelectedState] = useState<ButtonActionState>('idle');

  const [importOpen, setImportOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<'10' | '25' | '50'>('10');

  const isReadOnly = role === 'auditor';

  useEffect(() => {
    setStatusFilter(externalStatusFilter);
    setPage(1);
  }, [externalStatusFilter]);

  useEffect(() => {
    setPage(1);
  }, [assetFilter]);

  const syncColCoords = useCallback(() => {
    setColMenuCoords(computeClampedPopover(colTriggerRef.current, 232, 340));
  }, []);

  const syncDataCoords = useCallback(() => {
    setDataMenuCoords(computeClampedPopover(dataTriggerRef.current, 236, 260));
  }, []);

  useEffect(() => {
    if (colMenuOpen) {
      setColMenuMounted(true);
      syncColCoords();
      const raf = window.requestAnimationFrame(() => {
        syncColCoords();
        window.requestAnimationFrame(() => setColMenuVisible(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }
    setColMenuVisible(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setColMenuMounted(false), reduced ? 0 : 160);
    return () => window.clearTimeout(timer);
  }, [colMenuOpen, syncColCoords]);

  useEffect(() => {
    if (dataMenuOpen) {
      setDataMenuMounted(true);
      syncDataCoords();
      const raf = window.requestAnimationFrame(() => {
        syncDataCoords();
        window.requestAnimationFrame(() => setDataMenuVisible(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }
    setDataMenuVisible(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setDataMenuMounted(false), reduced ? 0 : 160);
    return () => window.clearTimeout(timer);
  }, [dataMenuOpen, syncDataCoords]);

  useLayoutEffect(() => {
    if (!colMenuOpen && !dataMenuOpen) return;
    const sync = () => {
      if (colMenuOpen) syncColCoords();
      if (dataMenuOpen) syncDataCoords();
    };
    window.addEventListener('resize', sync);
    window.addEventListener('scroll', sync, true);
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('scroll', sync, true);
    };
  }, [colMenuOpen, dataMenuOpen, syncColCoords, syncDataCoords]);

  useEffect(() => {
    if (!colMenuOpen && !dataMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        colMenuOpen &&
        colTriggerRef.current &&
        !colTriggerRef.current.contains(target) &&
        (!colPopoverRef.current || !colPopoverRef.current.contains(target))
      ) {
        setColMenuOpen(false);
      }
      if (
        dataMenuOpen &&
        dataTriggerRef.current &&
        !dataTriggerRef.current.contains(target) &&
        (!dataPopoverRef.current || !dataPopoverRef.current.contains(target))
      ) {
        setDataMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setColMenuOpen(false);
        setDataMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc, true);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc, true);
    };
  }, [colMenuOpen, dataMenuOpen]);

  const activeColumns = useMemo(
    () => COLUMNS.filter((c) => visibleCols[c.key]),
    [visibleCols]
  );

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((tx) => {
      if (assetFilter !== 'all' && tx.assetGroup !== assetFilter) {
        return false;
      }
      if (statusFilter === 'pending') {
        if (tx.status !== 'pending' && tx.status !== 'escrow') return false;
      } else if (statusFilter !== 'all' && tx.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        tx.id.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.fundOrCounterparty.toLowerCase().includes(q) ||
        tx.accountName.toLowerCase().includes(q) ||
        tx.taxNote.toLowerCase().includes(q)
      );
    });
  }, [rows, query, statusFilter, assetFilter]);

  const activeAssetGroup = useMemo(
    () => assetGroups.find((g) => g.id === assetFilter) ?? null,
    [assetGroups, assetFilter]
  );

  const filteredNetUsd = useMemo(
    () =>
      filteredRows
        .filter((r) => r.status !== 'internal' && r.status !== 'reversed')
        .reduce((sum, r) => sum + r.amountUsd, 0),
    [filteredRows]
  );

  const numericPageSize = Number(pageSize);
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / numericPageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * numericPageSize;
    return filteredRows.slice(start, start + numericPageSize);
  }, [filteredRows, safePage, numericPageSize]);

  const selectedRows = useMemo(
    () => filteredRows.filter((r) => selectedIds.has(r.id)),
    [filteredRows, selectedIds]
  );

  const selectedPendingIds = useMemo(
    () =>
      selectedRows
        .filter((r) => r.status === 'pending' || r.status === 'escrow')
        .map((r) => r.id),
    [selectedRows]
  );

  const allPageSelected =
    pagedRows.length > 0 && pagedRows.every((r) => selectedIds.has(r.id));

  const pulseAction = (
    setter: React.Dispatch<React.SetStateAction<ButtonActionState>>,
    fn: () => Promise<boolean> | boolean
  ) => {
    setter('loading');
    window.setTimeout(async () => {
      const ok = await fn();
      setter(ok ? 'success' : 'error');
      window.setTimeout(() => setter('idle'), 1200);
    }, 180);
  };

  const toggleSelectRow = (rowId: string, pageIdx: number, shiftKey: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (shiftKey && lastClickedIdxRef.current !== null) {
        const start = Math.min(lastClickedIdxRef.current, pageIdx);
        const end = Math.max(lastClickedIdxRef.current, pageIdx);
        for (let i = start; i <= end; i++) {
          const item = pagedRows[i];
          if (item) next.add(item.id);
        }
      } else if (next.has(rowId)) {
        next.delete(rowId);
      } else {
        next.add(rowId);
      }
      lastClickedIdxRef.current = pageIdx;
      return next;
    });
  };

  const toggleSelectPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pagedRows.forEach((r) => next.delete(r.id));
      } else {
        pagedRows.forEach((r) => next.add(r.id));
      }
      return next;
    });
  };

  const copyColumn = async (col: ColumnDef, e: React.MouseEvent) => {
    e.stopPropagation();
    const text = filteredRows.map((r) => col.extractText(r)).join('\n');
    const ok = await writeClipboardSafe(text);
    if (!ok) return;
    setCopiedColKey(col.key);
    window.setTimeout(() => {
      setCopiedColKey((cur) => (cur === col.key ? null : cur));
    }, 1200);
  };

  const copyAll = (format: 'tsv' | 'json') => {
    setDataMenuOpen(false);
    pulseAction(setDataActionState, () =>
      writeClipboardSafe(
        format === 'tsv'
          ? rowsToTsv(filteredRows, activeColumns)
          : JSON.stringify(filteredRows, null, 2)
      )
    );
  };

  const handleExportCsv = (
    targetRows: WealthTransaction[],
    setter: React.Dispatch<React.SetStateAction<ButtonActionState>> = setDataActionState
  ) => {
    setDataMenuOpen(false);
    pulseAction(setter, () => {
      triggerDownload(
        rowsToCsv(targetRows, activeColumns),
        'ledgerline-transactions.csv',
        'text/csv;charset=utf-8;'
      );
      return true;
    });
  };

  const handleExportJson = (targetRows: WealthTransaction[]) => {
    setDataMenuOpen(false);
    pulseAction(setDataActionState, () => {
      triggerDownload(
        JSON.stringify(targetRows, null, 2),
        'ledgerline-transactions.json',
        'application/json;charset=utf-8;'
      );
      return true;
    });
  };

  const toggleColumn = (key: ColumnKey) => {
    if (key === 'id' || key === 'amount') return;
    setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    onAssetFilterChange('all');
    setPage(1);
    onExternalStatusReset?.();
  };

  const rowPadClass = density === 'compact' ? 'py-2.5' : 'py-3.5';
  const startRowNum = filteredRows.length === 0 ? 0 : (safePage - 1) * numericPageSize + 1;
  const endRowNum = Math.min(filteredRows.length, safePage * numericPageSize);

  const assetFilterOptions = useMemo(
    () => [
      { value: 'all' as const, label: 'All classes' },
      ...assetGroups.map((g) => ({
        value: g.id,
        label: g.name,
        dotColor: g.barColor,
      })),
    ],
    [assetGroups]
  );

  return (
    <section
      id="transactions-ledger"
      aria-label="Transaction ledger and reconciliation register"
      className="rounded-[10px] bg-surface border border-line specular-top scroll-mt-20"
    >
      {/* Action-First Single-Row Toolbar: search + asset class & status comboboxes + grouped menus + 1 primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 sm:px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[210px] max-w-[320px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
              strokeWidth={1.4}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              aria-label="Search transactions, accounts, or notes"
              placeholder="Search entries, accounts, or notes..."
              className="h-11 sm:h-9 w-full rounded-[6px] bg-canvas border border-line pl-9 pr-3 text-base sm:text-sm leading-[1.4] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none transition-colors duration-150"
            />
          </div>

          <Combobox<AssetCategoryId | 'all'>
            ariaLabel="Filter by asset class"
            value={assetFilter}
            onChange={(val) => {
              onAssetFilterChange(val);
              setPage(1);
            }}
            className="w-[162px] sm:w-[168px]"
            menuMinWidth="min-w-[196px]"
            options={assetFilterOptions}
          />

          <Combobox<TransactionStatus | 'all'>
            ariaLabel="Filter transaction status"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            className="w-[152px] sm:w-[158px]"
            menuMinWidth="min-w-[184px]"
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'reconciled', label: 'Reconciled', dotColor: '#5DD39E' },
              { value: 'pending', label: 'Pending', dotColor: '#E8B863' },
              { value: 'escrow', label: 'In Escrow', dotColor: '#E8B863' },
              { value: 'reversed', label: 'Reversed', dotColor: '#F07F7F' },
              { value: 'internal', label: 'Internal', dotColor: '#BCC4D0' },
            ]}
          />
        </div>

        {/* Grouped Secondary Controls + Single Primary CTA */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Grouped Display Settings (Columns + Density) */}
          <Button
            ref={colTriggerRef}
            variant="secondary"
            icon={<Columns3 className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />}
            onClick={() => {
              setColMenuOpen((o) => !o);
              setDataMenuOpen(false);
            }}
            aria-expanded={colMenuOpen}
          >
            Display
          </Button>

          {/* Grouped Data Toolkit Menu (Copy TSV/JSON, Export CSV/JSON, Import CSV/Excel) */}
          <Button
            ref={dataTriggerRef}
            variant="secondary"
            actionState={dataActionState}
            icon={<Download className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />}
            onClick={() => {
              setDataMenuOpen((o) => !o);
              setColMenuOpen(false);
            }}
            aria-expanded={dataMenuOpen}
          >
            <span>Export / Import</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-150 ${
                dataMenuOpen ? 'rotate-180' : 'rotate-0'
              }`}
              strokeWidth={1.4}
              aria-hidden="true"
            />
          </Button>

          {/* Single Primary Workspace CTA */}
          <Button
            variant="primary"
            disabled={isReadOnly}
            title={isReadOnly ? 'Read-only mode is active' : 'Record a new ledger entry or transfer'}
            icon={
              isReadOnly ? (
                <Lock className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              )
            }
            onClick={onOpenRecordModal}
          >
            Record Entry
          </Button>
        </div>
      </div>

      {/* Live Asset-Class Cross-Filter Banner */}
      {activeAssetGroup && (
        <div
          key={`cf-${activeAssetGroup.id}-${filterPulseSeq}`}
          className="delta-cue-enter flex flex-wrap items-center justify-between gap-2 border-b border-brass-border bg-elevated/80 px-4 sm:px-5 py-2 text-xs"
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Filter className="h-3.5 w-3.5 text-brass shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span
              className="h-2 w-2 rounded-[2px] shrink-0"
              style={{ backgroundColor: activeAssetGroup.barColor }}
              aria-hidden="true"
            />
            <span className="font-medium text-ink-primary">{activeAssetGroup.name}</span>
            <span className="font-mono tabular-nums text-ink-muted">
              · {filteredRows.length} {filteredRows.length === 1 ? 'entry' : 'entries'} · Net{' '}
              <strong className={filteredNetUsd >= 0 ? 'text-status-ok' : 'text-ink-primary'}>
                {formatUsd(filteredNetUsd, true)}
              </strong>
            </span>
          </div>
          <Button
            variant="ghost"
            size="compact"
            icon={<X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
            onClick={() => onAssetFilterChange('all')}
          >
            Show All Classes
          </Button>
        </div>
      )}

      {/* Contextual Bulk Action Bar (appears strictly when >= 1 row selected) */}
      {selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brass-border bg-brass-soft px-4 sm:px-5 py-2.5 reveal-fade">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono tabular-nums font-semibold text-brass">
              {selectedRows.length} {selectedRows.length === 1 ? 'entry' : 'entries'} selected
            </span>
            <span className="hidden sm:inline text-ink-secondary">
              Hold Shift while clicking to select a range
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedPendingIds.length > 0 && (
              <Button
                variant="primary"
                size="compact"
                disabled={isReadOnly}
                icon={<CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                onClick={() => {
                  onBulkReconcile(selectedPendingIds);
                  setSelectedIds(new Set());
                }}
              >
                Reconcile ({selectedPendingIds.length})
              </Button>
            )}
            <Button
              variant="secondary"
              size="compact"
              actionState={copyRowsState}
              icon={<Copy className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() =>
                pulseAction(setCopyRowsState, () =>
                  writeClipboardSafe(rowsToTsv(selectedRows, activeColumns))
                )
              }
            >
              Copy TSV
            </Button>
            <Button
              variant="secondary"
              size="compact"
              actionState={exportSelectedState}
              icon={<Download className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() => handleExportCsv(selectedRows, setExportSelectedState)}
            >
              Export Selected
            </Button>
            <Button
              variant="secondary"
              size="compact"
              disabled={isReadOnly}
              title={isReadOnly ? 'Read-only mode is active' : 'Toggle tax-deductible tag'}
              icon={<Tag className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() => {
                onBulkToggleTax(selectedRows.map((r) => r.id));
                setSelectedIds(new Set());
              }}
            >
              Tax Tag
            </Button>
            <Button
              variant="ghost"
              size="compact"
              icon={<X className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() => setSelectedIds(new Set())}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Authentic Zero-Result / Reconciled Empty State */}
      {filteredRows.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-ink-primary">
            {statusFilter === 'pending' && !query && assetFilter === 'all'
              ? 'All entries in this period are reconciled'
              : 'No ledger entries match the current filters'}
          </p>
          <p className="mt-1 text-xs leading-[1.5] text-ink-muted">
            {statusFilter === 'pending' && !query && assetFilter === 'all'
              ? 'Every cash flow and investment order matches its bank statement.'
              : 'Clear your search query, asset class filter, or switch reporting period.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Button variant="secondary" onClick={resetFilters}>
              {statusFilter === 'pending' && !query && assetFilter === 'all'
                ? 'View All Entries'
                : 'Reset Filters'}
            </Button>
            {!isReadOnly && (
              <Button variant="ghost" onClick={() => setImportOpen(true)}>
                Import CSV / Excel
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop High-Clarity Table */}
          <div className="hidden md:block overflow-x-auto ledger-scroll max-h-[560px]">
            <table className="w-full border-collapse text-left text-sm tabular-nums">
              <thead className="sticky top-0 z-20 bg-elevated border-b border-line">
                <tr>
                  <th className="sticky left-0 z-30 w-11 bg-elevated px-3.5 py-3 text-center border-r border-line">
                    <input
                      type="checkbox"
                      aria-label="Select all entries on this page"
                      checked={allPageSelected}
                      onChange={toggleSelectPage}
                      className="h-4 w-4 rounded-[3px] accent-[#D4A359] cursor-pointer"
                    />
                  </th>
                  {activeColumns.map((col) => {
                    const isCopied = copiedColKey === col.key;
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        className={[
                          'group/th px-4 py-3 text-[11px] font-mono font-medium uppercase tracking-[0.06em] text-ink-muted whitespace-nowrap',
                          col.align === 'right' ? 'text-right' : 'text-left',
                          col.stickyLeft ? 'sticky left-11 z-20 bg-elevated border-r border-line' : '',
                        ].join(' ')}
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            col.align === 'right' ? 'flex-row-reverse' : ''
                          }`}
                        >
                          <span>{col.label}</span>
                          <button
                            type="button"
                            onClick={(e) => copyColumn(col, e)}
                            aria-label={`Copy ${col.label} column`}
                            title={`Copy ${col.label} column`}
                            className={`inline-flex h-5 w-5 items-center justify-center text-ink-muted hover:text-ink-primary transition-opacity duration-150 ${
                              isCopied
                                ? 'opacity-100'
                                : 'opacity-0 group-hover/th:opacity-70 hover:!opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            {isCopied ? (
                              <Check className="h-3 w-3 text-status-ok" strokeWidth={1.8} aria-hidden="true" />
                            ) : (
                              <Copy className="h-3 w-3" strokeWidth={1.4} aria-hidden="true" />
                            )}
                          </button>
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {pagedRows.map((tx, idx) => {
                  const isSelected = selectedIds.has(tx.id);
                  const isArrived = Boolean(arrivedRowIds?.has(tx.id));
                  const statusMeta = STATUS_META[tx.status];
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => onSelectRow(tx)}
                      className={[
                        'group cursor-pointer transition-colors duration-100',
                        isSelected ? 'bg-brass-soft' : 'bg-surface hover:bg-hover',
                      ].join(' ')}
                    >
                      <td
                        onClick={(e) => {
                          e.stopPropagation();
                          if ((e.target as HTMLElement).tagName !== 'INPUT') {
                            toggleSelectRow(tx.id, idx, e.shiftKey);
                          }
                        }}
                        className={[
                          'sticky left-0 z-10 w-11 px-3.5 text-center border-r border-line',
                          isSelected ? 'bg-[#211E19]' : 'bg-surface group-hover:bg-hover',
                          rowPadClass,
                        ].join(' ')}
                      >
                        {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                        <input
                          type="checkbox"
                          aria-label={`Select entry ${tx.id}`}
                          checked={isSelected}
                          onClick={(e) => {
                            shiftPressedRef.current = e.shiftKey;
                            e.stopPropagation();
                          }}
                          onChange={() => {
                            toggleSelectRow(tx.id, idx, shiftPressedRef.current);
                            shiftPressedRef.current = false;
                          }}
                          className="relative h-4 w-4 rounded-[3px] accent-[#D4A359] cursor-pointer"
                        />
                      </td>

                      {activeColumns.map((col) => {
                        if (col.key === 'id') {
                          return (
                            <td
                              key={col.key}
                              className={[
                                'sticky left-11 z-10 px-4 whitespace-nowrap border-r border-line',
                                isSelected ? 'bg-[#211E19]' : 'bg-surface group-hover:bg-hover',
                                rowPadClass,
                              ].join(' ')}
                            >
                              {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                              <CopyableValue
                                value={tx.id}
                                label={`entry ID ${tx.id}`}
                                revealOnHover
                                className="relative text-xs font-medium text-ink-primary"
                              />
                            </td>
                          );
                        }
                        if (col.key === 'category') {
                          return (
                            <td key={col.key} className={`relative px-4 max-w-[360px] ${rowPadClass}`}>
                              {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                              <div className="relative flex items-center gap-2 min-w-0">
                                <span className="font-medium text-ink-primary leading-[1.4] truncate">
                                  {tx.category}
                                </span>
                                {isArrived && (
                                  <span className="badge-spring-pop shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] leading-[1.4] text-brass bg-brass-soft border border-brass-border px-1.5 py-0.5 rounded-[4px]">
                                    Updated
                                  </span>
                                )}
                                {tx.taxDeductible && (
                                  <span className="shrink-0 font-mono text-[11px] leading-[1.45] text-brass border border-brass-border px-1.5 py-0.5 rounded-[4px]">
                                    Tax
                                  </span>
                                )}
                              </div>
                              <div className="relative text-xs leading-[1.4] text-ink-muted truncate mt-0.5">
                                {tx.fundOrCounterparty}
                              </div>
                            </td>
                          );
                        }
                        if (col.key === 'account') {
                          return (
                            <td key={col.key} className={`relative px-4 whitespace-nowrap ${rowPadClass}`}>
                              {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                              <div className="relative text-[13px] leading-[1.4] text-ink-secondary">
                                {tx.accountName}
                              </div>
                              <div className="relative font-mono text-[11px] tabular-nums text-ink-muted mt-0.5">
                                {tx.accountCode}
                              </div>
                            </td>
                          );
                        }
                        if (col.key === 'recordedAt') {
                          return (
                            <td
                              key={col.key}
                              className={`relative px-4 text-right font-mono text-xs tabular-nums text-ink-secondary whitespace-nowrap ${rowPadClass}`}
                            >
                              {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                              <span className="relative">{tx.recordedAt}</span>
                            </td>
                          );
                        }
                        if (col.key === 'amount') {
                          return (
                            <td
                              key={col.key}
                              className={[
                                'relative px-4 text-right font-mono text-[13px] font-semibold tabular-nums whitespace-nowrap',
                                tx.amountUsd > 0 ? 'text-status-ok' : 'text-ink-primary',
                                rowPadClass,
                              ].join(' ')}
                            >
                              {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                              <span className="relative">{formatUsd(tx.amountUsd, true)}</span>
                            </td>
                          );
                        }
                        if (col.key === 'status') {
                          return (
                            <td key={col.key} className={`relative px-4 whitespace-nowrap ${rowPadClass}`}>
                              {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                              <StatusBadge tone={statusMeta.tone} label={statusMeta.label} className="relative" />
                            </td>
                          );
                        }
                        if (col.key === 'fee') {
                          return (
                            <td
                              key={col.key}
                              className={`relative px-4 text-right font-mono text-xs tabular-nums text-ink-muted whitespace-nowrap ${rowPadClass}`}
                            >
                              {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                              <span className="relative">{formatUsd(tx.feeUsd, false, true)}</span>
                            </td>
                          );
                        }
                        return (
                          <td
                            key={col.key}
                            className={`relative px-4 text-xs leading-[1.45] text-ink-secondary max-w-[260px] truncate ${rowPadClass}`}
                          >
                            {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                            <span className="relative">{tx.taxNote}</span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Lossless Mobile Stacked Cards (every essential field surfaced, >= 44x44px touch targets) */}
          <div className="md:hidden divide-y divide-line">
            {pagedRows.map((tx, idx) => {
              const isSelected = selectedIds.has(tx.id);
              const isArrived = Boolean(arrivedRowIds?.has(tx.id));
              const statusMeta = STATUS_META[tx.status];
              return (
                <div
                  key={tx.id}
                  onClick={() => onSelectRow(tx)}
                  className={`relative px-4 py-3.5 transition-colors duration-100 cursor-pointer ${
                    isSelected ? 'bg-brass-soft' : 'bg-surface active:bg-hover'
                  }`}
                >
                  {isArrived && <span className="row-arrival-overlay" aria-hidden="true" />}
                  <div className="relative flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectRow(tx.id, idx, e.shiftKey);
                        }}
                        aria-label={`Select entry ${tx.id}`}
                        className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] -ml-2 -mt-2 items-center justify-center shrink-0"
                      >
                        <span
                          className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] border ${
                            isSelected
                              ? 'bg-brass border-brass text-[#090B0E]'
                              : 'border-line-strong bg-canvas'
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" strokeWidth={2} aria-hidden="true" />}
                        </span>
                      </button>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-sm leading-[1.4] text-ink-primary">
                            {tx.category}
                          </span>
                          {isArrived && (
                            <span className="badge-spring-pop font-mono text-[10px] font-semibold uppercase tracking-[0.04em] leading-[1.35] text-brass bg-brass-soft border border-brass-border px-1.5 py-0.5 rounded-[4px]">
                              Updated
                            </span>
                          )}
                          {tx.taxDeductible && (
                            <span className="font-mono text-[10px] leading-[1.35] text-brass border border-brass-border px-1.5 py-0.5 rounded-[4px]">
                              Tax
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs leading-[1.4] text-ink-secondary truncate">
                          {tx.fundOrCounterparty}
                        </div>
                        <div className="mt-0.5 text-[11px] text-ink-muted truncate font-mono tabular-nums">
                          {tx.accountName} · {tx.recordedAt}
                          {tx.feeUsd > 0 ? ` · Fee ${formatUsd(tx.feeUsd, false, true)}` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <div
                        className={`font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                          tx.amountUsd > 0 ? 'text-status-ok' : 'text-ink-primary'
                        }`}
                      >
                        {formatUsd(tx.amountUsd, true)}
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                  </div>
                  <div className="relative mt-2.5 pl-9 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-ink-muted tabular-nums">{tx.id}</span>
                    <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 sm:px-5 py-3 text-xs">
            <span className="font-mono tabular-nums text-ink-muted">
              Showing {startRowNum}–{endRowNum} of {filteredRows.length} entries
            </span>

            <div className="flex items-center gap-2">
              <Combobox<'10' | '25' | '50'>
                ariaLabel="Rows per page"
                value={pageSize}
                onChange={(val) => {
                  setPageSize(val);
                  setPage(1);
                }}
                align="right"
                className="w-[116px]"
                menuMinWidth="min-w-[124px]"
                options={[
                  { value: '10', label: '10 / page' },
                  { value: '25', label: '25 / page' },
                  { value: '50', label: '50 / page' },
                ]}
              />

              <div className="inline-flex items-center gap-1">
                <Button
                  variant="secondary"
                  size="standard"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </Button>
                <span className="font-mono tabular-nums text-ink-secondary px-2">
                  {safePage}/{totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="standard"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Portaled Viewport-Clamped Display Popover */}
      {colMenuMounted &&
        colMenuCoords &&
        createPortal(
          <div
            ref={colPopoverRef}
            data-popover="display-menu"
            style={{
              position: 'fixed',
              top: colMenuCoords.top,
              left: colMenuCoords.left,
              width: 232,
              maxWidth: 'calc(100vw - 16px)',
            }}
            className={[
              'z-[70] rounded-[8px] bg-elevated border border-line-strong shadow-popover p-1.5 popover-transition',
              colMenuCoords.openUpward ? 'origin-bottom' : 'origin-top',
              colMenuVisible
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-[0.98] -translate-y-1 pointer-events-none',
            ].join(' ')}
          >
            <div className="px-2 py-1 text-[11px] font-mono uppercase tracking-[0.06em] text-ink-muted">
              Row Density
            </div>
            <div className="grid grid-cols-2 gap-1 px-1 pb-2 mb-1 border-b border-line">
              {(['comfortable', 'compact'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDensity(d)}
                  className={`min-h-[44px] min-w-[44px] sm:min-h-[32px] rounded-[5px] px-2 py-1 text-xs font-medium leading-[1.4] transition-colors duration-100 ${
                    density === d
                      ? 'bg-brass-soft text-brass border border-brass-border'
                      : 'text-ink-secondary hover:bg-hover hover:text-ink-primary border border-transparent'
                  }`}
                >
                  {d === 'comfortable' ? 'Comfortable' : 'Compact'}
                </button>
              ))}
            </div>

            <div className="px-2 py-1 text-[11px] font-mono uppercase tracking-[0.06em] text-ink-muted">
              Columns ({activeColumns.length}/{COLUMNS.length})
            </div>
            {COLUMNS.map((col) => {
              const locked = col.key === 'id' || col.key === 'amount';
              const checked = visibleCols[col.key];
              return (
                <button
                  key={col.key}
                  type="button"
                  disabled={locked}
                  onClick={() => toggleColumn(col.key)}
                  className="flex w-full min-h-[44px] sm:min-h-[32px] items-center justify-between gap-2 rounded-[5px] px-2 py-1 text-xs leading-[1.4] text-ink-secondary hover:bg-hover hover:text-ink-primary disabled:opacity-50"
                >
                  <span>{col.label}</span>
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] border ${
                      checked
                        ? 'bg-brass-soft border-brass-border text-brass'
                        : 'border-line-strong text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}

      {/* Portaled Viewport-Clamped Data Toolkit Popover */}
      {dataMenuMounted &&
        dataMenuCoords &&
        createPortal(
          <div
            ref={dataPopoverRef}
            data-popover="data-menu"
            style={{
              position: 'fixed',
              top: dataMenuCoords.top,
              left: dataMenuCoords.left,
              width: 236,
              maxWidth: 'calc(100vw - 16px)',
            }}
            className={[
              'z-[70] rounded-[8px] bg-elevated border border-line-strong shadow-popover p-1.5 popover-transition',
              dataMenuCoords.openUpward ? 'origin-bottom' : 'origin-top',
              dataMenuVisible
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-[0.98] -translate-y-1 pointer-events-none',
            ].join(' ')}
          >
            <div className="px-2 py-1 text-[11px] font-mono uppercase tracking-[0.06em] text-ink-muted">
              Copy &amp; Export
            </div>
            <button
              type="button"
              disabled={filteredRows.length === 0}
              onClick={() => copyAll('tsv')}
              className="flex w-full min-h-[44px] sm:min-h-[34px] items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-xs leading-[1.4] text-ink-secondary hover:bg-hover hover:text-ink-primary disabled:opacity-45"
            >
              <Copy className="h-3.5 w-3.5 text-ink-muted shrink-0" strokeWidth={1.4} aria-hidden="true" />
              <span>Copy table (Excel TSV)</span>
            </button>
            <button
              type="button"
              disabled={filteredRows.length === 0}
              onClick={() => handleExportCsv(filteredRows)}
              className="flex w-full min-h-[44px] sm:min-h-[34px] items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-xs leading-[1.4] text-ink-secondary hover:bg-hover hover:text-ink-primary disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5 text-ink-muted shrink-0" strokeWidth={1.4} aria-hidden="true" />
              <span>Export CSV (UTF-8)</span>
            </button>
            <button
              type="button"
              disabled={filteredRows.length === 0}
              onClick={() => handleExportJson(filteredRows)}
              className="flex w-full min-h-[44px] sm:min-h-[34px] items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-xs leading-[1.4] text-ink-secondary hover:bg-hover hover:text-ink-primary disabled:opacity-45"
            >
              <FileJson className="h-3.5 w-3.5 text-ink-muted shrink-0" strokeWidth={1.4} aria-hidden="true" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              disabled={filteredRows.length === 0}
              onClick={() => copyAll('json')}
              className="flex w-full min-h-[44px] sm:min-h-[34px] items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-xs leading-[1.4] text-ink-secondary hover:bg-hover hover:text-ink-primary disabled:opacity-45"
            >
              <Copy className="h-3.5 w-3.5 text-ink-muted shrink-0" strokeWidth={1.4} aria-hidden="true" />
              <span>Copy as JSON</span>
            </button>

            <div className="my-1 border-t border-line" />

            <button
              type="button"
              disabled={isReadOnly}
              onClick={() => {
                setDataMenuOpen(false);
                setImportOpen(true);
              }}
              className="flex w-full min-h-[44px] sm:min-h-[34px] items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-xs font-medium leading-[1.4] text-brass hover:bg-hover disabled:opacity-45"
            >
              {isReadOnly ? (
                <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>Import CSV / Excel...</span>
            </button>
          </div>,
          document.body
        )}

      <TableImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportRows={onImportRows}
      />
    </section>
  );
};
