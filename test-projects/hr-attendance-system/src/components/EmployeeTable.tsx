import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Copy,
  Download,
  Eye,
  GitFork,
  Layers,
  List,
  PanelRightOpen,
  Rows3,
  X,
} from 'lucide-react';
import {
  formatInitials,
  formatMinutes,
  METHOD_LABELS,
  STATUS_META,
  TIER_META,
  TIER_ORDER,
} from '../data/fixtures';
import type {
  DensityMode,
  Employee,
  GroupByField,
  ViewMode,
} from '../types';
import { AttendanceTimeline } from './AttendanceTimeline';
import { StatusPill } from './StatusPill';
import {
  buildTsv,
  Button,
  Collapsible,
  ColumnCopyButton,
  Combobox,
  CopyableValue,
  copyText,
  PageTransition,
  RevealRegion,
  SegmentedTabs,
  TableImportModal,
  TableToolkitMenu,
  type DataExportColumn,
  type ImportedEmployeeRow,
} from './ui';

type OptionalColId = 'branch' | 'confidence' | 'timeline' | 'manager';

const OPTIONAL_COLS: { id: OptionalColId; label: string }[] = [
  { id: 'branch', label: 'Chi nhánh' },
  { id: 'confidence', label: 'Độ tin cậy' },
  { id: 'timeline', label: 'Timeline ca' },
  { id: 'manager', label: 'Quản lý trực tiếp' },
];

type SortKey = 'name' | 'tier' | 'checkIn' | 'workedMinutes' | 'status';

interface EmployeeTableProps {
  employees: Employee[];
  allEmployees: Employee[];
  density: DensityMode;
  onDensityChange: (d: DensityMode) => void;
  onSelectEmployee: (employeeId: string) => void;
  highlightedId: string | null;
  referenceMinutes: number;
  onBulkApprove: (ids: string[]) => void;
  onBulkShift: (ids: string[]) => void;
  onBulkExport: (ids: string[]) => void;
  onImportEmployees: (rows: ImportedEmployeeRow[]) => void;
  drawerOpen?: boolean;
}

interface TreeNode {
  employee: Employee;
  depth: number;
  directCount: number;
  children: TreeNode[];
}

export const EmployeeTable: React.FC<EmployeeTableProps> = ({
  employees,
  allEmployees,
  density,
  onDensityChange,
  onSelectEmployee,
  highlightedId,
  referenceMinutes,
  onBulkApprove,
  onBulkShift,
  onBulkExport,
  onImportEmployees,
  drawerOpen = false,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('flat');
  const [groupBy, setGroupBy] = useState<GroupByField>('tier');
  const [sortKey, setSortKey] = useState<SortKey>('tier');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkCopied, setBulkCopied] = useState(false);
  const [showColPicker, setShowColPicker] = useState(false);
  const [colPickerMounted, setColPickerMounted] = useState(false);
  const [colPickerEntered, setColPickerEntered] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [quickPeekId, setQuickPeekId] = useState<string | null>(null);
  const [optionalCols, setOptionalCols] = useState<OptionalColId[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const colPickerRef = useRef<HTMLDivElement | null>(null);
  const colPickerTimerRef = useRef<number | null>(null);
  const lastSelectedIdxRef = useRef<number | null>(null);
  const shiftHeldRef = useRef(false);
  const flatScrollRef = useRef<HTMLDivElement | null>(null);
  const groupedScrollRef = useRef<HTMLDivElement | null>(null);
  const flatTheadRef = useRef<HTMLTableSectionElement | null>(null);
  const groupedTheadRef = useRef<HTMLTableSectionElement | null>(null);
  const savedScrollRef = useRef({ flat: 0, grouped: 0 });
  const prevDrawerOpenRef = useRef(false);
  const [isFlatScrolled, setIsFlatScrolled] = useState(false);
  const [isGroupedScrolled, setIsGroupedScrolled] = useState(false);
  const [flatTheadH, setFlatTheadH] = useState(38);
  const [groupedTheadH, setGroupedTheadH] = useState(38);

  useLayoutEffect(() => {
    if (viewMode === 'flat' && flatTheadRef.current) {
      setFlatTheadH(flatTheadRef.current.offsetHeight);
    }
    if (viewMode === 'grouped' && groupedTheadRef.current) {
      setGroupedTheadH(groupedTheadRef.current.offsetHeight);
    }
  }, [viewMode, optionalCols.length, density]);

  // Restore scroll position cleanly when Inspector Drawer closes
  useEffect(() => {
    if (prevDrawerOpenRef.current && !drawerOpen) {
      window.requestAnimationFrame(() => {
        if (viewMode === 'flat' && flatScrollRef.current) {
          flatScrollRef.current.scrollTop = savedScrollRef.current.flat;
          setIsFlatScrolled(savedScrollRef.current.flat > 2);
        } else if (viewMode === 'grouped' && groupedScrollRef.current) {
          groupedScrollRef.current.scrollTop = savedScrollRef.current.grouped;
          setIsGroupedScrolled(savedScrollRef.current.grouped > 2);
        }
      });
    }
    prevDrawerOpenRef.current = drawerOpen;
  }, [drawerOpen, viewMode]);

  // Mounted enter/exit transition for Column Picker popover
  useEffect(() => {
    if (colPickerTimerRef.current !== null) window.clearTimeout(colPickerTimerRef.current);
    if (showColPicker) {
      setColPickerMounted(true);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setColPickerEntered(true));
      });
      return () => window.cancelAnimationFrame(raf);
    } else if (colPickerMounted) {
      setColPickerEntered(false);
      colPickerTimerRef.current = window.setTimeout(() => setColPickerMounted(false), 155);
    }
  }, [showColPicker, colPickerMounted]);

  useEffect(() => {
    if (!showColPicker) return;
    const onMouseDown = (e: MouseEvent) => {
      if (colPickerRef.current && !colPickerRef.current.contains(e.target as Node)) {
        setShowColPicker(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowColPicker(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showColPicker]);

  const empMap = useMemo(() => {
    const map = new Map<string, Employee>();
    allEmployees.forEach((e) => map.set(e.id, e));
    return map;
  }, [allEmployees]);

  const sorted = useMemo(() => {
    const list = [...employees];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') {
        cmp = a.fullName.localeCompare(b.fullName, 'vi');
      } else if (sortKey === 'tier') {
        cmp = TIER_META[a.tier].rank - TIER_META[b.tier].rank;
        if (cmp === 0) cmp = a.fullName.localeCompare(b.fullName, 'vi');
      } else if (sortKey === 'checkIn') {
        cmp = (a.checkIn ?? '99:99').localeCompare(b.checkIn ?? '99:99');
      } else if (sortKey === 'workedMinutes') {
        cmp = a.workedMinutes - b.workedMinutes;
      } else if (sortKey === 'status') {
        cmp = STATUS_META[a.status].label.localeCompare(STATUS_META[b.status].label, 'vi');
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [employees, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(
    () => sorted.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sorted, safePage, pageSize]
  );

  // Grouped view data
  const groups = useMemo(() => {
    const map = new Map<string, { key: string; label: string; accent?: string; rows: Employee[] }>();
    if (groupBy === 'tier') {
      TIER_ORDER.forEach((t) => {
        const rows = sorted.filter((e) => e.tier === t);
        if (rows.length > 0) {
          map.set(t, {
            key: t,
            label: `${t} · ${TIER_META[t].label}`,
            accent: TIER_META[t].accentBar,
            rows,
          });
        }
      });
    } else {
      sorted.forEach((e) => {
        const existing = map.get(e.department);
        if (existing) {
          existing.rows.push(e);
        } else {
          map.set(e.department, { key: e.department, label: e.department, rows: [e] });
        }
      });
    }
    return Array.from(map.values());
  }, [groupBy, sorted]);

  // Tree view data built dynamically from managerId
  const treeRoots = useMemo(() => {
    const allowed = new Set(employees.map((e) => e.id));
    const childrenMap = new Map<string, Employee[]>();
    const roots: Employee[] = [];

    employees.forEach((e) => {
      if (e.managerId && allowed.has(e.managerId)) {
        const arr = childrenMap.get(e.managerId) ?? [];
        arr.push(e);
        childrenMap.set(e.managerId, arr);
      } else {
        roots.push(e);
      }
    });

    const build = (emp: Employee, depth: number): TreeNode => {
      const kids = (childrenMap.get(emp.id) ?? []).sort(
        (a, b) => TIER_META[b.tier].rank - TIER_META[a.tier].rank
      );
      return {
        employee: emp,
        depth,
        directCount: kids.length,
        children: kids.map((k) => build(k, depth + 1)),
      };
    };

    return roots
      .sort((a, b) => TIER_META[b.tier].rank - TIER_META[a.tier].rank)
      .map((r) => build(r, 0));
  }, [employees]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'tier' || key === 'workedMinutes' ? 'desc' : 'asc');
    }
  };

  const toggleSelect = (id: string, shiftKey = false) => {
    const list = viewMode === 'flat' ? paged : sorted;
    const idx = list.findIndex((e) => e.id === id);
    const anchor = lastSelectedIdxRef.current;

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (shiftKey && anchor !== null && idx >= 0) {
        const start = Math.min(anchor, idx);
        const end = Math.max(anchor, idx);
        for (let i = start; i <= end; i++) next.add(list[i].id);
      } else {
        if (next.has(id)) next.delete(id);
        else next.add(id);
      }
      return next;
    });

    if (idx >= 0) lastSelectedIdxRef.current = idx;
  };

  // Canonical export / copy column definitions
  const exportColumns = useMemo<DataExportColumn<Employee>[]>(
    () => [
      { key: 'id', header: 'MaNV', getValue: (e) => e.id },
      { key: 'fullName', header: 'HoTen', getValue: (e) => e.fullName },
      { key: 'tier', header: 'CapBac', getValue: (e) => e.tier },
      { key: 'department', header: 'PhongBan', getValue: (e) => e.department },
      { key: 'branch', header: 'ChiNhanh', getValue: (e) => e.branch },
      { key: 'checkIn', header: 'GioVao', getValue: (e) => e.checkIn ?? '' },
      { key: 'checkOut', header: 'GioRa', getValue: (e) => e.checkOut ?? '' },
      { key: 'workedMinutes', header: 'GioCong', getValue: (e) => formatMinutes(e.workedMinutes) },
      { key: 'status', header: 'TrangThai', getValue: (e) => STATUS_META[e.status].label },
    ],
    []
  );

  const copyColumnValues = (label: string, mapper: (e: Employee) => string) => {
    const list = viewMode === 'flat' ? paged : sorted;
    return () => [label, ...list.map(mapper)].join('\n');
  };

  const toggleSelectAllVisible = () => {
    const targetIds = (viewMode === 'flat' ? paged : sorted).map((e) => e.id);
    const allSelected = targetIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) targetIds.forEach((id) => next.delete(id));
      else targetIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const toggleOptionalCol = (col: OptionalColId) => {
    setOptionalCols((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleNode = (id: string) => {
    setCollapsedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const cellPad = density === 'compact' ? 'py-2' : 'py-3';
  const allVisibleIds = (viewMode === 'flat' ? paged : sorted).map((e) => e.id);
  const allChecked = allVisibleIds.length > 0 && allVisibleIds.every((id) => selectedIds.has(id));

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 shrink-0" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 shrink-0" aria-hidden="true" />
    );
  };

  const renderRowCells = (emp: Employee) => {
    const isSelected = selectedIds.has(emp.id);
    const isHighlighted = highlightedId === emp.id;
    const isPeeking = quickPeekId === emp.id;
    const manager = emp.managerId ? empMap.get(emp.managerId) : null;
    const colSpanAll = 6 + optionalCols.length;

    return (
      <React.Fragment key={emp.id}>
      <tr
        className={`group relative cursor-pointer border-b border-line transition-colors duration-150 ${
          isSelected ? 'bg-accent-soft/60' : 'bg-surface hover:bg-subtle'
        }`}
        onClick={() => onSelectEmployee(emp.id)}
      >
        <td
          className={`w-10 pl-4 pr-2 ${cellPad}`}
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={isSelected}
            onMouseDown={(e) => {
              shiftHeldRef.current = e.shiftKey;
            }}
            onChange={() => {
              toggleSelect(emp.id, shiftHeldRef.current);
              shiftHeldRef.current = false;
            }}
            aria-label={`Chọn ${emp.fullName}`}
            className="h-4 w-4 cursor-pointer rounded border-line-strong text-accent focus:ring-accent"
          />
        </td>

        {/* Sticky Left Identity Cell + inline quick-peek disclosure toggle */}
        <td
          className={`sticky-col-shadow sticky left-0 z-10 min-w-[215px] max-w-[265px] px-2.5 ${cellPad} ${
            isSelected ? 'bg-[#F0F7F5]' : 'bg-surface group-hover:bg-subtle'
          }`}
        >
          {isHighlighted && (
            <span
              className="row-flash-overlay absolute inset-0 bg-accent-soft/90"
              aria-hidden="true"
            />
          )}
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setQuickPeekId((cur) => (cur === emp.id ? null : emp.id));
              }}
              aria-expanded={isPeeking}
              aria-label={isPeeking ? `Thu gọn nhanh ${emp.fullName}` : `Xem nhanh ${emp.fullName}`}
              className="flex h-6 w-5 shrink-0 items-center justify-center rounded-[4px] text-ink-muted hover:bg-recessed hover:text-ink"
            >
              <ChevronRight
                className={`h-3.5 w-3.5 transition-transform duration-150 ${isPeeking ? 'rotate-90 text-accent' : ''}`}
                aria-hidden="true"
              />
            </button>
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${emp.avatarTone}`}
              aria-hidden="true"
            >
              {formatInitials(emp.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-medium leading-[1.35] text-ink" title={emp.fullName}>
                {emp.fullName}
              </p>
              <p className="flex items-center gap-1 truncate font-mono text-[11px] leading-[1.35] text-ink-muted">
                <CopyableValue value={emp.id} label="mã NV" className="font-mono text-[11px] text-ink-muted" />
                <span className="truncate">· {emp.department}</span>
              </p>
            </div>
          </div>
        </td>

        {/* Tier & Role (Plain typographic rank, NO rainbow pill) */}
        <td className={`whitespace-nowrap px-2.5 ${cellPad}`}>
          <div className="flex items-center gap-2">
            <span
              className="h-3.5 w-[3px] shrink-0 rounded-full"
              style={{ backgroundColor: TIER_META[emp.tier].accentBar }}
              aria-hidden="true"
            />
            <div>
              <p className="text-[13px] font-medium leading-[1.35] text-ink">
                <span className="font-mono text-xs text-ink-secondary">{emp.tier}</span> ·{' '}
                {TIER_META[emp.tier].label}
              </p>
              <p className="max-w-[168px] truncate text-[11.5px] text-ink-muted">
                {emp.roleTitle}
              </p>
            </div>
          </div>
        </td>

        {/* Check-in / Out + Method (clean plain text, selective copy only on IDs/contacts/PINs) */}
        <td className={`whitespace-nowrap px-2.5 ${cellPad}`}>
          <p className="font-mono text-[13px] leading-[1.35] text-ink tabular-nums">
            {emp.checkIn ?? '--:--'} → {emp.checkOut ?? '--:--'}
          </p>
          <p className="text-[11.5px] text-ink-muted">
            {emp.method ? `${METHOD_LABELS[emp.method]} · ${emp.gate}` : `Ca ${emp.shiftStart}–${emp.shiftEnd}`}
          </p>
        </td>

        {/* Hours right-aligned tabular-nums */}
        <td className={`whitespace-nowrap px-2.5 text-right ${cellPad}`}>
          <p className="font-mono text-[13px] font-medium leading-[1.35] text-ink tabular-nums">
            {formatMinutes(emp.workedMinutes)}
          </p>
          {emp.overtimeMinutes > 0 ? (
            <p className="font-mono text-[11px] font-medium text-accent tabular-nums">
              +{emp.overtimeMinutes}p OT
            </p>
          ) : emp.lateMinutes > 0 ? (
            <p className="font-mono text-[11px] font-medium text-warn tabular-nums">
              -{emp.lateMinutes}p muộn
            </p>
          ) : (
            <p className="font-mono text-[11px] text-ink-muted tabular-nums">Chuẩn</p>
          )}
        </td>

        {/* Optional columns toggled via Column Picker (rendered in exact header order) */}
        {optionalCols.map((col) => {
          if (col === 'branch') {
            return (
              <td key={col} className={`whitespace-nowrap px-2.5 text-xs text-ink-secondary ${cellPad}`}>
                {emp.branch}
              </td>
            );
          }
          if (col === 'confidence') {
            return (
              <td key={col} className={`whitespace-nowrap px-2.5 text-right font-mono text-xs tabular-nums ${cellPad}`}>
                {emp.confidence !== null ? (
                  <span className={emp.confidence < 80 ? 'font-semibold text-bad' : 'text-ink-secondary'}>
                    {emp.confidence.toFixed(1)}%
                  </span>
                ) : (
                  <span className="text-ink-muted">—</span>
                )}
              </td>
            );
          }
          if (col === 'timeline') {
            return (
              <td key={col} className={`min-w-[124px] px-2.5 ${cellPad}`}>
                <AttendanceTimeline
                  employee={emp}
                  heightClass="h-2.5"
                  referenceMinutes={referenceMinutes}
                />
              </td>
            );
          }
          return (
            <td key={col} className={`whitespace-nowrap px-2.5 text-xs text-ink-secondary ${cellPad}`}>
              {manager ? manager.fullName : '—'}
            </td>
          );
        })}

        {/* Rule of 1: Max ONE semantic status pill per row + width-reserved hover action cluster */}
        <td className={`whitespace-nowrap pl-2 pr-4 text-right ${cellPad}`}>
          <div className="inline-flex items-center justify-end gap-1.5">
            <div
              className="row-hover-actions inline-flex w-[60px] shrink-0 items-center justify-end gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setQuickPeekId((cur) => (cur === emp.id ? null : emp.id))}
                aria-label={isPeeking ? `Đóng xem nhanh ${emp.fullName}` : `Xem nhanh ${emp.fullName}`}
                title={isPeeking ? 'Đóng xem nhanh' : 'Xem nhanh'}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-input transition-colors duration-150 hover:bg-recessed hover:text-ink ${
                  isPeeking ? 'bg-accent-soft text-accent' : 'text-ink-muted'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectEmployee(emp.id)}
                aria-label={`Mở hồ sơ ${emp.fullName}`}
                title="Mở hồ sơ"
                className="inline-flex h-7 w-7 items-center justify-center rounded-input text-ink-muted transition-colors duration-150 hover:bg-recessed hover:text-ink"
              >
                <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <StatusPill status={emp.status} compact />
          </div>
        </td>
      </tr>

      {/* Inline Collapsible Quick-Peek row with structural left indentation */}
      <tr className="bg-subtle/70">
        <td colSpan={colSpanAll} className="p-0">
          <Collapsible open={isPeeking}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-10 py-3 text-xs">
              <div className="ml-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-l-2 border-accent-line pl-4">
                <div>
                  <span className="text-[11px] text-ink-muted">SĐT: </span>
                  <CopyableValue value={emp.phone} label="SĐT" className="font-mono text-ink tabular-nums" />
                </div>
                <div>
                  <span className="text-[11px] text-ink-muted">Email: </span>
                  <CopyableValue value={emp.email} label="email" className="font-mono text-ink-secondary" />
                </div>
                <div>
                  <span className="text-[11px] text-ink-muted">PIN dự phòng: </span>
                  <CopyableValue value={emp.pinCode} label="mã PIN" className="font-mono text-ink tabular-nums" />
                </div>
                <div className="min-w-[160px]">
                  <AttendanceTimeline employee={emp} heightClass="h-2.5" referenceMinutes={referenceMinutes} />
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => onSelectEmployee(emp.id)}>
                Mở hồ sơ đầy đủ
              </Button>
            </div>
          </Collapsible>
        </td>
      </tr>
      </React.Fragment>
    );
  };

  // Recursive render for Org Hierarchy Tree mode
  const renderTreeNodes = (nodes: TreeNode[]): React.ReactNode =>
    nodes.map((node) => {
      const emp = node.employee;
      const isCollapsed = collapsedNodes.has(emp.id);
      const isHighlighted = highlightedId === emp.id;

      return (
        <React.Fragment key={emp.id}>
          <div
            role="button"
            tabIndex={0}
            onClick={() => onSelectEmployee(emp.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectEmployee(emp.id);
              }
            }}
            className="relative flex cursor-pointer items-center justify-between gap-3 border-b border-line bg-surface px-4 py-2.5 transition-colors duration-150 hover:bg-subtle"
            style={{ paddingLeft: `${16 + node.depth * 24}px` }}
          >
            {isHighlighted && (
              <span className="row-flash-overlay absolute inset-0 bg-accent-soft/85" aria-hidden="true" />
            )}

            {/* Vertical reporting connector hairlines */}
            {node.depth > 0 &&
              Array.from({ length: node.depth }).map((_, d) => (
                <span
                  key={d}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 border-l border-line-strong"
                  style={{ left: `${26 + d * 24}px` }}
                />
              ))}
            {node.depth > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 w-3 border-t border-line-strong"
                style={{ left: `${26 + (node.depth - 1) * 24}px` }}
              />
            )}

            <div className="relative flex min-w-0 flex-1 items-center gap-2.5">
              {node.directCount > 0 ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleNode(emp.id);
                  }}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-input border border-line bg-subtle text-ink-secondary hover:bg-recessed md:h-6 md:w-6"
                  aria-label={isCollapsed ? `Mở rộng cấp dưới của ${emp.fullName}` : `Thu gọn cấp dưới của ${emp.fullName}`}
                >
                  {isCollapsed ? (
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              ) : (
                <span className="h-11 w-11 shrink-0 md:h-6 md:w-6" aria-hidden="true" />
              )}

              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${emp.avatarTone}`}
                aria-hidden="true"
              >
                {formatInitials(emp.fullName)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="truncate text-[13.5px] font-medium text-ink">
                    {emp.fullName}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {emp.tier} · {emp.id}
                  </span>
                  {node.directCount > 0 && (
                    <span className="font-mono text-[11px] text-accent tabular-nums">
                      ({node.directCount} trực tiếp)
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-ink-muted">
                  {emp.roleTitle} · {emp.department}
                </p>
              </div>
            </div>

            <div className="relative flex shrink-0 items-center gap-4">
              <div className="hidden text-right sm:block">
                <p className="font-mono text-xs text-ink tabular-nums">
                  {emp.checkIn ?? '--:--'} → {emp.checkOut ?? '--:--'}
                </p>
                <p className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {formatMinutes(emp.workedMinutes)}
                </p>
              </div>
              <StatusPill status={emp.status} compact />
            </div>
          </div>

          {!isCollapsed && node.children.length > 0 && renderTreeNodes(node.children)}
        </React.Fragment>
      );
    });

  return (
    <div className="space-y-3">
      {/* Toolbar: View modes, grouping, density, column picker */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedTabs
            value={viewMode}
            onChange={setViewMode}
            ariaLabel="Chế độ xem nhân sự"
            options={[
              { id: 'flat', label: 'Danh sách', icon: List },
              { id: 'grouped', label: 'Nhóm', icon: Layers },
              { id: 'tree', label: 'Cây báo cáo', icon: GitFork },
            ]}
          />

          {viewMode === 'grouped' && (
            <div className="inline-flex h-11 items-center rounded-input border border-line bg-surface p-[3px] sm:h-9">
              {(
                [
                  { id: 'tier', label: 'Theo Cấp bậc' },
                  { id: 'department', label: 'Theo Phòng ban' },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGroupBy(g.id)}
                  className={`inline-flex h-full items-center rounded-[5px] px-2.5 py-1 text-xs font-medium leading-[1.4] transition-colors duration-150 ${
                    groupBy === g.id ? 'bg-accent-soft text-accent' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop & Data Toolkit Controls (exact h-9 desktop / h-11 mobile parity) */}
        <div className="flex flex-wrap items-center gap-2">
          <TableToolkitMenu
            rows={sorted}
            columns={exportColumns}
            filePrefix="bang-cong-2026-12-25"
            onOpenImport={() => setShowImport(true)}
          />

          <div className="hidden items-center gap-2 md:flex">
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<Rows3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            onClick={() => onDensityChange(density === 'compact' ? 'comfortable' : 'compact')}
            title="Đổi mật độ dòng"
          >
            {density === 'compact' ? 'Gọn (40px)' : 'Thoáng (52px)'}
          </Button>

          {viewMode !== 'tree' && (
            <div ref={colPickerRef} className="relative">
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={<Columns3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                onClick={() => setShowColPicker((v) => !v)}
                aria-expanded={showColPicker}
              >
                Cột ({6 + optionalCols.length})
              </Button>

              {colPickerMounted && (
                <div
                  data-popover=""
                  data-state={colPickerEntered ? 'open' : 'closed'}
                  className="popover-panel absolute right-0 top-10 z-30 w-48 rounded-card border border-line-strong bg-surface p-2 shadow-popover"
                >
                  <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    Cột mở rộng
                  </p>
                  {OPTIONAL_COLS.map((c) => {
                    const checked = optionalCols.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className="flex cursor-pointer items-center gap-2 rounded-input px-2 py-1.5 text-xs text-ink hover:bg-subtle"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOptionalCol(c.id)}
                          className="h-3.5 w-3.5 rounded border-line-strong text-accent focus:ring-accent"
                        />
                        {c.label}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Desktop View Modes with directional RevealRegion */}
      <RevealRegion direction="from-bottom" delayMs={40} className={viewMode === 'tree' ? 'block' : 'hidden md:block'}>
        <PageTransition transitionKey={viewMode}>
        {viewMode === 'flat' && (
          <div className="relative overflow-hidden rounded-card border border-line bg-surface">
            <div
              aria-hidden="true"
              data-stuck={isFlatScrolled ? 'true' : 'false'}
              className="sticky-stuck-shadow pointer-events-none absolute inset-x-0 z-30 h-2"
              style={{ top: flatTheadH }}
            />
            <div
              ref={flatScrollRef}
              data-lenis-prevent=""
              onScroll={(e) => {
                const top = e.currentTarget.scrollTop;
                savedScrollRef.current.flat = top;
                const stuck = top > 2;
                setIsFlatScrolled((prev) => (prev === stuck ? prev : stuck));
              }}
              className="thin-scroll max-h-[calc(100dvh-280px)] min-h-[420px] overflow-auto"
            >
              <table className="w-full border-collapse text-left tabular-nums">
                <thead
                  ref={flatTheadRef}
                  data-stuck={isFlatScrolled ? 'true' : 'false'}
                  className="sticky-thead sticky top-0 z-20 border-b border-line bg-subtle text-[11.5px] font-semibold uppercase tracking-wide text-ink-secondary"
                >
                  <tr>
                    <th className="w-10 py-2.5 pl-4 pr-2">
                      <input
                        type="checkbox"
                        checked={allChecked}
                        onChange={toggleSelectAllVisible}
                        aria-label="Chọn tất cả nhân viên trên trang"
                        className="h-4 w-4 cursor-pointer rounded border-line-strong text-accent focus:ring-accent"
                      />
                    </th>
                    <th className="sticky-col-shadow sticky left-0 z-30 min-w-[215px] whitespace-nowrap bg-subtle px-2.5 py-1.5">
                      <span className="inline-flex items-center">
                        <button
                          type="button"
                          onClick={() => toggleSort('name')}
                          className="inline-flex items-center gap-1 py-1 uppercase leading-[1.45] hover:text-ink"
                        >
                          Nhân viên {renderSortIcon('name')}
                        </button>
                        <ColumnCopyButton
                          label="Nhân viên"
                          getText={copyColumnValues('HoTen', (e) => `${e.id} - ${e.fullName}`)}
                        />
                      </span>
                    </th>
                    <th className="whitespace-nowrap px-2.5 py-1.5">
                      <span className="inline-flex items-center">
                        <button
                          type="button"
                          onClick={() => toggleSort('tier')}
                          className="inline-flex items-center gap-1 py-1 uppercase leading-[1.45] hover:text-ink"
                        >
                          Cấp bậc {renderSortIcon('tier')}
                        </button>
                        <ColumnCopyButton
                          label="Cấp bậc"
                          getText={copyColumnValues('CapBac', (e) => `${e.tier} · ${e.roleTitle}`)}
                        />
                      </span>
                    </th>
                    <th className="whitespace-nowrap px-2.5 py-1.5">
                      <span className="inline-flex items-center">
                        <button
                          type="button"
                          onClick={() => toggleSort('checkIn')}
                          className="inline-flex items-center gap-1 py-1 uppercase leading-[1.45] hover:text-ink"
                        >
                          Chấm công {renderSortIcon('checkIn')}
                        </button>
                        <ColumnCopyButton
                          label="Chấm công"
                          getText={copyColumnValues('ChamCong', (e) => `${e.checkIn ?? '--:--'} → ${e.checkOut ?? '--:--'}`)}
                        />
                      </span>
                    </th>
                    <th className="whitespace-nowrap px-2.5 py-1.5 text-right">
                      <span className="inline-flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => toggleSort('workedMinutes')}
                          className="inline-flex items-center justify-end gap-1 py-1 uppercase leading-[1.45] hover:text-ink"
                        >
                          Giờ công {renderSortIcon('workedMinutes')}
                        </button>
                        <ColumnCopyButton
                          label="Giờ công"
                          getText={copyColumnValues('GioCong', (e) => formatMinutes(e.workedMinutes))}
                        />
                      </span>
                    </th>
                    {optionalCols.map((col) => (
                      <th
                        key={col}
                        className={`whitespace-nowrap px-2.5 py-1.5 ${col === 'confidence' ? 'text-right' : ''}`}
                      >
                        {OPTIONAL_COLS.find((o) => o.id === col)?.label}
                      </th>
                    ))}
                    <th className="whitespace-nowrap py-1.5 pl-2.5 pr-4 text-right">
                      <span className="inline-flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => toggleSort('status')}
                          className="inline-flex items-center justify-end gap-1 py-1 uppercase leading-[1.45] hover:text-ink"
                        >
                          Trạng thái {renderSortIcon('status')}
                        </button>
                        <ColumnCopyButton
                          label="Trạng thái"
                          getText={copyColumnValues('TrangThai', (e) => STATUS_META[e.status].label)}
                        />
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>{paged.map((emp) => renderRowCells(emp))}</tbody>
              </table>
            </div>

            {/* Real pagination bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-subtle px-4 py-2.5 text-xs text-ink-secondary tabular-nums">
              <div className="flex items-center gap-3">
                <span>
                  Hiển thị {(safePage - 1) * pageSize + 1}–
                  {Math.min(safePage * pageSize, sorted.length)} / {sorted.length} nhân sự
                </span>
                <Combobox
                  compact
                  menuPlacement="top"
                  value={String(pageSize)}
                  onChange={(val) => {
                    setPageSize(Number(val));
                    setPage(1);
                  }}
                  ariaLabel="Số dòng mỗi trang"
                  options={[
                    { value: '10', label: '10 / trang' },
                    { value: '15', label: '15 / trang' },
                    { value: '30', label: '30 / trang' },
                  ]}
                  className="w-[116px]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-input border border-line-strong bg-surface text-ink disabled:opacity-40 sm:h-8 sm:w-8"
                  aria-label="Trang trước"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="px-2 font-mono text-xs text-ink">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-input border border-line-strong bg-surface text-ink disabled:opacity-40 sm:h-8 sm:w-8"
                  aria-label="Trang sau"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'grouped' && (
          <div className="relative overflow-hidden rounded-card border border-line bg-surface">
            <div
              aria-hidden="true"
              data-stuck={isGroupedScrolled ? 'true' : 'false'}
              className="sticky-stuck-shadow pointer-events-none absolute inset-x-0 z-30 h-2"
              style={{ top: groupedTheadH }}
            />
            <div
              ref={groupedScrollRef}
              data-lenis-prevent=""
              onScroll={(e) => {
                const top = e.currentTarget.scrollTop;
                savedScrollRef.current.grouped = top;
                const stuck = top > 2;
                setIsGroupedScrolled((prev) => (prev === stuck ? prev : stuck));
              }}
              className="thin-scroll max-h-[600px] overflow-auto"
            >
              <table className="w-full border-collapse text-left tabular-nums">
                <thead
                  ref={groupedTheadRef}
                  data-stuck={isGroupedScrolled ? 'true' : 'false'}
                  className="sticky-thead sticky top-0 z-20 border-b border-line bg-subtle text-[11.5px] font-semibold uppercase tracking-wide text-ink-secondary"
                >
                  <tr>
                    <th className="w-10 py-2.5 pl-4 pr-2">
                      <input
                        type="checkbox"
                        checked={allChecked}
                        onChange={toggleSelectAllVisible}
                        aria-label="Chọn tất cả"
                        className="h-4 w-4 rounded border-line-strong text-accent focus:ring-accent"
                      />
                    </th>
                    <th className="sticky-col-shadow sticky left-0 z-30 min-w-[215px] whitespace-nowrap bg-subtle px-2.5 py-2.5">Nhân viên</th>
                    <th className="whitespace-nowrap px-2.5 py-2.5">Cấp bậc</th>
                    <th className="whitespace-nowrap px-2.5 py-2.5">Chấm công</th>
                    <th className="whitespace-nowrap px-2.5 py-2.5 text-right">Giờ công</th>
                    {optionalCols.map((col) => (
                      <th
                        key={col}
                        className={`whitespace-nowrap px-2.5 py-2.5 ${col === 'confidence' ? 'text-right' : ''}`}
                      >
                        {OPTIONAL_COLS.find((o) => o.id === col)?.label}
                      </th>
                    ))}
                    <th className="whitespace-nowrap py-2.5 pl-2.5 pr-4 text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((g) => {
                    const collapsed = collapsedGroups.has(g.key);
                    const presentCount = g.rows.filter(
                      (r) => r.status === 'on_time' || r.status === 'overtime'
                    ).length;
                    const lateCount = g.rows.filter((r) => r.status === 'late').length;
                    return (
                      <React.Fragment key={g.key}>
                        <tr className="border-b border-line bg-recessed">
                          <td colSpan={6 + optionalCols.length} className="p-0">
                            <button
                              type="button"
                              onClick={() => toggleGroup(g.key)}
                              className="flex w-full items-center justify-between px-4 py-2 text-left text-xs font-semibold text-ink hover:bg-[#E7E9E3]"
                              aria-expanded={!collapsed}
                            >
                              <span className="flex items-center gap-2">
                                {collapsed ? (
                                  <ChevronRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                                )}
                                {g.accent && (
                                  <span
                                    className="h-3 w-1 rounded-full"
                                    style={{ backgroundColor: g.accent }}
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{g.label}</span>
                                <span className="font-mono text-ink-muted tabular-nums">
                                  ({g.rows.length})
                                </span>
                              </span>
                              <span className="font-mono text-[11px] font-medium text-ink-secondary tabular-nums">
                                {presentCount} có mặt
                                {lateCount > 0 ? ` · ${lateCount} đi muộn` : ''}
                              </span>
                            </button>
                          </td>
                        </tr>
                        {!collapsed && g.rows.map((emp) => renderRowCells(emp))}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {viewMode === 'tree' && (
          <div className="overflow-hidden rounded-card border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line bg-subtle px-4 py-2.5 text-xs font-semibold text-ink-secondary">
              <span>Sơ đồ báo cáo trực tiếp (L6 → L1)</span>
              <span className="font-mono tabular-nums">{employees.length} nhân sự</span>
            </div>
            <div data-lenis-prevent="" className="thin-scroll max-h-[600px] overflow-auto">
              {renderTreeNodes(treeRoots)}
            </div>
          </div>
        )}
        </PageTransition>
      </RevealRegion>

      {/* Mobile < 768px Stacked Summary Cards & Grouped Accordions (zero squished desktop table) */}
      {viewMode === 'flat' && (
        <div className="space-y-2.5 md:hidden">
          {paged.map((emp) => {
            const isSelected = selectedIds.has(emp.id);
            return (
              <div
                key={emp.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectEmployee(emp.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectEmployee(emp.id);
                  }
                }}
                className={`rounded-card border p-3.5 transition-colors duration-150 ${
                  isSelected ? 'border-accent bg-accent-soft/45' : 'border-line bg-surface active:bg-subtle'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelect(emp.id);
                      }}
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        isSelected ? 'bg-accent text-white' : emp.avatarTone
                      }`}
                      aria-label={`Chọn ${emp.fullName}`}
                    >
                      {formatInitials(emp.fullName)}
                    </button>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{emp.fullName}</p>
                      <p className="truncate font-mono text-[11px] text-ink-muted">
                        {emp.tier} · {emp.id} · {emp.department}
                      </p>
                    </div>
                  </div>
                  <StatusPill status={emp.status} compact />
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 font-mono text-xs tabular-nums">
                  <span className="text-ink-secondary">
                    {emp.checkIn ?? '--:--'} → {emp.checkOut ?? '--:--'}
                  </span>
                  <span className="font-semibold text-ink">
                    {formatMinutes(emp.workedMinutes)}
                    {emp.overtimeMinutes > 0 && (
                      <span className="ml-1.5 text-accent">+{emp.overtimeMinutes}p</span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
          {/* Mobile pagination */}
          <div className="flex items-center justify-between rounded-card border border-line bg-surface px-3 py-2 text-xs text-ink-secondary tabular-nums">
            <span>Trang {safePage} / {totalPages}</span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="min-w-[60px]"
              >
                Trước
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="min-w-[60px]"
              >
                Sau
              </Button>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'grouped' && (
        <div className="space-y-3 md:hidden">
          {groups.map((g) => {
            const collapsed = collapsedGroups.has(g.key);
            const presentCount = g.rows.filter(
              (r) => r.status === 'on_time' || r.status === 'overtime'
            ).length;
            const lateCount = g.rows.filter((r) => r.status === 'late').length;
            return (
              <section key={g.key} className="overflow-hidden rounded-card border border-line bg-surface">
                <button
                  type="button"
                  onClick={() => toggleGroup(g.key)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-2 bg-recessed px-3.5 py-2.5 text-left text-xs font-semibold text-ink"
                  aria-expanded={!collapsed}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {collapsed ? (
                      <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                    )}
                    {g.accent && (
                      <span
                        className="h-3.5 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: g.accent }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{g.label}</span>
                    <span className="shrink-0 font-mono text-ink-muted tabular-nums">({g.rows.length})</span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-medium text-ink-secondary tabular-nums">
                    {presentCount} có mặt{lateCount > 0 ? ` · ${lateCount} trễ` : ''}
                  </span>
                </button>
                <Collapsible open={!collapsed}>
                  <div className="divide-y divide-line">
                    {g.rows.map((emp) => {
                      const isSelected = selectedIds.has(emp.id);
                      return (
                        <div
                          key={emp.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectEmployee(emp.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectEmployee(emp.id);
                            }
                          }}
                          className={`p-3.5 transition-colors duration-150 ${
                            isSelected ? 'bg-accent-soft/45' : 'bg-surface active:bg-subtle'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSelect(emp.id);
                                }}
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                  isSelected ? 'bg-accent text-white' : emp.avatarTone
                                }`}
                                aria-label={`Chọn ${emp.fullName}`}
                              >
                                {formatInitials(emp.fullName)}
                              </button>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-ink">{emp.fullName}</p>
                                <p className="truncate font-mono text-[11px] text-ink-muted">
                                  {emp.tier} · {emp.id} · {emp.department}
                                </p>
                              </div>
                            </div>
                            <StatusPill status={emp.status} compact />
                          </div>
                          <div className="mt-2.5 flex items-center justify-between font-mono text-xs tabular-nums">
                            <span className="text-ink-secondary">
                              {emp.checkIn ?? '--:--'} → {emp.checkOut ?? '--:--'}
                            </span>
                            <span className="font-semibold text-ink">{formatMinutes(emp.workedMinutes)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Collapsible>
              </section>
            );
          })}
        </div>
      )}

      {/* Inline Contextual Bulk-Action Bar (zero floating overlap over rows or pagination) */}
      {selectedIds.size > 0 && (
        <div
          className="animate-fade-in flex flex-wrap items-center justify-between gap-2 rounded-card border border-kiosk-line bg-kiosk px-4 py-2.5 text-white shadow-popover"
          role="region"
          aria-label="Thao tác hàng loạt"
        >
          <span className="font-mono text-xs font-medium tabular-nums">
            {selectedIds.size} nhân sự đã chọn
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onBulkApprove(Array.from(selectedIds));
                setSelectedIds(new Set());
              }}
              className="min-h-[44px] rounded-input bg-accent px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-accent-hover md:min-h-[36px]"
            >
              Duyệt công
            </button>
            <button
              type="button"
              onClick={() => {
                onBulkShift(Array.from(selectedIds));
                setSelectedIds(new Set());
              }}
              className="min-h-[44px] rounded-input border border-[#3E4C47] bg-kiosk-elevated px-3 text-xs font-medium text-[#E5ECE9] hover:border-[#62756E] md:min-h-[36px]"
            >
              Đổi ca
            </button>
            <button
              type="button"
              onClick={async () => {
                const target = employees.filter((e) => selectedIds.has(e.id));
                const ok = await copyText(buildTsv(target, exportColumns));
                if (ok) {
                  setBulkCopied(true);
                  window.setTimeout(() => setBulkCopied(false), 1200);
                }
              }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-input border border-[#3E4C47] bg-kiosk-elevated px-3 text-xs font-medium text-[#E5ECE9] hover:border-[#62756E] md:min-h-[36px]"
            >
              {bulkCopied ? (
                <Check className="animate-icon-pop h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Copy TSV
            </button>
            <button
              type="button"
              onClick={() => {
                onBulkExport(Array.from(selectedIds));
                setSelectedIds(new Set());
              }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-input border border-[#3E4C47] bg-kiosk-elevated px-3 text-xs font-medium text-[#E5ECE9] hover:border-[#62756E] md:min-h-[36px]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Xuất CSV
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="inline-flex h-11 w-11 items-center justify-center rounded-input text-[#B8C4BF] hover:bg-kiosk-elevated hover:text-white md:h-9 md:w-9"
              aria-label="Bỏ chọn"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <TableImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        onImport={onImportEmployees}
      />
    </div>
  );
};
