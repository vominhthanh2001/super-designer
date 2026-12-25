import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Check,
  Columns3,
  Copy,
  Download,
  FileSpreadsheet,
  Lock,
  RefreshCw,
  RotateCcw,
  Search,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { DemoSystemState, DriverVehicle, TransferHub, Waybill, WaybillStatus } from '../types';
import {
  STATUS_META,
  formatDelay,
  formatKg,
  formatVnd,
  safeCopyText,
} from '../utils/format';
import { buildTsvFromWaybills, exportWaybillsCsv, exportWaybillsXlsx } from '../utils/excel';
import { Button, ButtonActionState } from './ui/Button';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { StatusBadge } from './ui/StatusBadge';

export interface TableFilters {
  query: string;
  route: string;
  hub: string;
  status: string;
  driver: string;
  codOnlyPending: boolean;
  slotHour: number | null;
}

type OptionalCol = 'sender' | 'shippingFee' | 'hubCode' | 'codState';

type SortKey = 'priority' | 'eta' | 'cod' | 'weight' | 'code';

interface WaybillTableProps {
  waybills: Waybill[];
  allWaybillsCount: number;
  allRoutes: string[];
  drivers: DriverVehicle[];
  hubs: TransferHub[];
  driverMap: Map<string, DriverVehicle>;
  filters: TableFilters;
  onFiltersChange: (next: TableFilters) => void;
  onResetFilters: () => void;
  selectedIds: Set<string>;
  onSelectedIdsChange: (next: Set<string>) => void;
  onOpenWaybill: (w: Waybill) => void;
  onOpenImport: () => void;
  onOpenBulkAssign: () => void;
  onBulkReconcile: () => void;
  systemState: DemoSystemState;
  onRetry: () => void;
  readOnly: boolean;
}

function CopyColBtn({ label, getValues }: { label: string; getValues: () => string[] }) {
  const [done, setDone] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const onCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await safeCopyText(getValues().join('\n'));
    if (!ok) return;
    setDone(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setDone(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      title={`Chép cột ${label}`}
      aria-label={`Sao chép toàn bộ cột ${label}`}
      className="inline-flex items-center justify-center p-0.5 text-ink-3 opacity-50 hover:opacity-100 hover:text-ink transition-opacity rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
    >
      {done ? <Check className="w-3 h-3 text-ok-ink" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

export function WaybillTable({
  waybills,
  allWaybillsCount,
  allRoutes,
  drivers,
  hubs,
  driverMap,
  filters,
  onFiltersChange,
  onResetFilters,
  selectedIds,
  onSelectedIdsChange,
  onOpenWaybill,
  onOpenImport,
  onOpenBulkAssign,
  onBulkReconcile,
  systemState,
  onRetry,
  readOnly,
}: WaybillTableProps) {
  const [density, setDensity] = useState<'compact' | 'comfortable'>('comfortable');
  const [sortKey, setSortKey] = useState<SortKey>('priority');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [copyState, setCopyState] = useState<ButtonActionState>('idle');
  const [visibleCols, setVisibleCols] = useState<Record<OptionalCol, boolean>>({
    sender: false,
    shippingFee: false,
    hubCode: false,
    codState: false,
  });
  const lastClickedIdxRef = useRef<number | null>(null);
  const colMenuRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target as Node)) {
        setColPickerOpen(false);
      }
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setColPickerOpen(false);
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const routeOptions: ComboboxOption[] = useMemo(
    () => [
      { value: 'all', label: 'Tất cả tuyến' },
      ...allRoutes.map((r) => ({ value: r, label: r })),
    ],
    [allRoutes],
  );

  const hubOptions: ComboboxOption[] = useMemo(
    () => [
      { value: 'all', label: 'Tất cả kho' },
      ...hubs.map((h) => ({ value: h.code, label: h.shortName, meta: h.code })),
    ],
    [hubs],
  );

  const statusOptions: ComboboxOption[] = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'urgent', label: 'Trễ hẹn & Sự cố' },
    ...(Object.keys(STATUS_META) as WaybillStatus[]).map((k) => ({
      value: k,
      label: STATUS_META[k].label,
    })),
  ];

  const driverOptions: ComboboxOption[] = useMemo(
    () => [
      { value: 'all', label: 'Tất cả tài xế' },
      { value: 'unassigned', label: 'Chưa gán tài xế' },
      ...drivers.map((d) => ({ value: d.id, label: d.name, meta: d.plate })),
    ],
    [drivers],
  );

  const sortedRows = useMemo(() => {
    const arr = [...waybills];
    const dir = sortDir === 'asc' ? 1 : -1;
    arr.sort((a, b) => {
      if (sortKey === 'priority') {
        const diff = STATUS_META[a.status].rank - STATUS_META[b.status].rank;
        if (diff !== 0) return diff * dir;
        return (b.delayMinutes - a.delayMinutes) * dir;
      }
      if (sortKey === 'eta') return a.etaTime.localeCompare(b.etaTime) * dir;
      if (sortKey === 'cod') return (a.codAmount - b.codAmount) * dir;
      if (sortKey === 'weight') return (a.weightKg - b.weightKg) * dir;
      return a.code.localeCompare(b.code) * dir;
    });
    return arr;
  }, [waybills, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'cod' || key === 'weight' ? 'desc' : 'asc');
    }
  };

  const allFilteredSelected =
    sortedRows.length > 0 && sortedRows.every((w) => selectedIds.has(w.id));

  const toggleSelectAll = () => {
    const next = new Set(selectedIds);
    if (allFilteredSelected) {
      sortedRows.forEach((w) => next.delete(w.id));
    } else {
      sortedRows.forEach((w) => next.add(w.id));
    }
    onSelectedIdsChange(next);
  };

  const toggleRowSelect = (idx: number, id: string, shiftKey: boolean) => {
    const next = new Set(selectedIds);
    if (shiftKey && lastClickedIdxRef.current !== null) {
      const start = Math.min(lastClickedIdxRef.current, idx);
      const end = Math.max(lastClickedIdxRef.current, idx);
      const targetState = !selectedIds.has(id);
      for (let i = start; i <= end; i++) {
        const rid = sortedRows[i]?.id;
        if (!rid) continue;
        if (targetState) next.add(rid);
        else next.delete(rid);
      }
    } else {
      if (next.has(id)) next.delete(id);
      else next.add(id);
    }
    lastClickedIdxRef.current = idx;
    onSelectedIdsChange(next);
  };

  const selectedRows = useMemo(
    () => sortedRows.filter((w) => selectedIds.has(w.id)),
    [sortedRows, selectedIds],
  );

  const handleCopyAllTsv = async (rowsToCopy: Waybill[]) => {
    const ok = await safeCopyText(buildTsvFromWaybills(rowsToCopy, driverMap));
    setCopyState(ok ? 'success' : 'error');
    window.setTimeout(() => setCopyState('idle'), 1200);
  };

  const handleCopyJson = async (rowsToCopy: Waybill[]) => {
    const ok = await safeCopyText(JSON.stringify(rowsToCopy, null, 2));
    setCopyState(ok ? 'success' : 'error');
    window.setTimeout(() => setCopyState('idle'), 1200);
  };

  const hasActiveFilter =
    Boolean(filters.query.trim()) ||
    filters.route !== 'all' ||
    filters.hub !== 'all' ||
    filters.status !== 'all' ||
    filters.driver !== 'all' ||
    filters.codOnlyPending ||
    filters.slotHour !== null;

  const rowPad = density === 'compact' ? 'py-2' : 'py-3';
  const toggleOptionalCol = (key: OptionalCol) =>
    setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="bg-surface border border-line rounded-lg overflow-visible">
      {readOnly && (
        <div className="flex items-center gap-2 px-3.5 py-2 bg-subtle border-b border-line rounded-t-lg text-[12px] text-ink-2 leading-[1.45]">
          <Lock className="w-3.5 h-3.5 text-ink-3 shrink-0" aria-hidden="true" />
          <span>Chế độ chỉ xem (Vai trò Kiểm soát viên): tắt nút sửa đổi và nhập dữ liệu.</span>
        </div>
      )}

      {/* Toolbar: strict h-11 sm:h-9 parity across every control */}
      <div className="relative z-30 p-3 border-b border-line flex flex-col gap-2.5 bg-surface rounded-t-lg">
        <div className="relative z-20 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[210px] sm:max-w-[270px]">
            <Search
              className="w-4 h-4 text-ink-3 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
              placeholder="Mã đơn, khách, SĐT, biển số..."
              aria-label="Tìm kiếm vận đơn"
              className="w-full h-11 sm:h-9 pl-8 pr-8 rounded-md border border-line bg-surface text-ink placeholder:text-ink-3 leading-[1.45] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:border-accent"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => onFiltersChange({ ...filters, query: '' })}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-3 hover:text-ink"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <Combobox
            ariaLabel="Lọc theo tuyến tỉnh thành"
            value={filters.route}
            onChange={(route) => onFiltersChange({ ...filters, route })}
            options={routeOptions}
            className="w-[calc(50%-4px)] sm:w-auto sm:min-w-[148px]"
            menuMinWidth={210}
          />

          <Combobox
            ariaLabel="Lọc theo kho trung chuyển"
            value={filters.hub}
            onChange={(hub) => onFiltersChange({ ...filters, hub })}
            options={hubOptions}
            className="w-[calc(50%-4px)] sm:w-auto sm:min-w-[136px]"
            menuMinWidth={200}
          />

          <Combobox
            ariaLabel="Lọc theo trạng thái"
            value={filters.status}
            onChange={(status) => onFiltersChange({ ...filters, status })}
            options={statusOptions}
            className="w-[calc(50%-4px)] sm:w-auto sm:min-w-[142px]"
            menuMinWidth={185}
          />

          <Combobox
            ariaLabel="Lọc theo tài xế"
            value={filters.driver}
            onChange={(driver) => onFiltersChange({ ...filters, driver })}
            options={driverOptions}
            className="w-[calc(50%-4px)] sm:w-auto sm:min-w-[148px]"
            menuMinWidth={220}
          />

          {hasActiveFilter && (
            <Button variant="ghost" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={onResetFilters}>
              Đặt lại
            </Button>
          )}
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[12px] text-ink-2 tabular-nums leading-[1.45]">
            <span className="font-semibold text-ink">{sortedRows.length}</span>
            <span>/ {allWaybillsCount} vận đơn</span>
            {filters.slotHour !== null && (
              <button
                type="button"
                onClick={() => onFiltersChange({ ...filters, slotHour: null })}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-soft text-accent border border-accent-line text-[11px] font-medium leading-[1.45]"
              >
                Khung {String(filters.slotHour).padStart(2, '0')}:00–{String(filters.slotHour + 2).padStart(2, '0')}:00
                <X className="w-3 h-3" />
              </button>
            )}
            {filters.codOnlyPending && (
              <button
                type="button"
                onClick={() => onFiltersChange({ ...filters, codOnlyPending: false })}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-soft text-accent border border-accent-line text-[11px] font-medium leading-[1.45]"
              >
                COD chưa đối soát
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Column Picker */}
            <div ref={colMenuRef} className="relative">
              <Button
                variant="secondary"
                icon={<Columns3 className="w-3.5 h-3.5" />}
                onClick={() => setColPickerOpen((v) => !v)}
                aria-expanded={colPickerOpen}
              >
                Cột
              </Button>
              {colPickerOpen && (
                <div
                  data-popover="true"
                  className="popover-surface absolute right-0 top-[calc(100%+4px)] z-40 w-52 rounded-md border border-line bg-surface shadow-popover py-1.5"
                  data-open={true}
                >
                  <div className="px-3 py-1 text-[11px] font-medium uppercase tracking-[0.04em] text-ink-3">
                    Cột bổ sung
                  </div>
                  {(
                    [
                      ['sender', 'Người gửi riêng'],
                      ['hubCode', 'Kho trung chuyển'],
                      ['shippingFee', 'Cước vận chuyển'],
                      ['codState', 'Trạng thái đối soát'],
                    ] as Array<[OptionalCol, string]>
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleOptionalCol(key)}
                      className="w-full px-3 py-2 sm:py-1.5 text-left text-[13px] text-ink flex items-center justify-between hover:bg-subtle leading-[1.4]"
                    >
                      <span>{label}</span>
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          visibleCols[key] ? 'bg-accent border-accent text-white' : 'border-line-strong bg-surface'
                        }`}
                      >
                        {visibleCols[key] && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  ))}
                  <div className="border-t border-line mt-1.5 pt-1.5 px-3 flex items-center justify-between">
                    <span className="text-[12px] text-ink-2">Mật độ</span>
                    <button
                      type="button"
                      onClick={() => setDensity((d) => (d === 'compact' ? 'comfortable' : 'compact'))}
                      className="text-[12px] font-semibold text-accent hover:underline"
                    >
                      {density === 'compact' ? 'Gọn (42px)' : 'Chuẩn (54px)'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <Button
              variant="secondary"
              icon={<Copy className="w-3.5 h-3.5" />}
              actionState={copyState}
              onClick={() => handleCopyAllTsv(sortedRows)}
              title="Sao chép bảng dạng TSV dán thẳng vào Excel"
            >
              Chép TSV
            </Button>

            <div ref={exportMenuRef} className="relative">
              <Button
                variant="secondary"
                icon={<Download className="w-3.5 h-3.5" />}
                onClick={() => setExportMenuOpen((v) => !v)}
                aria-expanded={exportMenuOpen}
              >
                Xuất bảng
              </Button>
              {exportMenuOpen && (
                <div
                  data-popover="true"
                  data-open={true}
                  className="popover-surface absolute right-0 top-[calc(100%+4px)] z-40 w-48 rounded-md border border-line bg-surface shadow-popover py-1"
                >
                  <button
                    type="button"
                    onClick={() => {
                      exportWaybillsXlsx(sortedRows, driverMap);
                      setExportMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 sm:py-1.5 text-left text-[13px] text-ink hover:bg-subtle flex items-center gap-2 leading-[1.4]"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-ok-ink" />
                    Excel (.xlsx)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportWaybillsCsv(sortedRows, driverMap);
                      setExportMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 sm:py-1.5 text-left text-[13px] text-ink hover:bg-subtle flex items-center gap-2 leading-[1.4]"
                  >
                    <Download className="w-3.5 h-3.5 text-ink-2" />
                    CSV (UTF-8 Excel)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleCopyJson(sortedRows);
                      setExportMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 sm:py-1.5 text-left text-[13px] text-ink hover:bg-subtle flex items-center gap-2 leading-[1.4]"
                  >
                    <Copy className="w-3.5 h-3.5 text-ink-2" />
                    Chép JSON
                  </button>
                </div>
              )}
            </div>

            <Button
              variant="primary"
              icon={<Upload className="w-3.5 h-3.5" />}
              disabled={readOnly}
              onClick={onOpenImport}
            >
              Nhập Excel
            </Button>
          </div>
        </div>
      </div>

      {/* State Handling */}
      {systemState === 'loading' ? (
        <div className="p-4 space-y-3" aria-busy="true" aria-label="Đang tải danh sách vận đơn">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="grid grid-cols-12 gap-3 items-center h-[48px]">
              <div className="col-span-2 h-4 skeleton-bar" />
              <div className="col-span-3 h-4 skeleton-bar" />
              <div className="col-span-2 h-4 skeleton-bar" />
              <div className="col-span-2 h-4 skeleton-bar" />
              <div className="col-span-2 h-4 skeleton-bar" />
              <div className="col-span-1 h-6 skeleton-bar rounded-full" />
            </div>
          ))}
        </div>
      ) : systemState === 'error' ? (
        <div className="py-12 px-4 text-center flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-bad-bg border border-bad-line flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-bad-ink" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[14px] font-semibold text-ink">Không thể đồng bộ vận đơn từ máy chủ</p>
            <p className="text-[13px] text-ink-2 mt-0.5">Bộ lọc và các đơn bạn đang chọn vẫn được giữ nguyên.</p>
          </div>
          <Button variant="primary" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={onRetry}>
            Thử lại
          </Button>
        </div>
      ) : sortedRows.length === 0 ? (
        <div className="py-12 px-4 text-center flex flex-col items-center gap-3">
          <p className="text-[14px] font-semibold text-ink">Không tìm thấy vận đơn phù hợp</p>
          <p className="text-[13px] text-ink-2 max-w-md">
            Bộ lọc hiện tại quá hẹp hoặc từ khóa không khớp mã vận đơn, người nhận hay biển số xe nào.
          </p>
          <Button variant="secondary" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={onResetFilters}>
            Đặt lại bộ lọc
          </Button>
        </div>
      ) : (
        <>
          {/* Desktop Table: 7 default <th> columns */}
          <div className="hidden md:block overflow-x-auto data-table-scroll">
            <table className="w-full border-collapse text-left min-w-[960px]">
              <thead className="sticky top-0 z-20 bg-subtle border-b border-line text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-2">
                <tr>
                  <th className="w-10 px-3 py-2.5 sticky left-0 z-30 bg-subtle">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAll}
                      aria-label="Chọn tất cả vận đơn đang hiển thị"
                      className="w-4 h-4 accent-[#B93815] rounded cursor-pointer align-middle"
                    />
                  </th>
                  <th className="min-w-[205px] px-3 py-1.5 sticky left-10 z-30 bg-subtle sticky-col-shadow">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('code')}
                        className="inline-flex items-center gap-1 py-1 leading-[1.4] hover:text-ink"
                      >
                        <span>Vận đơn &amp; Người gửi</span>
                        <ArrowUpDown className="w-3 h-3 text-ink-3" />
                      </button>
                      <CopyColBtn label="mã vận đơn" getValues={() => sortedRows.map((w) => w.code)} />
                    </div>
                  </th>
                  {visibleCols.sender && (
                    <th className="min-w-[180px] px-3 py-1.5">Người gửi</th>
                  )}
                  <th className="min-w-[220px] px-3 py-1.5">
                    <div className="flex items-center gap-1.5">
                      <span>Người nhận &amp; Tuyến</span>
                      <CopyColBtn label="người nhận" getValues={() => sortedRows.map((w) => w.receiverName)} />
                    </div>
                  </th>
                  {visibleCols.hubCode && (
                    <th className="min-w-[100px] px-3 py-1.5">Kho TC</th>
                  )}
                  <th className="min-w-[155px] px-3 py-1.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <CopyColBtn label="COD" getValues={() => sortedRows.map((w) => String(w.codAmount))} />
                      <button
                        type="button"
                        onClick={() => toggleSort('cod')}
                        className="inline-flex items-center gap-1 py-1 leading-[1.4] hover:text-ink"
                      >
                        <span>Khối lượng &amp; COD</span>
                        <ArrowUpDown className="w-3 h-3 text-ink-3" />
                      </button>
                    </div>
                  </th>
                  {visibleCols.shippingFee && (
                    <th className="min-w-[115px] px-3 py-1.5 text-right">Cước phí</th>
                  )}
                  {visibleCols.codState && (
                    <th className="min-w-[120px] px-3 py-1.5">Đối soát</th>
                  )}
                  <th className="min-w-[165px] px-3 py-1.5">Tài xế &amp; Xe</th>
                  <th className="min-w-[120px] px-3 py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('eta')}
                      className="inline-flex items-center gap-1 py-1 leading-[1.4] hover:text-ink"
                    >
                      <span>Hạn giao</span>
                      <ArrowUpDown className="w-3 h-3 text-ink-3" />
                    </button>
                  </th>
                  <th className="min-w-[130px] px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('priority')}
                      className="inline-flex items-center gap-1 py-1 leading-[1.4] hover:text-ink"
                    >
                      <span>Trạng thái</span>
                      <ArrowUpDown className="w-3 h-3 text-ink-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {sortedRows.map((w, idx) => {
                  const isSelected = selectedIds.has(w.id);
                  const driver = w.driverId ? driverMap.get(w.driverId) : undefined;
                  const rowBg = isSelected ? 'bg-accent-soft/55' : 'bg-surface hover:bg-subtle/50';
                  const stickyBg = isSelected ? 'bg-[#FDF0EB]' : 'bg-surface group-hover/row:bg-[#F7F8FA]';
                  return (
                    <tr
                      key={w.id}
                      onClick={() => onOpenWaybill(w)}
                      className={`group/row cursor-pointer transition-colors ${rowBg}`}
                    >
                      <td
                        className={`px-3 ${rowPad} sticky left-0 z-10 ${stickyBg}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => undefined}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleRowSelect(idx, w.id, e.shiftKey);
                          }}
                          aria-label={`Chọn vận đơn ${w.code}`}
                          className="w-4 h-4 accent-[#B93815] rounded cursor-pointer align-middle"
                        />
                      </td>
                      <td className={`px-3 ${rowPad} sticky left-10 z-10 sticky-col-shadow max-w-[235px] ${stickyBg}`}>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <CopyableValue
                            value={w.code}
                            label="mã vận đơn"
                            mono
                            className="text-[13px] font-semibold text-ink"
                          />
                          <span className="text-[12px] text-ink-3 truncate leading-[1.4]" title={w.senderName}>
                            {w.senderName}
                          </span>
                        </div>
                      </td>
                      {visibleCols.sender && (
                        <td className={`px-3 ${rowPad} max-w-[210px]`}>
                          <div className="truncate font-medium text-ink">{w.senderName}</div>
                          <div className="text-[12px] font-mono tabular-nums text-ink-3">{w.senderPhone}</div>
                        </td>
                      )}
                      <td className={`px-3 ${rowPad} max-w-[250px]`}>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-medium text-ink truncate leading-[1.4]" title={w.receiverName}>
                            {w.receiverName}
                          </span>
                          <span className="text-[12px] text-ink-3 truncate leading-[1.4]">
                            {w.routeLabel} · <span className="font-mono text-[11px]">{w.hubCode}</span>
                          </span>
                        </div>
                      </td>
                      {visibleCols.hubCode && (
                        <td className={`px-3 ${rowPad} font-mono text-[12px] text-ink-2 whitespace-nowrap`}>
                          {w.hubCode}
                        </td>
                      )}
                      <td className={`px-3 ${rowPad} text-right tabular-nums whitespace-nowrap`}>
                        <div className="font-semibold text-ink leading-[1.4]">
                          {w.codAmount > 0 ? formatVnd(w.codAmount) : '0 ₫'}
                        </div>
                        <div className="text-[12px] text-ink-3 leading-[1.4]">
                          {formatKg(w.weightKg)} · {formatVnd(w.shippingFee + w.extraFee)}
                        </div>
                      </td>
                      {visibleCols.shippingFee && (
                        <td className={`px-3 ${rowPad} text-right tabular-nums text-ink-2 whitespace-nowrap`}>
                          {formatVnd(w.shippingFee + w.extraFee)}
                        </td>
                      )}
                      {visibleCols.codState && (
                        <td className={`px-3 ${rowPad} text-[12px] text-ink-2 whitespace-nowrap`}>
                          {w.codAmount === 0 ? 'Trả trước' : w.codReconciled ? 'Đã đối soát' : 'Chờ đối soát'}
                        </td>
                      )}
                      <td className={`px-3 ${rowPad} whitespace-nowrap`}>
                        {driver ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="font-medium text-ink leading-[1.4]">{driver.name}</span>
                            <span className="font-mono text-[11px] text-ink-3 tabular-nums leading-[1.4]">
                              {driver.plate}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[12px] font-medium text-accent">Chưa gán xe</span>
                        )}
                      </td>
                      <td className={`px-3 ${rowPad} text-right tabular-nums whitespace-nowrap`}>
                        <div className="font-medium text-ink leading-[1.4]">
                          {w.etaTime} <span className="text-ink-3 text-[12px]">{w.etaDate}</span>
                        </div>
                        <div
                          className={`text-[12px] leading-[1.4] ${
                            w.delayMinutes > 0 ? 'text-bad-ink font-medium' : 'text-ink-3'
                          }`}
                        >
                          {w.delayMinutes > 0 ? formatDelay(w.delayMinutes) : `${w.packages} kiện`}
                        </div>
                      </td>
                      <td className={`px-3 ${rowPad} whitespace-nowrap`}>
                        <StatusBadge status={w.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card List */}
          <div className="md:hidden divide-y divide-line">
            {sortedRows.map((w) => {
              const driver = w.driverId ? driverMap.get(w.driverId) : undefined;
              const isSelected = selectedIds.has(w.id);
              return (
                <div
                  key={w.id}
                  onClick={() => onOpenWaybill(w)}
                  className={`p-3.5 flex flex-col gap-2 cursor-pointer transition-colors ${
                    isSelected ? 'bg-accent-soft/60' : 'bg-surface active:bg-subtle'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          const next = new Set(selectedIds);
                          if (next.has(w.id)) next.delete(w.id);
                          else next.add(w.id);
                          onSelectedIdsChange(next);
                        }}
                        aria-label={`Chọn vận đơn ${w.code}`}
                        className="w-5 h-5 accent-[#B93815] rounded shrink-0"
                      />
                      <CopyableValue value={w.code} label="mã vận đơn" mono className="text-[13px] font-semibold text-ink" />
                    </div>
                    <StatusBadge status={w.status} />
                  </div>
                  <div className="pl-7 min-w-0">
                    <p className="text-[14px] font-medium text-ink truncate leading-[1.4]">{w.receiverName}</p>
                    <p className="text-[12px] text-ink-3 truncate leading-[1.4]">
                      {w.routeLabel} · {w.hubCode}
                    </p>
                  </div>
                  <div className="pl-7 flex items-center justify-between gap-2 text-[12px] tabular-nums">
                    <span className="text-ink-2 truncate">
                      {driver ? `${driver.name} (${driver.plate})` : <span className="text-accent font-medium">Chưa gán xe</span>}
                    </span>
                    <span className="font-semibold text-ink shrink-0">
                      {w.codAmount > 0 ? formatVnd(w.codAmount) : formatVnd(w.shippingFee + w.extraFee)}
                    </span>
                  </div>
                  <div className="pl-7 flex items-center justify-between text-[12px] tabular-nums text-ink-3">
                    <span>{formatKg(w.weightKg)} · {w.packages} kiện</span>
                    <span className={w.delayMinutes > 0 ? 'text-bad-ink font-medium' : ''}>
                      Hạn {w.etaTime} {w.delayMinutes > 0 ? `(${formatDelay(w.delayMinutes)})` : ''}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Floating Bulk Action Bar */}
      <div
        data-floating="true"
        data-open={selectedRows.length > 0}
        className="bulk-dock fixed bottom-4 left-1/2 z-40 max-w-[calc(100vw-1.5rem)] safe-bottom"
      >
        <div className="flex items-center flex-wrap gap-2 px-3 py-2 rounded-lg bg-ink text-white shadow-floatbar border border-white/10">
          <span className="text-[13px] font-semibold tabular-nums whitespace-nowrap px-1">
            Đã chọn {selectedRows.length}
          </span>
          <span className="w-px h-5 bg-white/20 hidden sm:inline-block" aria-hidden="true" />
          <button
            type="button"
            disabled={readOnly}
            onClick={onOpenBulkAssign}
            className="h-9 sm:h-8 px-2.5 rounded-md bg-accent hover:bg-accent-hover disabled:opacity-50 text-[12px] font-medium inline-flex items-center gap-1.5 leading-[1.4] whitespace-nowrap transition-colors"
          >
            <Truck className="w-3.5 h-3.5" />
            Gán chuyến
          </button>
          <button
            type="button"
            disabled={readOnly}
            onClick={onBulkReconcile}
            className="h-9 sm:h-8 px-2.5 rounded-md bg-white/12 hover:bg-white/20 disabled:opacity-50 text-[12px] font-medium inline-flex items-center gap-1.5 leading-[1.4] whitespace-nowrap transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            Đối soát COD
          </button>
          <button
            type="button"
            onClick={() => handleCopyAllTsv(selectedRows)}
            className="h-9 sm:h-8 px-2.5 rounded-md bg-white/12 hover:bg-white/20 text-[12px] font-medium inline-flex items-center gap-1.5 leading-[1.4] whitespace-nowrap transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            Chép TSV
          </button>
          <button
            type="button"
            onClick={() => exportWaybillsXlsx(selectedRows, driverMap, 'TrucViet-DaChon.xlsx')}
            className="h-9 sm:h-8 px-2.5 rounded-md bg-white/12 hover:bg-white/20 text-[12px] font-medium inline-flex items-center gap-1.5 leading-[1.4] whitespace-nowrap transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Xuất Excel
          </button>
          <button
            type="button"
            onClick={() => onSelectedIdsChange(new Set())}
            aria-label="Bỏ chọn tất cả"
            className="h-9 w-9 sm:h-8 sm:w-8 rounded-md hover:bg-white/15 inline-flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
