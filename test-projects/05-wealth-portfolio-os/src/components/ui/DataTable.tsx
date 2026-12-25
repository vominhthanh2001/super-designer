import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Columns3,
  Copy,
  Download,
  FileJson,
  Lock,
  Search,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import {
  RoleKey,
  STATUS_META,
  TransactionStatus,
  WealthTransaction,
} from '../../data/wealthData';
import { formatVnd } from '../../lib/format';
import { Button, ButtonActionState } from './Button';
import { Combobox } from './Combobox';
import { CopyableValue, writeClipboardSafe } from './CopyableValue';
import { StatusBadge } from './StatusBadge';
import { TableImportModal } from './TableImportModal';

export interface DataTableProps {
  rows: WealthTransaction[];
  role: RoleKey;
  onSelectRow: (tx: WealthTransaction) => void;
  onImportRows: (rows: WealthTransaction[]) => void;
  onBulkToggleTax: (ids: string[]) => void;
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

const COLUMNS: ColumnDef[] = [
  {
    key: 'id',
    label: 'Mã lệnh',
    align: 'left',
    defaultVisible: true,
    stickyLeft: true,
    extractText: (tx) => tx.id,
  },
  {
    key: 'category',
    label: 'Hạng mục / Quỹ',
    align: 'left',
    defaultVisible: true,
    extractText: (tx) => `${tx.category} (${tx.fundOrCounterparty})`,
  },
  {
    key: 'account',
    label: 'Tài khoản',
    align: 'left',
    defaultVisible: true,
    extractText: (tx) => tx.accountName,
  },
  {
    key: 'recordedAt',
    label: 'Ngày ghi nhận',
    align: 'right',
    defaultVisible: true,
    extractText: (tx) => tx.recordedAt,
  },
  {
    key: 'amount',
    label: 'Số tiền (₫)',
    align: 'right',
    defaultVisible: true,
    extractText: (tx) => formatVnd(tx.amountVnd, true),
  },
  {
    key: 'status',
    label: 'Trạng thái',
    align: 'left',
    defaultVisible: true,
    extractText: (tx) => STATUS_META[tx.status].label,
  },
  {
    key: 'fee',
    label: 'Phí giao dịch',
    align: 'right',
    defaultVisible: false,
    extractText: (tx) => formatVnd(tx.feeVnd),
  },
  {
    key: 'taxNote',
    label: 'Ghi chú thuế',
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

export const DataTable: React.FC<DataTableProps> = ({
  rows,
  role,
  onSelectRow,
  onImportRows,
  onBulkToggleTax,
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

  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [colMenuMounted, setColMenuMounted] = useState(false);
  const colMenuRef = useRef<HTMLDivElement>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const lastClickedIdxRef = useRef<number | null>(null);
  const shiftPressedRef = useRef(false);

  const [copiedColKey, setCopiedColKey] = useState<ColumnKey | null>(null);
  const [copyAllState, setCopyAllState] = useState<ButtonActionState>('idle');
  const [copyRowsState, setCopyRowsState] = useState<ButtonActionState>('idle');
  const [copyJsonState, setCopyJsonState] = useState<ButtonActionState>('idle');
  const [exportCsvState, setExportCsvState] = useState<ButtonActionState>('idle');
  const [exportJsonState, setExportJsonState] = useState<ButtonActionState>('idle');

  const [importOpen, setImportOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<'10' | '25' | '50'>('10');

  const isReadOnly = role === 'auditor';

  useEffect(() => {
    setStatusFilter(externalStatusFilter);
    setPage(1);
  }, [externalStatusFilter]);

  useEffect(() => {
    if (colMenuOpen) {
      setColMenuMounted(true);
      return;
    }
    const timer = window.setTimeout(() => setColMenuMounted(false), 160);
    return () => window.clearTimeout(timer);
  }, [colMenuOpen]);

  useEffect(() => {
    if (!colMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target as Node)) {
        setColMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setColMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [colMenuOpen]);

  const activeColumns = useMemo(
    () => COLUMNS.filter((c) => visibleCols[c.key]),
    [visibleCols]
  );

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((tx) => {
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (!q) return true;
      return (
        tx.id.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.fundOrCounterparty.toLowerCase().includes(q) ||
        tx.accountName.toLowerCase().includes(q) ||
        tx.taxNote.toLowerCase().includes(q)
      );
    });
  }, [rows, query, statusFilter]);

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

  const copyAll = () => {
    pulseAction(setCopyAllState, () => writeClipboardSafe(rowsToTsv(filteredRows, activeColumns)));
  };

  const handleExportCsv = (targetRows: WealthTransaction[]) => {
    pulseAction(setExportCsvState, () => {
      triggerDownload(rowsToCsv(targetRows, activeColumns), 'von-loi-so-lenh.csv', 'text/csv;charset=utf-8;');
      return true;
    });
  };

  const handleExportJson = (targetRows: WealthTransaction[]) => {
    pulseAction(setExportJsonState, () => {
      triggerDownload(
        JSON.stringify(targetRows, null, 2),
        'von-loi-so-lenh.json',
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
    setPage(1);
    onExternalStatusReset?.();
  };

  const rowPadClass = density === 'compact' ? 'py-2' : 'py-3';
  const startRowNum = filteredRows.length === 0 ? 0 : (safePage - 1) * numericPageSize + 1;
  const endRowNum = Math.min(filteredRows.length, safePage * numericPageSize);

  return (
    <section
      id="so-lenh"
      aria-label="Sổ lệnh và lịch sử giao dịch"
      className="rounded-[10px] bg-surface border border-line specular-top scroll-mt-20"
    >
      {/* Table Toolbar: exact h-11 sm:h-9 sibling height parity + items-center */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-[320px]">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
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
              aria-label="Tìm mã lệnh, quỹ hoặc tài khoản"
              placeholder="Tìm mã lệnh, quỹ, tài khoản..."
              className="h-11 sm:h-9 w-full rounded-[6px] bg-canvas border border-line pl-8 pr-3 text-base sm:text-sm leading-[1.4] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none transition-colors duration-150"
            />
          </div>

          <Combobox<TransactionStatus | 'all'>
            ariaLabel="Lọc trạng thái lệnh"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            className="w-[176px]"
            options={[
              { value: 'all', label: 'Tất cả trạng thái' },
              { value: 'reconciled', label: 'Đã đối soát', dotColor: '#5DD39E' },
              { value: 'pending', label: 'Chờ quyết toán', dotColor: '#E8B863' },
              { value: 'escrow', label: 'Tạm giữ đối soát', dotColor: '#E8B863' },
              { value: 'reversed', label: 'Hoàn trả', dotColor: '#F07F7F' },
              { value: 'internal', label: 'Nội bộ', dotColor: '#B8C0CC' },
            ]}
          />

          <Combobox<'comfortable' | 'compact'>
            ariaLabel="Mật độ dòng bảng"
            value={density}
            onChange={setDensity}
            className="hidden md:inline-flex w-[156px]"
            menuMinWidth="min-w-[164px]"
            options={[
              { value: 'comfortable', label: 'Mật độ thoáng' },
              { value: 'compact', label: 'Mật độ gọn' },
            ]}
          />
        </div>

        {/* Right Operate Toolkit Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Animated Column Picker */}
          <div ref={colMenuRef} className="relative">
            <Button
              variant="secondary"
              icon={<Columns3 className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() => setColMenuOpen((o) => !o)}
              aria-expanded={colMenuOpen}
            >
              Cột ({activeColumns.length})
            </Button>

            {colMenuMounted && (
              <div
                className={[
                  'absolute right-0 top-[calc(100%+6px)] z-40 min-w-[210px] rounded-[8px] bg-elevated border border-line-strong shadow-popover p-1.5 origin-top-right popover-transition',
                  colMenuOpen
                    ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 scale-[0.98] -translate-y-1 pointer-events-none',
                ].join(' ')}
              >
                <div className="px-2 py-1 text-[11px] font-mono uppercase tracking-[0.06em] text-ink-muted">
                  Hiển thị cột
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
                      className="flex w-full min-h-[40px] sm:min-h-[32px] items-center justify-between gap-2 rounded-[5px] px-2 py-1 text-xs leading-[1.4] text-ink-secondary hover:bg-hover hover:text-ink-primary disabled:opacity-50"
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
              </div>
            )}
          </div>

          <Button
            variant="secondary"
            actionState={copyAllState}
            icon={<Copy className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />}
            onClick={copyAll}
            disabled={filteredRows.length === 0}
            title="Sao chép toàn bộ bảng (TSV)"
          >
            Sao chép TSV
          </Button>

          <Button
            variant="secondary"
            actionState={exportCsvState}
            icon={<Download className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />}
            onClick={() => handleExportCsv(filteredRows)}
            disabled={filteredRows.length === 0}
            title="Xuất CSV chuẩn UTF-8"
          >
            CSV
          </Button>

          <Button
            variant="secondary"
            actionState={exportJsonState}
            icon={<FileJson className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />}
            onClick={() => handleExportJson(filteredRows)}
            disabled={filteredRows.length === 0}
            title="Xuất JSON"
          >
            JSON
          </Button>

          <Button
            variant="primary"
            disabled={isReadOnly}
            title={isReadOnly ? 'Chỉ dành cho chủ sở hữu' : 'Nhập CSV hoặc JSON'}
            icon={
              isReadOnly ? (
                <Lock className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              )
            }
            onClick={() => setImportOpen(true)}
          >
            Nhập dữ liệu
          </Button>
        </div>
      </div>

      {/* Contextual Bulk Action Bar (appears only when >= 1 row selected) */}
      {selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brass-border bg-brass-soft px-4 py-2 reveal-from-top">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono tabular-nums font-semibold text-brass">
              Đã chọn {selectedRows.length} lệnh
            </span>
            <span className="hidden sm:inline text-ink-secondary">
              Shift+Click để chọn dải liên tiếp
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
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
              Sao chép TSV
            </Button>
            <Button
              variant="secondary"
              size="compact"
              actionState={copyJsonState}
              icon={<FileJson className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() =>
                pulseAction(setCopyJsonState, () =>
                  writeClipboardSafe(JSON.stringify(selectedRows, null, 2))
                )
              }
            >
              Sao chép JSON
            </Button>
            <Button
              variant="secondary"
              size="compact"
              icon={<Download className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() => handleExportCsv(selectedRows)}
            >
              Xuất CSV chọn
            </Button>
            <Button
              variant="secondary"
              size="compact"
              disabled={isReadOnly}
              title={isReadOnly ? 'Chỉ dành cho chủ sở hữu' : 'Gắn thẻ khấu trừ thuế'}
              icon={<Tag className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() => {
                onBulkToggleTax(selectedRows.map((r) => r.id));
                setSelectedIds(new Set());
              }}
            >
              Thẻ thuế
            </Button>
            <Button
              variant="ghost"
              size="compact"
              icon={<X className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() => setSelectedIds(new Set())}
            >
              Bỏ chọn
            </Button>
          </div>
        </div>
      )}

      {/* Zero-Result Filter Empty State */}
      {filteredRows.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-ink-primary">
            Không tìm thấy lệnh khớp điều kiện lọc hiện tại
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Thử nới rộng kỳ báo cáo hoặc xóa bộ lọc trạng thái để hiển thị toàn bộ sổ lệnh.
          </p>
          <div className="mt-4">
            <Button variant="secondary" onClick={resetFilters}>
              Xóa bộ lọc
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop High-Density Table (sticky thead + sticky left ID column) */}
          <div className="hidden md:block overflow-x-auto ledger-scroll max-h-[540px]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-20 bg-elevated border-b border-line">
                <tr>
                  <th className="sticky left-0 z-30 w-10 bg-elevated px-3 py-2.5 text-center border-r border-line">
                    <input
                      type="checkbox"
                      aria-label="Chọn tất cả lệnh trong trang"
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
                          'px-3.5 py-2.5 text-[11px] font-mono font-medium uppercase tracking-[0.06em] text-ink-muted whitespace-nowrap',
                          col.align === 'right' ? 'text-right' : 'text-left',
                          col.stickyLeft ? 'sticky left-10 z-20 bg-elevated border-r border-line' : '',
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
                            aria-label={`Sao chép cột ${col.label}`}
                            title={`Sao chép cột ${col.label}`}
                            className="inline-flex h-5 w-5 items-center justify-center text-ink-muted opacity-55 hover:opacity-100 hover:text-ink-primary transition-opacity duration-150"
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
                          'sticky left-0 z-10 w-10 px-3 text-center border-r border-line',
                          isSelected ? 'bg-[#211E19]' : 'bg-surface group-hover:bg-hover',
                          rowPadClass,
                        ].join(' ')}
                      >
                        <input
                          type="checkbox"
                          aria-label={`Chọn lệnh ${tx.id}`}
                          checked={isSelected}
                          onClick={(e) => {
                            shiftPressedRef.current = e.shiftKey;
                            e.stopPropagation();
                          }}
                          onChange={() => {
                            toggleSelectRow(tx.id, idx, shiftPressedRef.current);
                            shiftPressedRef.current = false;
                          }}
                          className="h-4 w-4 rounded-[3px] accent-[#D4A359] cursor-pointer"
                        />
                      </td>

                      {activeColumns.map((col) => {
                        if (col.key === 'id') {
                          return (
                            <td
                              key={col.key}
                              className={[
                                'sticky left-10 z-10 px-3.5 whitespace-nowrap border-r border-line',
                                isSelected ? 'bg-[#211E19]' : 'bg-surface group-hover:bg-hover',
                                rowPadClass,
                              ].join(' ')}
                            >
                              <CopyableValue
                                value={tx.id}
                                label={`mã lệnh ${tx.id}`}
                                className="text-xs font-medium text-ink-primary"
                              />
                            </td>
                          );
                        }
                        if (col.key === 'category') {
                          return (
                            <td key={col.key} className={`px-3.5 max-w-[340px] ${rowPadClass}`}>
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-medium text-ink-primary leading-[1.4] truncate">
                                  {tx.category}
                                </span>
                                {tx.taxDeductible && (
                                  <span className="shrink-0 font-mono text-[11px] leading-[1.4] text-brass border border-brass-border px-1.5 py-1 rounded-[4px]">
                                    Thuế
                                  </span>
                                )}
                              </div>
                              <div className="text-xs leading-[1.4] text-ink-muted truncate mt-0.5">
                                {tx.fundOrCounterparty}
                              </div>
                            </td>
                          );
                        }
                        if (col.key === 'account') {
                          return (
                            <td key={col.key} className={`px-3.5 whitespace-nowrap ${rowPadClass}`}>
                              <div className="text-[13px] leading-[1.4] text-ink-secondary">
                                {tx.accountName}
                              </div>
                              <div className="font-mono text-[11px] tabular-nums text-ink-muted mt-0.5">
                                {tx.accountCode}
                              </div>
                            </td>
                          );
                        }
                        if (col.key === 'recordedAt') {
                          return (
                            <td
                              key={col.key}
                              className={`px-3.5 text-right font-mono text-xs tabular-nums text-ink-secondary whitespace-nowrap ${rowPadClass}`}
                            >
                              {tx.recordedAt}
                            </td>
                          );
                        }
                        if (col.key === 'amount') {
                          return (
                            <td
                              key={col.key}
                              className={[
                                'px-3.5 text-right font-mono text-[13px] font-semibold tabular-nums whitespace-nowrap',
                                tx.amountVnd > 0 ? 'text-status-ok' : 'text-ink-primary',
                                rowPadClass,
                              ].join(' ')}
                            >
                              {formatVnd(tx.amountVnd, true)}
                            </td>
                          );
                        }
                        if (col.key === 'status') {
                          return (
                            <td key={col.key} className={`px-3.5 whitespace-nowrap ${rowPadClass}`}>
                              <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
                            </td>
                          );
                        }
                        if (col.key === 'fee') {
                          return (
                            <td
                              key={col.key}
                              className={`px-3.5 text-right font-mono text-xs tabular-nums text-ink-muted whitespace-nowrap ${rowPadClass}`}
                            >
                              {formatVnd(tx.feeVnd)}
                            </td>
                          );
                        }
                        return (
                          <td
                            key={col.key}
                            className={`px-3.5 text-xs leading-[1.45] text-ink-secondary max-w-[260px] truncate ${rowPadClass}`}
                          >
                            {tx.taxNote}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Ledger Cards (< 768px — 0 horizontal overflow, >= 44px touch targets) */}
          <div className="md:hidden divide-y divide-line">
            {pagedRows.map((tx, idx) => {
              const isSelected = selectedIds.has(tx.id);
              const statusMeta = STATUS_META[tx.status];
              return (
                <div
                  key={tx.id}
                  onClick={() => onSelectRow(tx)}
                  className={`px-4 py-3.5 transition-colors duration-100 ${
                    isSelected ? 'bg-brass-soft' : 'bg-surface active:bg-hover'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectRow(tx.id, idx, e.shiftKey);
                        }}
                        aria-label={`Chọn lệnh ${tx.id}`}
                        className="inline-flex h-11 w-8 -ml-1.5 -mt-2 items-center justify-center shrink-0"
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
                        <div className="font-medium text-sm leading-[1.4] text-ink-primary">
                          {tx.category}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs tabular-nums text-ink-muted">
                          <span>{tx.id}</span>
                          <span>·</span>
                          <span>{tx.recordedAt.slice(0, 10)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          tx.amountVnd > 0 ? 'text-status-ok' : 'text-ink-primary'
                        }`}
                      >
                        {formatVnd(tx.amountVnd, true)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 pl-7 flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-secondary truncate">{tx.accountName}</span>
                    <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-xs">
            <span className="font-mono tabular-nums text-ink-muted">
              Hiển thị {startRowNum}–{endRowNum} / {filteredRows.length} lệnh
            </span>

            <div className="flex items-center gap-2">
              <Combobox<'10' | '25' | '50'>
                ariaLabel="Số dòng mỗi trang"
                value={pageSize}
                onChange={(val) => {
                  setPageSize(val);
                  setPage(1);
                }}
                align="right"
                className="w-[104px]"
                menuMinWidth="min-w-[116px]"
                options={[
                  { value: '10', label: '10 / trang' },
                  { value: '25', label: '25 / trang' },
                  { value: '50', label: '50 / trang' },
                ]}
              />

              <div className="inline-flex items-center gap-1">
                <Button
                  variant="secondary"
                  size="compact"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Trước
                </Button>
                <span className="font-mono tabular-nums text-ink-secondary px-2">
                  {safePage}/{totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="compact"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Sau
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      <TableImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportRows={onImportRows}
      />
    </section>
  );
};
