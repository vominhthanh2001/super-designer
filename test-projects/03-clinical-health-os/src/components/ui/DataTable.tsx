import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  Columns3,
  Copy,
  Download,
  FileJson,
  FileSpreadsheet,
  Lock,
  Rows3,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { PatientRecord, TriageStatus } from '../../types/clinical';
import { Button, IconButton, useActionMorph } from './Button';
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
  critical: { label: 'Cấp cứu ưu tiên', tone: 'critical' },
  waiting_lab: { label: 'Chờ duyệt XN', tone: 'warn' },
  in_exam: { label: 'Đang khám', tone: 'ok' },
  waiting: { label: 'Đang chờ', tone: 'neutral' },
  stable: { label: 'Ổn định', tone: 'ok' },
};

const ALL_COLUMNS: DataTableColumnDef[] = [
  {
    id: 'department',
    label: 'Phân khoa',
    align: 'left',
    defaultVisible: true,
    copyable: true,
    extractText: (r) => `${r.department} — ${r.chiefComplaint}`,
  },
  {
    id: 'vitals',
    label: 'Sinh hiệu',
    align: 'right',
    defaultVisible: true,
    copyable: true,
    extractText: (r) => `SpO2 ${r.vitals.spo2}% · HA ${r.vitals.bpSystolic}/${r.vitals.bpDiastolic} · ${r.vitals.heartRate} l/p`,
  },
  {
    id: 'status',
    label: 'Trạng thái',
    align: 'left',
    defaultVisible: true,
    copyable: true,
    extractText: (r) => STATUS_META[r.status].label,
  },
  {
    id: 'wait',
    label: 'Chờ',
    align: 'right',
    defaultVisible: true,
    copyable: true,
    extractText: (r) => `${r.waitMinutes}`,
  },
  {
    id: 'bloodType',
    label: 'Nhóm máu',
    align: 'left',
    defaultVisible: false,
    copyable: true,
    extractText: (r) => r.bloodType,
  },
  {
    id: 'bhyt',
    label: 'Số BHYT',
    align: 'left',
    defaultVisible: false,
    copyable: true,
    extractText: (r) => r.bhytCode,
  },
  {
    id: 'doctor',
    label: 'Bác sĩ phụ trách',
    align: 'left',
    defaultVisible: false,
    copyable: true,
    extractText: (r) => r.doctor,
  },
];

const STATUS_FILTER_OPTIONS: ComboboxOption<'all' | TriageStatus>[] = [
  { value: 'all', label: 'Mọi trạng thái' },
  { value: 'critical', label: 'Cấp cứu ưu tiên' },
  { value: 'waiting_lab', label: 'Chờ duyệt XN' },
  { value: 'in_exam', label: 'Đang khám' },
  { value: 'waiting', label: 'Đang chờ' },
  { value: 'stable', label: 'Ổn định' },
];

const PAGE_SIZE_OPTIONS: ComboboxOption<string>[] = [
  { value: '10', label: '10 dòng' },
  { value: '25', label: '25 dòng' },
  { value: '50', label: '50 dòng' },
];

function getInitials(name: string): string {
  const clean = name.split('—')[0].trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BN';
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

interface DataTableProps {
  rows: PatientRecord[];
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: 'all' | TriageStatus;
  onStatusFilterChange: (val: 'all' | TriageStatus) => void;
  selectedPatientId: string | null;
  onSelectPatient: (patient: PatientRecord) => void;
  onOpenImport: () => void;
  onBulkMarkStable: (ids: string[]) => void;
  readOnly: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({
  rows,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedPatientId,
  onSelectPatient,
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
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [colMenuMounted, setColMenuMounted] = useState(false);
  const [colMenuVisible, setColMenuVisible] = useState(false);
  const [copiedColId, setCopiedColId] = useState<string | null>(null);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);

  const lastCheckedIndexRef = useRef<number | null>(null);
  const colMenuRef = useRef<HTMLDivElement>(null);

  const copyAllTsvMorph = useActionMorph();
  const copyAllJsonMorph = useActionMorph();
  const exportCsvMorph = useActionMorph();
  const exportJsonMorph = useActionMorph();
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
  }, [search, statusFilter, pageSize]);

  // Prune selection if rows deleted/filtered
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

  // Animated mount/unmount for Column Picker
  useEffect(() => {
    if (colMenuOpen) {
      setColMenuMounted(true);
      const raf = window.requestAnimationFrame(() => setColMenuVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }
    setColMenuVisible(false);
    const timer = window.setTimeout(() => setColMenuMounted(false), 160);
    return () => window.clearTimeout(timer);
  }, [colMenuOpen]);

  useEffect(() => {
    if (!colMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (!colMenuRef.current?.contains(e.target as Node)) setColMenuOpen(false);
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
      const headers = ['Mã BN', 'Họ tên', ...activeColumns.map((c) => c.label)];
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
      const headers = ['Mã BN', 'Họ tên', ...activeColumns.map((c) => c.label)].map(escape);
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

  const selectedRows = useMemo(
    () => rows.filter((r) => selectedIds.has(r.id)),
    [rows, selectedIds]
  );

  const rowPadY = density === 'compact' ? 'py-2' : 'py-3';

  return (
    <div className="rounded-[10px] border border-line bg-surface">
      {/* Toolbar: exact same-row h-11 sm:h-9 parity */}
      <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-2 border-b border-line px-3 py-2.5">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 min-w-0">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm bệnh nhân, mã BN..."
            aria-label="Tìm kiếm hàng đợi khám"
            wrapperClassName="w-full sm:w-[162px]"
            leadingIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
          />
          <Combobox
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS}
            onChange={onStatusFilterChange}
            ariaLabel="Lọc theo trạng thái lâm sàng"
            className="w-full sm:w-[154px]"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0">
          {/* Column Picker */}
          <div ref={colMenuRef} className="relative">
            <Button
              variant="secondary"
              onClick={() => setColMenuOpen((prev) => !prev)}
              icon={<Columns3 className="h-4 w-4" strokeWidth={1.5} />}
            >
              Cột ({activeColumns.length + 2})
            </Button>
            {colMenuMounted && (
              <div
                className={`combobox-menu-panel absolute right-0 top-full z-40 mt-1.5 w-[224px] origin-top rounded-[8px] border border-line-strong bg-surface p-1.5 shadow-popover ${
                  colMenuVisible
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 -translate-y-1 scale-[0.98] pointer-events-none'
                }`}
              >
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Cột hiển thị
                </div>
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
            )}
          </div>

          <Button
            variant="secondary"
            onClick={() =>
              setDensity((d) => (d === 'comfortable' ? 'compact' : 'comfortable'))
            }
            icon={<Rows3 className="h-4 w-4" strokeWidth={1.5} />}
          >
            {density === 'compact' ? 'Gọn' : 'Thoải mái'}
          </Button>

          <IconButton
            label="Chép toàn bộ TSV"
            variant="secondary"
            actionState={copyAllTsvMorph.state}
            onClick={() =>
              copyAllTsvMorph.trigger(() => {
                copyTextSafely(buildTsv(rows));
              }, 220)
            }
            icon={<Copy className="h-4 w-4" strokeWidth={1.5} />}
          />

          <IconButton
            label="Chép toàn bộ JSON"
            variant="secondary"
            actionState={copyAllJsonMorph.state}
            onClick={() =>
              copyAllJsonMorph.trigger(() => {
                copyTextSafely(JSON.stringify(rows, null, 2));
              }, 220)
            }
            icon={<FileJson className="h-4 w-4" strokeWidth={1.5} />}
          />

          <IconButton
            label="Xuất CSV (UTF-8)"
            variant="secondary"
            actionState={exportCsvMorph.state}
            onClick={() =>
              exportCsvMorph.trigger(() => {
                downloadFile(
                  'antam-hang-doi-kham.csv',
                  buildCsv(rows),
                  'text/csv;charset=utf-8;'
                );
              }, 260)
            }
            icon={<FileSpreadsheet className="h-4 w-4" strokeWidth={1.5} />}
          />

          <IconButton
            label="Xuất JSON"
            variant="secondary"
            actionState={exportJsonMorph.state}
            onClick={() =>
              exportJsonMorph.trigger(() => {
                downloadFile(
                  'antam-hang-doi-kham.json',
                  JSON.stringify(rows, null, 2),
                  'application/json;charset=utf-8;'
                );
              }, 260)
            }
            icon={<Download className="h-4 w-4" strokeWidth={1.5} />}
          />

          <Button
            variant="primary"
            disabled={readOnly}
            onClick={onOpenImport}
            icon={
              readOnly ? (
                <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <Upload className="h-4 w-4" strokeWidth={1.5} />
              )
            }
          >
            Nhập hồ sơ
          </Button>
        </div>
      </div>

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
                  aria-label="Chọn toàn bộ trang"
                  className="h-4 w-4 accent-[#0F6E65]"
                />
              </th>
              <th className="sticky left-10 z-30 min-w-[178px] max-w-[190px] bg-band px-2 py-2.5 shadow-[1px_0_0_rgba(17,24,22,0.08)]">
                <div className="flex items-center justify-between gap-1.5">
                  <span>Bệnh nhân</span>
                  <button
                    type="button"
                    onClick={() => copyColumn('patient', (r) => `${r.id}\t${r.fullName}`)}
                    aria-label="Chép cột bệnh nhân"
                    title="Chép cột bệnh nhân"
                    className="inline-flex h-6 w-6 items-center justify-center bg-transparent text-ink-muted opacity-55 transition-opacity duration-150 hover:opacity-100 hover:text-ink-primary"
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
                  className={`whitespace-nowrap px-2 py-2.5 ${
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
                        aria-label={`Chép cột ${col.label}`}
                        title={`Chép cột ${col.label}`}
                        className="inline-flex h-6 w-6 items-center justify-center bg-transparent text-ink-muted opacity-55 transition-opacity duration-150 hover:opacity-100 hover:text-ink-primary"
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

              <th className="w-[62px] px-2 py-2.5 text-right">Thao tác</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {paginatedRows.map((row, rowIdx) => {
              const isChecked = selectedIds.has(row.id);
              const isActive = selectedPatientId === row.id;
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
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      onClick={(e) => toggleSelectRow(rowIdx, row.id, e.shiftKey)}
                      aria-label={`Chọn ${row.fullName}`}
                      className="h-4 w-4 accent-[#0F6E65]"
                    />
                  </td>

                  <td
                    className={`sticky left-10 z-10 max-w-[190px] px-2 ${rowPadY} shadow-[1px_0_0_rgba(17,24,22,0.08)] ${stickyBg}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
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
                        <div className="flex items-center gap-1.5 text-xs text-ink-muted leading-[1.4]">
                          <CopyableValue
                            value={row.id}
                            label={`Chép mã ${row.id}`}
                            className="text-xs text-ink-secondary"
                          />
                          <span>·</span>
                          <span className="tabular-nums">
                            {row.age}t · {row.gender}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {activeColumns.map((col) => {
                    if (col.id === 'department') {
                      return (
                        <td key={col.id} className={`max-w-[162px] px-2 ${rowPadY}`}>
                          <div className="font-medium text-ink-primary leading-[1.4] truncate">
                            {row.department}
                          </div>
                          <div className="text-xs text-ink-muted leading-[1.4] truncate">
                            {row.chiefComplaint}
                          </div>
                        </td>
                      );
                    }
                    if (col.id === 'vitals') {
                      const lowSpo2 = row.vitals.spo2 < 95;
                      return (
                        <td
                          key={col.id}
                          className={`whitespace-nowrap px-2 ${rowPadY} text-right tabular-mono`}
                        >
                          <div
                            className={`text-[13px] font-medium leading-[1.4] ${
                              lowSpo2 ? 'text-status-badInk font-semibold' : 'text-ink-primary'
                            }`}
                          >
                            {row.vitals.spo2}% · {row.vitals.heartRate} l/p
                          </div>
                          <div className="text-xs text-ink-muted leading-[1.4]">
                            {row.vitals.bpSystolic}/{row.vitals.bpDiastolic} mmHg
                          </div>
                        </td>
                      );
                    }
                    if (col.id === 'status') {
                      return (
                        <td key={col.id} className={`whitespace-nowrap px-2 ${rowPadY}`}>
                          <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
                        </td>
                      );
                    }
                    if (col.id === 'wait') {
                      return (
                        <td
                          key={col.id}
                          className={`whitespace-nowrap px-2 ${rowPadY} text-right tabular-mono`}
                        >
                          <div className="text-[13px] font-medium text-ink-primary leading-[1.4]">
                            {row.waitMinutes} phút
                          </div>
                          <div className="text-xs text-ink-muted leading-[1.4]">
                            Vào {row.arrivalTime}
                          </div>
                        </td>
                      );
                    }
                    if (col.id === 'bloodType') {
                      return (
                        <td
                          key={col.id}
                          className={`whitespace-nowrap px-3 ${rowPadY} tabular-mono font-medium text-ink-primary`}
                        >
                          {row.bloodType}
                        </td>
                      );
                    }
                    if (col.id === 'bhyt') {
                      return (
                        <td
                          key={col.id}
                          className={`whitespace-nowrap px-3 ${rowPadY} tabular-mono text-xs text-ink-secondary`}
                        >
                          {row.bhytCode}
                        </td>
                      );
                    }
                    return (
                      <td
                        key={col.id}
                        className={`whitespace-nowrap px-3 ${rowPadY} text-xs text-ink-secondary`}
                      >
                        {row.doctor}
                      </td>
                    );
                  })}

                  <td
                    onClick={(e) => e.stopPropagation()}
                    className={`whitespace-nowrap px-3 ${rowPadY} text-right`}
                  >
                    <div className="inline-flex items-center justify-end gap-0.5">
                      <button
                        type="button"
                        onClick={(e) => copySingleRow(e, row)}
                        aria-label={`Chép dòng ${row.id}`}
                        title="Chép dòng (TSV)"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] text-ink-muted hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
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
                        aria-label={`Mở hồ sơ ${row.fullName}`}
                        title="Xem hồ sơ"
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

      {/* Mobile Stacked Summary Cards (< md, 375x812 clean, >= 44px touch targets) */}
      <div className="divide-y divide-line md:hidden">
        {paginatedRows.map((row) => {
          const statusMeta = STATUS_META[row.status];
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => onSelectPatient(row)}
              className="flex min-h-[72px] w-full flex-col gap-2 px-3.5 py-3 text-left transition-colors active:bg-subtle"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-[1.4] text-ink-primary">
                    {row.fullName}
                  </div>
                  <div className="mt-0.5 tabular-mono text-xs text-ink-muted">
                    {row.id} · {row.department}
                  </div>
                </div>
                <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary">
                <span className="truncate">{row.chiefComplaint}</span>
                <span className="tabular-mono shrink-0 font-medium text-ink-primary">
                  SpO2 {row.vitals.spo2}% · {row.waitMinutes}p
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 sm:px-4 py-2.5 text-xs text-ink-secondary">
        <span className="tabular-mono">
          Hiển thị {rows.length === 0 ? 0 : (safePage - 1) * numericPageSize + 1}–
          {Math.min(safePage * numericPageSize, rows.length)} / {rows.length} hồ sơ
        </span>

        <div className="flex items-center gap-2">
          <Combobox
            value={pageSize}
            options={PAGE_SIZE_OPTIONS}
            onChange={setPageSize}
            ariaLabel="Số dòng mỗi trang"
            menuAlign="right"
            className="w-[108px]"
          />
          <div className="inline-flex items-center gap-1">
            <Button
              variant="secondary"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Trước
            </Button>
            <span className="tabular-mono px-2 text-ink-primary">
              {safePage}/{totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Sau
            </Button>
          </div>
        </div>
      </div>

      {/* Floating Contextual Bulk-Action Bar */}
      {selectedRows.length > 0 && (
        <div className="fixed bottom-3 left-1/2 z-30 w-[calc(100%-24px)] max-w-[660px] -translate-x-1/2 safe-pb-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-line-strong bg-ink-primary px-3.5 py-2 text-surface shadow-floatbar reveal-from-bottom">
            <div className="flex items-center gap-2">
              <span className="tabular-mono text-xs font-semibold">
                Đã chọn {selectedRows.length} hồ sơ
              </span>
              <span className="hidden sm:inline text-xs text-band/80">
                (Giữ Shift để chọn dải)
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
                Chép TSV
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  downloadFile(
                    `antam-chon-${selectedRows.length}.csv`,
                    buildCsv(selectedRows),
                    'text/csv;charset=utf-8;'
                  )
                }
                icon={<Download className="h-3.5 w-3.5" strokeWidth={1.5} />}
              >
                Xuất CSV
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
                Chuyển ổn định
              </Button>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                aria-label="Bỏ chọn tất cả"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] text-band hover:text-surface"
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
