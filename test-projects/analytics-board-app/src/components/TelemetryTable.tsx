import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  Columns3,
  Copy,
  Download,
  ExternalLink,
  Search,
  Upload,
} from 'lucide-react';
import { NodeStatus, ServiceNode } from '../data/types';
import {
  REGION_MAP,
  STATUS_LABEL,
  formatNumber,
} from '../data/telemetryData';
import {
  Button,
  ButtonActionState,
  Collapsible,
  Combobox,
  CopyableValue,
  EmptyState,
  Input,
  SegmentedTabs,
  StatusBadge,
  TableImportModal,
  copyTextSafely,
  rowsToCsvBom,
  rowsToJson,
  rowsToTsv,
  triggerDownload,
} from './ui';

type ExtraColId = 'io' | 'endpoint' | 'version' | 'uptime';
type Density = 'compact' | 'comfortable';
type StatusFilter = 'all' | NodeStatus;

const EXTRA_COL_DEFS: { id: ExtraColId; label: string; numeric?: boolean }[] = [
  { id: 'io', label: 'I/O (Mbps)', numeric: true },
  { id: 'endpoint', label: 'Endpoint' },
  { id: 'version', label: 'Phiên bản' },
  { id: 'uptime', label: 'Uptime', numeric: true },
];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Mọi trạng thái' },
  { value: 'ok', label: 'Ổn định' },
  { value: 'warn', label: 'Cảnh báo' },
  { value: 'bad', label: 'Quá tải' },
];

const DENSITY_OPTIONS: { value: Density; label: string }[] = [
  { value: 'compact', label: 'Gọn' },
  { value: 'comfortable', label: 'Thoáng' },
];

export interface TelemetryTableProps {
  nodes: ServiceNode[];
  search: string;
  onSearchChange: (q: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (s: StatusFilter) => void;
  onResetFilters: () => void;
  onInspectNode: (node: ServiceNode) => void;
  onImportRows: (rows: ServiceNode[]) => void;
  cpuThreshold: number;
  p95Threshold: number;
}

export function TelemetryTable({
  nodes,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onResetFilters,
  onInspectNode,
  onImportRows,
  cpuThreshold,
  p95Threshold,
}: TelemetryTableProps) {
  const [density, setDensity] = useState<Density>('compact');
  const [visibleCols, setVisibleCols] = useState<Record<ExtraColId, boolean>>({
    io: false,
    endpoint: false,
    version: false,
    uptime: false,
  });
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const colPickerRef = useRef<HTMLDivElement>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const lastClickedIdxRef = useRef<number | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const [copiedCol, setCopiedCol] = useState<string | null>(null);
  const [copyAllState, setCopyAllState] = useState<ButtonActionState>('idle');
  const [exportState, setExportState] = useState<ButtonActionState>('idle');
  const [bulkCopyState, setBulkCopyState] = useState<ButtonActionState>('idle');
  const [isTableScrolled, setIsTableScrolled] = useState(false);
  const tableScrolledRef = useRef(false);

  const handleTableScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const next = e.currentTarget.scrollTop > 2;
    if (next !== tableScrolledRef.current) {
      tableScrolledRef.current = next;
      setIsTableScrolled(next);
    }
  };

  useEffect(() => {
    if (!colPickerOpen) return;
    const onDown = (e: MouseEvent) => {
      if (colPickerRef.current && !colPickerRef.current.contains(e.target as Node)) {
        setColPickerOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setColPickerOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [colPickerOpen]);

  const activeExtraCols = useMemo(
    () => EXTRA_COL_DEFS.filter((c) => visibleCols[c.id]),
    [visibleCols]
  );

  const flashButtonState = (
    setter: React.Dispatch<React.SetStateAction<ButtonActionState>>,
    state: ButtonActionState
  ) => {
    setter(state);
    window.setTimeout(() => setter('idle'), 1200);
  };

  const handleCopyColumn = async (colKey: string, values: string[]) => {
    const ok = await copyTextSafely(values.join('\n'));
    if (!ok) return;
    setCopiedCol(colKey);
    window.setTimeout(() => setCopiedCol((cur) => (cur === colKey ? null : cur)), 1200);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextSafely(rowsToTsv(nodes));
    flashButtonState(setCopyAllState, ok ? 'success' : 'error');
  };

  const handleExportCsv = () => {
    const target = selectedIds.size > 0 ? nodes.filter((n) => selectedIds.has(n.id)) : nodes;
    triggerDownload(
      `pulse-grid-nodes-${new Date().toISOString().slice(0, 10)}.csv`,
      rowsToCsvBom(target),
      'text/csv;charset=utf-8'
    );
    flashButtonState(setExportState, 'success');
  };

  const handleBulkCopy = async (fmt: 'tsv' | 'json') => {
    const target = nodes.filter((n) => selectedIds.has(n.id));
    if (target.length === 0) return;
    const payload = fmt === 'tsv' ? rowsToTsv(target) : rowsToJson(target);
    const ok = await copyTextSafely(payload);
    flashButtonState(setBulkCopyState, ok ? 'success' : 'error');
  };

  const allSelected = nodes.length > 0 && nodes.every((n) => selectedIds.has(n.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(nodes.map((n) => n.id)));
    }
  };

  const handleRowCheck = (idx: number, id: string, shiftKey: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (shiftKey && lastClickedIdxRef.current !== null) {
        const start = Math.min(lastClickedIdxRef.current, idx);
        const end = Math.max(lastClickedIdxRef.current, idx);
        for (let i = start; i <= end; i++) {
          next.add(nodes[i].id);
        }
      } else {
        if (next.has(id)) next.delete(id);
        else next.add(id);
      }
      return next;
    });
    lastClickedIdxRef.current = idx;
  };

  const toggleColumn = (id: ExtraColId) => {
    setVisibleCols((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const rowPadY = density === 'compact' ? 'py-2.5' : 'py-3.5';

  const renderColHeaderCopy = (key: string, values: string[], label: string) => {
    const isDone = copiedCol === key;
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleCopyColumn(key, values);
        }}
        aria-label={`Sao chép cột ${label}`}
        title={`Sao chép cột`}
        className={[
          'inline-flex items-center justify-center p-1 bg-transparent border-0 rounded-sm',
          'transition-opacity duration-150 ease-micro',
          isDone ? 'text-ok opacity-100' : 'text-ink-subtle opacity-50 hover:opacity-100 hover:text-ink',
        ].join(' ')}
      >
        {isDone ? (
          <Check className="w-3 h-3" aria-hidden="true" />
        ) : (
          <Copy className="w-3 h-3" aria-hidden="true" />
        )}
      </button>
    );
  };

  const renderExtraHeaders = () =>
    activeExtraCols.map((col) => (
      <th
        key={col.id}
        className={`px-3 py-2.5 font-medium whitespace-nowrap ${
          col.numeric ? 'text-right' : 'text-left'
        }`}
      >
        {col.label}
      </th>
    ));

  const totalColSpan = 7 + activeExtraCols.length;

  return (
    <section
      aria-label="Bảng dịch vụ và node telemetry"
      className="rounded-lg border border-line bg-surface overflow-hidden"
    >
      {/* Table Toolkit Bar (all exact h-11 sm:h-9 parity) */}
      <div className="px-4 py-3 border-b border-line flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="w-full sm:w-[230px]">
            <Input
              leadingIcon={<Search className="w-4 h-4" />}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm mã node, dịch vụ, IP..."
              aria-label="Tìm kiếm node hoặc dịch vụ"
            />
          </div>

          <Combobox
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={onStatusFilterChange}
            ariaLabel="Lọc theo trạng thái node"
            className="min-w-[144px]"
          />

          <SegmentedTabs
            options={DENSITY_OPTIONS}
            value={density}
            onChange={setDensity}
            ariaLabel="Mật độ dòng bảng"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div ref={colPickerRef} className="relative">
            <Button
              variant="secondary"
              icon={<Columns3 className="w-4 h-4" />}
              aria-expanded={colPickerOpen}
              onClick={() => setColPickerOpen((o) => !o)}
            >
              Cột ({6 + activeExtraCols.length})
            </Button>
            {colPickerOpen && (
              <div
                role="menu"
                data-popover=""
                aria-label="Chọn cột bổ sung"
                className="absolute right-0 top-full mt-1.5 z-40 w-[200px] rounded-lg bg-elevated border border-line-strong shadow-popover p-1.5 reveal-fade"
              >
                <div className="px-2 py-1 text-[11px] font-medium text-ink-subtle">
                  Cột mở rộng
                </div>
                {EXTRA_COL_DEFS.map((col) => {
                  const active = visibleCols[col.id];
                  return (
                    <button
                      key={col.id}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={active}
                      onClick={() => toggleColumn(col.id)}
                      className="w-full flex items-center justify-between gap-2 rounded px-2 min-h-[44px] sm:min-h-[32px] py-1 text-[13px] text-ink hover:bg-[#222b35] transition-colors duration-100 ease-micro"
                    >
                      <span>{col.label}</span>
                      <Check
                        className={`w-3.5 h-3.5 text-accent-bright ${active ? 'opacity-100' : 'opacity-0'}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <Button
            variant="secondary"
            icon={<Copy className="w-4 h-4" />}
            actionState={copyAllState}
            onClick={handleCopyAll}
          >
            Chép TSV
          </Button>

          <Button
            variant="secondary"
            icon={<Download className="w-4 h-4" />}
            actionState={exportState}
            onClick={handleExportCsv}
          >
            Xuất CSV
          </Button>

          <Button
            variant="secondary"
            icon={<Upload className="w-4 h-4" />}
            onClick={() => setImportOpen(true)}
          >
            Nhập dữ liệu
          </Button>
        </div>
      </div>

      {/* Contextual Bulk-Action Bar */}
      {selectedIds.size > 0 && (
        <div className="px-4 py-2 border-b border-accent/30 bg-accent/10 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-ink tabular-nums">
            Đã chọn <span className="font-mono text-accent-bright">{selectedIds.size}</span> node
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="compact"
              icon={<Copy className="w-3.5 h-3.5" />}
              actionState={bulkCopyState}
              onClick={() => handleBulkCopy('tsv')}
            >
              Chép TSV
            </Button>
            <Button
              variant="secondary"
              size="compact"
              onClick={() => handleBulkCopy('json')}
            >
              Chép JSON
            </Button>
            <Button
              variant="secondary"
              size="compact"
              onClick={handleExportCsv}
            >
              Xuất CSV chọn
            </Button>
            <Button
              variant="ghost"
              size="compact"
              onClick={() => setSelectedIds(new Set())}
            >
              Bỏ chọn
            </Button>
          </div>
        </div>
      )}

      {nodes.length === 0 ? (
        <div className="p-4">
          <EmptyState
            title="Không tìm thấy node phù hợp"
            cause="Bộ lọc cụm, trạng thái hoặc từ khóa tìm kiếm hiện tại trả về 0 kết quả."
            actionLabel="Xóa bộ lọc"
            onAction={onResetFilters}
          />
        </div>
      ) : (
        <>
          {/* Desktop / Tablet High-Density Table (#3 Sticky translateZ(0) + overscroll-contain + stuck shadow) */}
          <div className="relative hidden md:block">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-[41px] left-0 right-0 h-2.5 z-30 table-stuck-shadow transition-opacity duration-150 ${
                isTableScrolled ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              data-scroll-contain=""
              onScroll={handleTableScroll}
              className="overflow-x-auto overflow-y-auto overscroll-y-contain max-h-[540px] pg-scroll"
            >
              <table className="w-full border-collapse text-[13px] tabular-nums">
                <thead
                  className="sticky top-0 z-20 bg-elevated border-b border-line text-xs text-ink-muted"
                  style={{ transform: 'translateZ(0)' }}
                >
                <tr>
                  <th className="w-10 min-w-[40px] max-w-[40px] px-3 py-2.5 text-left sticky left-0 z-30 bg-elevated">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      aria-label="Chọn tất cả node đang hiển thị"
                      className="w-4 h-4 rounded border-line-strong bg-inset accent-[#0EA5A4] cursor-pointer"
                    />
                  </th>
                  <th className="px-3 py-2.5 text-left font-medium sticky left-10 z-30 bg-elevated min-w-[260px]">
                    <span className="inline-flex items-center gap-1">
                      <span>Dịch vụ / Node</span>
                      {renderColHeaderCopy('id', nodes.map((n) => n.id), 'Mã Node')}
                    </span>
                  </th>
                  <th className="px-3 py-2.5 text-left font-medium min-w-[165px]">
                    <span className="inline-flex items-center gap-1">
                      <span>Cụm &amp; IP</span>
                      {renderColHeaderCopy('ip', nodes.map((n) => n.ip), 'IP')}
                    </span>
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    <span className="inline-flex items-center justify-end gap-1">
                      {renderColHeaderCopy('rps', nodes.map((n) => String(n.rps)), 'RPS')}
                      <span>RPS</span>
                    </span>
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    <span className="inline-flex items-center justify-end gap-1">
                      {renderColHeaderCopy('p95', nodes.map((n) => String(n.p95Ms)), 'P95')}
                      <span>P95</span>
                    </span>
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium min-w-[120px]">
                    <span className="inline-flex items-center justify-end gap-1">
                      {renderColHeaderCopy('cpu', nodes.map((n) => `${n.cpuPct}%`), 'CPU')}
                      <span>CPU</span>
                    </span>
                  </th>
                  {renderExtraHeaders()}
                  <th className="px-3 py-2.5 text-right font-medium pr-4 min-w-[124px]">
                    Trạng thái
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {nodes.map((node, idx) => {
                  const isSelected = selectedIds.has(node.id);
                  const isExpanded = expandedId === node.id;
                  const reg = REGION_MAP[node.region];
                  const rowBg = isSelected ? 'bg-[#142024]' : 'bg-surface group-hover:bg-elevated';
                  const cpuTone =
                    node.cpuPct >= cpuThreshold + 12
                      ? 'bg-bad'
                      : node.cpuPct >= cpuThreshold
                        ? 'bg-warn'
                        : 'bg-accent';

                  return (
                    <React.Fragment key={node.id}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : node.id)}
                        className="group cursor-pointer transition-colors duration-100 ease-micro hover:bg-elevated"
                      >
                        <td
                          className={`w-10 min-w-[40px] max-w-[40px] px-3 ${rowPadY} sticky left-0 z-10 ${rowBg} transition-colors duration-100 ease-micro`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) =>
                              handleRowCheck(idx, node.id, (e.nativeEvent as MouseEvent).shiftKey)
                            }
                            aria-label={`Chọn ${node.id}`}
                            className="w-4 h-4 rounded border-line-strong bg-inset accent-[#0EA5A4] cursor-pointer"
                          />
                        </td>

                        <td
                          className={`px-3 ${rowPadY} sticky left-10 z-10 ${rowBg} transition-colors duration-100 ease-micro max-w-[330px]`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <ChevronRight
                              className={[
                                'w-3.5 h-3.5 mt-1 shrink-0 text-ink-subtle transition-transform duration-150 ease-micro',
                                isExpanded ? 'rotate-90 text-ink' : '',
                              ].join(' ')}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="font-medium text-ink leading-[1.4] truncate" title={node.service}>
                                {node.service}
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-ink-muted leading-[1.4] mt-0.5">
                                <CopyableValue value={node.id} className="text-ink-muted text-[11.5px]" />
                                <span className="text-ink-subtle">·</span>
                                <span className="font-mono text-[11px] text-ink-subtle truncate">
                                  {node.role}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className={`px-3 ${rowPadY} ${rowBg}`}>
                          <div className="text-ink leading-[1.4]">{reg.name}</div>
                          <div className="mt-0.5 text-[11.5px] text-ink-muted leading-[1.4]">
                            <CopyableValue value={node.ip} />
                          </div>
                        </td>

                        <td className={`px-3 ${rowPadY} text-right ${rowBg}`}>
                          <div className="font-mono text-ink leading-[1.4]">
                            {formatNumber(node.rps)}
                          </div>
                          <div
                            className={`font-mono text-[11px] leading-[1.4] ${
                              node.rpsDeltaPct === 0
                                ? 'text-ink-subtle'
                                : node.rpsDeltaPct > 0
                                  ? 'text-ok'
                                  : 'text-ink-muted'
                            }`}
                          >
                            {node.rpsDeltaPct > 0 ? `+${node.rpsDeltaPct}%` : `${node.rpsDeltaPct}%`}
                          </div>
                        </td>

                        <td className={`px-3 ${rowPadY} text-right font-mono ${rowBg}`}>
                          <span className={node.p95Ms >= p95Threshold + 90 ? 'text-bad font-semibold' : node.p95Ms >= p95Threshold ? 'text-warn' : 'text-ink'}>
                            {formatNumber(node.p95Ms)}
                          </span>
                          <span className="text-[11px] text-ink-subtle ml-1">ms</span>
                        </td>

                        <td className={`px-3 ${rowPadY} text-right ${rowBg}`}>
                          <div className="inline-flex flex-col items-end gap-1 w-full max-w-[92px]">
                            <span className="font-mono text-ink leading-[1.3]">
                              {formatNumber(node.cpuPct)}%
                            </span>
                            <span className="h-[3px] w-full rounded-full bg-line overflow-hidden block">
                              <span
                                className={`block h-full rounded-full ${cpuTone}`}
                                style={{ width: `${Math.min(100, node.cpuPct)}%` }}
                              />
                            </span>
                          </div>
                        </td>

                        {activeExtraCols.map((col) => (
                          <td
                            key={col.id}
                            className={`px-3 ${rowPadY} font-mono text-xs text-ink-muted whitespace-nowrap ${
                              col.numeric ? 'text-right' : 'text-left'
                            } ${rowBg}`}
                          >
                            {col.id === 'io' && `${formatNumber(node.ioMbps)}`}
                            {col.id === 'endpoint' && node.endpoint}
                            {col.id === 'version' && node.version}
                            {col.id === 'uptime' && node.uptime}
                          </td>
                        ))}

                        <td className={`px-3 ${rowPadY} pr-4 text-right ${rowBg}`}>
                          <StatusBadge
                            status={node.status}
                            label={STATUS_LABEL[node.status]}
                          />
                        </td>
                      </tr>

                      {/* Inline Collapsible Quick-Telemetry Row with clear left indentation */}
                      {isExpanded && (
                        <tr className="bg-inset">
                          <td colSpan={totalColSpan} className="px-4 py-0">
                            <Collapsible open={isExpanded} indent className="my-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-4 py-2 pr-2">
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-xs">
                                  <div>
                                    <div className="text-ink-subtle">Băng thông I/O</div>
                                    <div className="font-mono text-ink mt-0.5">{formatNumber(node.ioMbps)} Mbps</div>
                                  </div>
                                  <div>
                                    <div className="text-ink-subtle">RAM sử dụng</div>
                                    <div className="font-mono text-ink mt-0.5">{node.memPct}%</div>
                                  </div>
                                  <div>
                                    <div className="text-ink-subtle">Tỷ lệ lỗi</div>
                                    <div className={`font-mono mt-0.5 ${node.errorRatePct >= 1 ? 'text-bad' : 'text-ink'}`}>
                                      {node.errorRatePct.toFixed(2)}%
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-ink-subtle">Phụ trách</div>
                                    <div className="text-ink mt-0.5">{node.owner}</div>
                                  </div>
                                </div>

                                <Button
                                  variant="secondary"
                                  size="compact"
                                  icon={<ExternalLink className="w-3.5 h-3.5" />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onInspectNode(node);
                                  }}
                                >
                                  Chi tiết node
                                </Button>
                              </div>
                            </Collapsible>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked Node Cards (< 768px — zero horizontal overflow) */}
          <div className="md:hidden divide-y divide-line">
            {nodes.map((node) => {
              const reg = REGION_MAP[node.region];
              return (
                <div
                  key={node.id}
                  className="p-4 space-y-2.5 bg-surface"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-medium text-ink leading-[1.4]">
                        {node.service}
                      </div>
                      <div className="font-mono text-xs text-ink-muted mt-0.5">
                        {node.id} · {reg.name}
                      </div>
                    </div>
                    <StatusBadge
                      status={node.status}
                      label={STATUS_LABEL[node.status]}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums pt-1 border-t border-line">
                    <div>
                      <div className="text-[11px] font-sans text-ink-subtle">RPS</div>
                      <div className="text-ink mt-0.5">{formatNumber(node.rps)}</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-sans text-ink-subtle">P95</div>
                      <div className="text-ink mt-0.5">{formatNumber(node.p95Ms)} ms</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-sans text-ink-subtle">CPU</div>
                      <div className="text-ink mt-0.5">{formatNumber(node.cpuPct)}%</div>
                    </div>
                  </div>

                  <Button
                    variant="secondary"
                    className="w-full"
                    icon={<ExternalLink className="w-4 h-4" />}
                    onClick={() => onInspectNode(node)}
                  >
                    Chi tiết node
                  </Button>
                </div>
              );
            })}
          </div>
        </>
      )}

      <TableImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onCommit={onImportRows}
        cpuThreshold={cpuThreshold}
        p95Threshold={p95Threshold}
      />
    </section>
  );
}
