import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronLeft,
  Router,
  ScanFace,
  Search,
  Users,
} from 'lucide-react';
import { BiometricPanel, type BiometricCommitPayload } from './components/BiometricPanel';
import { CommandPalette } from './components/CommandPalette';
import { DevicesView } from './components/DevicesView';
import { EmployeeDrawer } from './components/EmployeeDrawer';
import { EmployeeTable } from './components/EmployeeTable';
import {
  BiometricSkeleton,
  EmptyState,
  ErrorOfflineState,
  RoleLockedState,
  TableSkeleton,
  TrackingSkeleton,
} from './components/StatePanels';
import { ToastHost } from './components/ToastHost';
import { TrackingView, type QuickFilter } from './components/TrackingView';
import {
  BrandLogo,
  Button,
  Combobox,
  Input,
  PageTransition,
  RevealRegion,
  useSmoothScroll,
  type ImportedEmployeeRow,
} from './components/ui';
import {
  DEPARTMENTS,
  INITIAL_DEVICE_LOGS,
  INITIAL_EMPLOYEES,
  INITIAL_EXCEPTIONS,
  INITIAL_TERMINALS,
  TIER_META,
  TIER_ORDER,
  timeToMinutes,
} from './data/fixtures';
import type {
  DensityMode,
  DeviceLog,
  Employee,
  ExceptionItem,
  HierarchyTierCode,
  NavSection,
  SystemStateMode,
  TerminalDevice,
  ToastMessage,
} from './types';

const NAV_ITEMS: { id: NavSection; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'tracking', label: 'Theo dõi công', shortLabel: 'Theo dõi', icon: Activity },
  { id: 'biometric', label: 'Chấm công sinh trắc', shortLabel: 'Sinh trắc', icon: ScanFace },
  { id: 'employees', label: 'Nhân sự & Cấp bậc', shortLabel: 'Nhân sự', icon: Users },
  { id: 'devices', label: 'Thiết bị & Cổng', shortLabel: 'Thiết bị', icon: Router },
];

const STATE_OPTIONS: { id: SystemStateMode; label: string }[] = [
  { id: 'populated', label: 'Hoạt động' },
  { id: 'loading', label: 'Skeleton' },
  { id: 'empty', label: 'Trống' },
  { id: 'error', label: 'Lỗi / Offline' },
  { id: 'role_locked', label: 'Khóa quyền' },
];

export default function App() {
  useSmoothScroll();
  const [activeNav, setActiveNav] = useState<NavSection>('tracking');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [stateMode, setStateMode] = useState<SystemStateMode>('populated');

  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [exceptions, setExceptions] = useState<ExceptionItem[]>(INITIAL_EXCEPTIONS);
  const [deviceLogs, setDeviceLogs] = useState<DeviceLog[]>(INITIAL_DEVICE_LOGS);
  const [terminals, setTerminals] = useState<TerminalDevice[]>(INITIAL_TERMINALS);

  // Shared filters across views
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('Mọi phòng ban');
  const [tierFilter, setTierFilter] = useState<'ALL' | HierarchyTierCode>('ALL');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [density, setDensity] = useState<DensityMode>('comfortable');

  // Drawer, command palette, toasts, highlight pulse
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [latestLogId, setLatestLogId] = useState<string | null>(null);

  const toastTimers = useRef<Record<string, number>>({});

  const pushToast = useCallback((msg: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...msg, id }]);
    toastTimers.current[id] = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      delete toastTimers.current[id];
    }, 6000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    if (toastTimers.current[id]) {
      window.clearTimeout(toastTimers.current[id]);
      delete toastTimers.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const flashEmployeeRow = useCallback((id: string) => {
    setHighlightedId(id);
    window.setTimeout(() => {
      setHighlightedId((cur) => (cur === id ? null : cur));
    }, 1400);
  }, []);

  // Global keyboard shortcut Cmd/Ctrl+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((e) => {
      if (deptFilter !== 'Mọi phòng ban' && e.department !== deptFilter) return false;
      if (tierFilter !== 'ALL' && e.tier !== tierFilter) return false;
      if (quickFilter !== 'all') {
        if (quickFilter === 'absent') {
          if (e.status !== 'absent' && e.status !== 'missing_out') return false;
        } else if (e.status !== quickFilter) {
          return false;
        }
      }
      if (q) {
        const hit =
          e.fullName.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          e.roleTitle.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [employees, deptFilter, tierFilter, quickFilter, searchQuery]);

  const selectedEmployee = useMemo(
    () => employees.find((e) => e.id === selectedEmployeeId) ?? null,
    [employees, selectedEmployeeId]
  );

  // Sync timeline reference marker dynamically with latest biometric/log event (floor 18:45)
  const referenceMinutes = useMemo(() => {
    let latest = 18 * 60 + 45;
    deviceLogs.forEach((log) => {
      const m = timeToMinutes(log.timestamp.slice(0, 5));
      if (!Number.isNaN(m) && m > latest) latest = m;
    });
    return latest;
  }, [deviceLogs]);

  // Instant real-time commit from Biometric Face / Fingerprint / PIN kiosk
  const handleBiometricCommit = useCallback(
    (payload: BiometricCommitPayload) => {
      const hhmm = payload.timeStr.slice(0, 5);
      const targetEmp = employees.find((e) => e.id === payload.employeeId);
      if (!targetEmp) return;

      const punchMin = timeToMinutes(hhmm);
      const shiftStartMin = timeToMinutes(targetEmp.shiftStart);
      const shiftEndMin = timeToMinutes(targetEmp.shiftEnd);

      const nextCheckIn =
        payload.action === 'check_in' ? hhmm : targetEmp.checkIn ?? targetEmp.shiftStart;
      const nextCheckOut = payload.action === 'check_out' ? hhmm : targetEmp.checkOut;

      const lateMinutes =
        payload.action === 'check_in' ? Math.max(0, punchMin - shiftStartMin) : targetEmp.lateMinutes;
      const otMinutes =
        payload.action === 'check_out' ? Math.max(0, punchMin - shiftEndMin) : targetEmp.overtimeMinutes;
      const nextStatus =
        otMinutes > 15
          ? 'overtime'
          : lateMinutes > 5
          ? 'late'
          : 'on_time';

      const computedWorked = nextCheckOut
        ? Math.max(0, timeToMinutes(nextCheckOut) - timeToMinutes(nextCheckIn) - 60)
        : Math.max(targetEmp.workedMinutes, 60);

      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === payload.employeeId
            ? {
                ...emp,
                checkIn: nextCheckIn,
                checkOut: nextCheckOut,
                status: nextStatus,
                workedMinutes: computedWorked,
                lateMinutes,
                overtimeMinutes: otMinutes,
                method: payload.method,
                gate: payload.gate,
                confidence: payload.confidence,
              }
            : emp
        )
      );

      const newLog: DeviceLog = {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        timestamp: payload.timeStr,
        gate: payload.gate,
        branch: payload.branch,
        employeeId: targetEmp.id,
        employeeName: targetEmp.fullName,
        action: payload.action,
        method: payload.method,
        confidence: payload.confidence,
        note: payload.lowConfidenceFlag
          ? 'Tin cậy thấp · Cần duyệt'
          : payload.action === 'check_in'
          ? lateMinutes > 5
            ? `Muộn ${lateMinutes}p`
            : 'Hợp lệ'
          : otMinutes > 15
          ? `Tăng ca +${otMinutes}p`
          : 'Ra ca hợp lệ',
      };
      setDeviceLogs((prev) => [newLog, ...prev]);
      setLatestLogId(newLog.id);

      if (payload.lowConfidenceFlag) {
        const newExc: ExceptionItem = {
          id: `EXC-${Date.now().toString().slice(-4)}`,
          employeeId: targetEmp.id,
          employeeName: targetEmp.fullName,
          tier: targetEmp.tier,
          department: targetEmp.department,
          type: 'low_confidence',
          summary: `Độ tin cậy khuôn mặt thấp (${payload.confidence?.toFixed(1)}%)`,
          detail: `${payload.gate} · ${payload.branch} lúc ${hhmm}`,
          timestamp: hhmm,
          severity: 'high',
          confidence: payload.confidence ?? undefined,
          status: 'pending',
        };
        setExceptions((prev) => [newExc, ...prev]);
      }

      setTerminals((prev) =>
        prev.map((t) =>
          t.name.startsWith(payload.gate)
            ? { ...t, todayScans: t.todayScans + 1, lastHeartbeat: payload.timeStr }
            : t
        )
      );

      flashEmployeeRow(targetEmp.id);
      // Only surface a corner toast on low-confidence warning; routine success shows inside viewfinder
      if (payload.lowConfidenceFlag) {
        pushToast({
          title: `Cần duyệt mẫu mặt · ${payload.confidence?.toFixed(1)}%`,
          detail: `${targetEmp.fullName} · ${payload.gate}`,
          tone: 'warn',
        });
      }
    },
    [employees, flashEmployeeRow, pushToast]
  );

  // Optimistic Exception Approve / Reject with exact Undo rollback toast
  const handleExceptionDecision = useCallback(
    (id: string, nextStatus: 'approved' | 'rejected') => {
      const target = exceptions.find((e) => e.id === id);
      if (!target) return;
      const prevEmp = employees.find((emp) => emp.id === target.employeeId);

      setExceptions((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: nextStatus } : e))
      );

      if (nextStatus === 'approved' && (target.type === 'missing_out' || target.type === 'low_confidence')) {
        setEmployees((prev) =>
          prev.map((emp) =>
            emp.id === target.employeeId
              ? {
                  ...emp,
                  status: emp.lateMinutes > 5 ? 'late' : emp.overtimeMinutes > 15 ? 'overtime' : 'on_time',
                  checkOut: target.type === 'missing_out' ? emp.shiftEnd : emp.checkOut,
                }
              : emp
          )
        );
      }

      flashEmployeeRow(target.employeeId);
      pushToast({
        title: nextStatus === 'approved' ? 'Đã duyệt ngoại lệ' : 'Đã từ chối ngoại lệ',
        detail: `${target.employeeName} · ${target.summary}`,
        tone: nextStatus === 'approved' ? 'ok' : 'neutral',
        undoLabel: 'Hoàn tác',
        onUndo: () => {
          setExceptions((prev) =>
            prev.map((e) => (e.id === id ? { ...e, status: 'pending' } : e))
          );
          if (prevEmp) {
            setEmployees((prev) =>
              prev.map((emp) => (emp.id === prevEmp.id ? prevEmp : emp))
            );
          }
          pushToast({ title: 'Đã hoàn tác về hàng đợi', tone: 'neutral' });
        },
      });
    },
    [employees, exceptions, flashEmployeeRow, pushToast]
  );

  const handleAdjustPunch = useCallback(
    (employeeId: string, checkIn: string, checkOut: string): boolean => {
      if (!checkIn || !checkOut) {
        pushToast({ title: 'Vui lòng nhập đầy đủ giờ vào và giờ ra', tone: 'bad' });
        return false;
      }
      const inMin = timeToMinutes(checkIn);
      const outMin = timeToMinutes(checkOut);
      if (outMin <= inMin) {
        pushToast({ title: 'Giờ ra phải lớn hơn giờ vào', tone: 'bad' });
        return false;
      }
      const prevEmp = employees.find((e) => e.id === employeeId);
      const worked = Math.max(0, outMin - inMin - 60);
      setEmployees((prev) =>
        prev.map((e) => {
          if (e.id !== employeeId) return e;
          const late = Math.max(0, inMin - timeToMinutes(e.shiftStart));
          const ot = Math.max(0, outMin - timeToMinutes(e.shiftEnd));
          return {
            ...e,
            checkIn,
            checkOut,
            workedMinutes: worked,
            lateMinutes: late,
            overtimeMinutes: ot,
            method: 'manual',
            status: ot > 15 ? 'overtime' : late > 5 ? 'late' : 'on_time',
          };
        })
      );
      flashEmployeeRow(employeeId);
      pushToast({
        title: 'Đã cập nhật giờ chấm công',
        detail: `${checkIn} → ${checkOut}`,
        tone: 'ok',
        undoLabel: 'Hoàn tác',
        onUndo: () => {
          if (prevEmp) {
            setEmployees((prev) => prev.map((emp) => (emp.id === prevEmp.id ? prevEmp : emp)));
          }
          pushToast({ title: 'Đã khôi phục giờ chấm cũ', tone: 'neutral' });
        },
      });
      return true;
    },
    [employees, flashEmployeeRow, pushToast]
  );

  const exportCsv = useCallback(
    (ids: string[]) => {
      const targetRows = employees.filter((e) => ids.includes(e.id));
      const header = ['MaNV', 'HoTen', 'CapBac', 'PhongBan', 'ChiNhanh', 'GioVao', 'GioRa', 'PhutCong', 'TrangThai'];
      const csv = [
        header.join(','),
        ...targetRows.map((r) =>
          [
            r.id,
            `"${r.fullName}"`,
            r.tier,
            `"${r.department}"`,
            `"${r.branch}"`,
            r.checkIn ?? '',
            r.checkOut ?? '',
            r.workedMinutes,
            r.status,
          ].join(',')
        ),
      ].join('\n');

      const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bang-cong-2026-12-25-${targetRows.length}ns.csv`;
      a.click();
      URL.revokeObjectURL(url);
    },
    [employees]
  );

  const handleBulkApprove = useCallback(
    (ids: string[]) => {
      const snapshot = new Map(employees.filter((e) => ids.includes(e.id)).map((e) => [e.id, e]));
      setEmployees((prev) =>
        prev.map((e) =>
          ids.includes(e.id) && (e.status === 'missing_out' || e.status === 'late')
            ? { ...e, status: 'on_time', checkOut: e.checkOut ?? e.shiftEnd }
            : e
        )
      );
      pushToast({
        title: `Đã duyệt công cho ${ids.length} nhân sự`,
        tone: 'ok',
        undoLabel: 'Hoàn tác',
        onUndo: () => {
          setEmployees((prev) => prev.map((e) => snapshot.get(e.id) ?? e));
          pushToast({ title: 'Đã hoàn tác duyệt công', tone: 'neutral' });
        },
      });
    },
    [employees, pushToast]
  );

  const handleBulkShift = useCallback(
    (ids: string[]) => {
      const snapshot = new Map(employees.filter((e) => ids.includes(e.id)).map((e) => [e.id, e]));
      setEmployees((prev) =>
        prev.map((e) =>
          ids.includes(e.id)
            ? { ...e, shiftName: 'Hành chính linh hoạt', shiftStart: '08:30', shiftEnd: '18:00' }
            : e
        )
      );
      pushToast({
        title: `Đã chuyển ca 08:30–18:00 cho ${ids.length} nhân sự`,
        tone: 'neutral',
        undoLabel: 'Hoàn tác',
        onUndo: () => {
          setEmployees((prev) => prev.map((e) => snapshot.get(e.id) ?? e));
          pushToast({ title: 'Đã hoàn tác đổi ca', tone: 'neutral' });
        },
      });
    },
    [employees, pushToast]
  );

  const handleImportEmployees = useCallback(
    (rows: ImportedEmployeeRow[]) => {
      const prevList = employees;
      const existingIds = new Set(employees.map((e) => e.id));
      const newOnes: Employee[] = rows.map((r, i) => ({
        id: existingIds.has(r.id) ? `${r.id}-${i + 1}` : r.id,
        fullName: r.fullName,
        roleTitle: r.roleTitle,
        tier: r.tier,
        department: r.department,
        branch: r.branch,
        managerId: 'EMP-0001',
        email: `${r.id.toLowerCase()}@minhlong-ind.vn`,
        phone: '0900 000 000',
        pinCode: String(100000 + ((i + 17) * 7331) % 899999),
        shiftName: 'Hành chính chuẩn',
        shiftStart: '08:00',
        shiftEnd: '17:30',
        checkIn: r.checkIn,
        checkOut: null,
        status: r.checkIn ? (timeToMinutes(r.checkIn) > 8 * 60 + 5 ? 'late' : 'on_time') : 'absent',
        workedMinutes: r.checkIn ? Math.max(0, 17 * 60 + 30 - timeToMinutes(r.checkIn) - 60) : 0,
        lateMinutes: r.checkIn ? Math.max(0, timeToMinutes(r.checkIn) - 8 * 60) : 0,
        overtimeMinutes: 0,
        method: r.checkIn ? 'manual' : null,
        gate: r.checkIn ? 'Nhập dữ liệu' : null,
        confidence: null,
        hasAvatar: false,
        avatarTone: 'bg-[#E4E7E4] text-[#222823]',
        faceEnrolled: false,
        faceTemplateDate: null,
        fingerprintsEnrolled: 0,
        fingerprintQuality: null,
        leaveBalance: 12,
        leaveUsed: 0,
        permissions: ['Tự chấm công'],
        history: [],
      }));

      setEmployees((prev) => [...newOnes, ...prev]);
      flashEmployeeRow(newOnes[0]?.id ?? '');
      pushToast({
        title: `Đã nhập ${newOnes.length} nhân sự vào bảng`,
        detail: 'Sẵn sàng đối soát và phân ca',
        tone: 'ok',
        undoLabel: 'Hoàn tác',
        onUndo: () => {
          setEmployees(prevList);
          pushToast({ title: 'Đã hoàn tác lượt nhập dữ liệu', tone: 'neutral' });
        },
      });
    },
    [employees, flashEmployeeRow, pushToast]
  );

  const handlePingTerminal = useCallback(
    (id: string) => {
      const now = new Date();
      const ts = [now.getHours(), now.getMinutes(), now.getSeconds()]
        .map((n) => String(n).padStart(2, '0'))
        .join(':');
      setTerminals((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, status: 'online', latencyMs: 28 + Math.floor(Math.random() * 24), lastHeartbeat: ts }
            : t
        )
      );
    },
    []
  );

  const resetFilters = () => {
    setSearchQuery('');
    setDeptFilter('Mọi phòng ban');
    setTierFilter('ALL');
    setQuickFilter('all');
    if (stateMode === 'empty') setStateMode('populated');
  };

  const pendingExcCount = exceptions.filter((e) => e.status === 'pending').length;

  const pageTitle =
    activeNav === 'tracking'
      ? 'Theo dõi chấm công'
      : activeNav === 'biometric'
      ? 'Chấm công sinh trắc học'
      : activeNav === 'employees'
      ? 'Nhân sự & Cấp bậc'
      : 'Thiết bị & Cổng quét';

  const renderMainContent = () => {
    if (stateMode === 'loading') {
      if (activeNav === 'biometric') return <BiometricSkeleton />;
      if (activeNav === 'employees') return <TableSkeleton density={density} rows={9} />;
      return <TrackingSkeleton />;
    }

    if (stateMode === 'error') {
      return (
        <ErrorOfflineState
          draftNote="Các thao tác nháp vẫn được giữ cục bộ."
          onRetry={() => {
            setStateMode('loading');
            window.setTimeout(() => setStateMode('populated'), 650);
          }}
        />
      );
    }

    if (stateMode === 'role_locked') {
      return (
        <RoleLockedState
          permissionCode={
            activeNav === 'devices' ? 'TERMINAL_ADMIN' : 'HR_ATTENDANCE_APPROVE'
          }
          onBack={() => setStateMode('populated')}
        />
      );
    }

    if (stateMode === 'empty' || (activeNav === 'employees' && filteredEmployees.length === 0)) {
      return (
        <EmptyState
          title="Không có bản ghi phù hợp"
          hint="Thử xóa bộ lọc phòng ban, cấp bậc hoặc từ khóa tìm kiếm hiện tại."
          actionLabel="Xóa toàn bộ bộ lọc"
          onAction={resetFilters}
        />
      );
    }

    if (activeNav === 'tracking') {
      return (
        <TrackingView
          employees={employees}
          exceptions={exceptions}
          deviceLogs={deviceLogs}
          quickFilter={quickFilter}
          onQuickFilterChange={(f) => {
            setQuickFilter(f);
          }}
          onApproveException={(id) => handleExceptionDecision(id, 'approved')}
          onRejectException={(id) => handleExceptionDecision(id, 'rejected')}
          onInspectEmployee={(id) => setSelectedEmployeeId(id)}
          onOpenEmployees={() => setActiveNav('employees')}
          highlightedId={highlightedId}
          referenceMinutes={referenceMinutes}
          latestLogId={latestLogId}
          onConsumeLatestLog={() => setLatestLogId(null)}
        />
      );
    }

    if (activeNav === 'biometric') {
      return (
        <BiometricPanel
          employees={employees}
          onCommit={handleBiometricCommit}
          onInspectEmployee={(id) => setSelectedEmployeeId(id)}
        />
      );
    }

    if (activeNav === 'employees') {
      return (
        <div className="space-y-3">
          {/* Compact Inline Filter Bar */}
          <RevealRegion direction="from-top">
          <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
            <div className="relative col-span-2 sm:min-w-[240px] sm:flex-1 sm:max-w-[300px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên, mã EMP, chức danh…"
                className="w-full pl-9"
              />
            </div>

            <Combobox
              value={deptFilter}
              onChange={setDeptFilter}
              ariaLabel="Lọc phòng ban"
              options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
              className="w-full sm:w-[190px]"
            />

            <Combobox
              value={tierFilter}
              onChange={(val) => setTierFilter(val as 'ALL' | HierarchyTierCode)}
              ariaLabel="Lọc cấp bậc"
              options={[
                { value: 'ALL', label: 'Mọi cấp bậc' },
                ...TIER_ORDER.map((t) => ({ value: t, label: `${t} · ${TIER_META[t].label}` })),
              ]}
              className="w-full sm:w-[210px]"
            />

            {(searchQuery || deptFilter !== 'Mọi phòng ban' || tierFilter !== 'ALL' || quickFilter !== 'all') && (
              <Button variant="ghost" size="sm" onClick={resetFilters} className="text-accent hover:bg-accent-soft">
                Xóa lọc
              </Button>
            )}
          </div>
          </RevealRegion>

          <EmployeeTable
            employees={filteredEmployees}
            allEmployees={employees}
            density={density}
            onDensityChange={setDensity}
            onSelectEmployee={(id) => setSelectedEmployeeId(id)}
            highlightedId={highlightedId}
            referenceMinutes={referenceMinutes}
            onBulkApprove={handleBulkApprove}
            onBulkShift={handleBulkShift}
            onBulkExport={exportCsv}
            onImportEmployees={handleImportEmployees}
            drawerOpen={Boolean(selectedEmployee)}
          />
        </div>
      );
    }

    return (
      <DevicesView
        terminals={terminals}
        logs={deviceLogs}
        onPingTerminal={handlePingTerminal}
        onInspectEmployee={(id) => setSelectedEmployeeId(id)}
      />
    );
  };

  return (
    <div
      data-surface-mode="operate"
      data-motion-style="operational-instrument"
      className="flex h-[100dvh] flex-col overflow-hidden bg-canvas text-ink md:h-auto md:min-h-[100svh] md:flex-row md:overflow-visible"
    >
      {/* Desktop Left Navigation Rail (no layout-thrashing width transition) */}
      <aside
        className={`sticky top-0 hidden h-[100dvh] shrink-0 flex-col border-r border-line bg-surface md:flex ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[232px]'
        }`}
      >
        <div className="flex h-14 items-center justify-between gap-2 border-b border-line px-3">
          {!sidebarCollapsed && <BrandLogo subtitle="CA TRỰC 25/12" />}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-input text-ink-muted hover:bg-recessed hover:text-ink ${
              sidebarCollapsed ? 'mx-auto' : ''
            }`}
            aria-label={sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          >
            {sidebarCollapsed ? (
              <BrandLogo compact />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-2.5" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-input px-2.5 text-[13px] font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-secondary hover:bg-subtle hover:text-ink'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!sidebarCollapsed && (
                  <>
                    <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                    {item.id === 'tracking' && pendingExcCount > 0 && (
                      <span className="rounded-full bg-warn-bg px-1.5 py-0.5 font-mono text-[11px] font-semibold text-warn tabular-nums">
                        {pendingExcCount}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom 5-state interactive tester */}
        {!sidebarCollapsed && (
          <div className="border-t border-line p-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Chế độ trạng thái (5)
              </span>
              <Combobox
                value={stateMode}
                onChange={setStateMode}
                ariaLabel="Chế độ trạng thái kiểm thử"
                menuPlacement="top"
                options={STATE_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
                className="mt-1.5"
                triggerClassName="bg-subtle font-medium"
              />
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area (independent flex scroll region on mobile -> zero overlap under bottom nav) */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:overflow-visible">
        {/* Scoped Context Header (56px, opaque + 1px bottom hairline) */}
        <header className="safe-top shrink-0 border-b border-line bg-surface md:sticky md:top-0 md:z-30">
          <div className="flex h-14 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <BrandLogo compact className="md:hidden" />
              <h1 className="truncate text-[15px] font-semibold leading-[1.3] tracking-[-0.015em] text-ink sm:text-[17px]">
                {pageTitle}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPaletteOpen(true)}
                className="min-w-[44px] bg-subtle text-ink-secondary hover:bg-recessed hover:text-ink"
                aria-label="Mở tìm kiếm nhanh"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Tìm nhanh</span>
                <kbd className="hidden rounded border border-line-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline">
                  Ctrl K
                </kbd>
              </Button>

              {activeNav !== 'biometric' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setActiveNav('biometric')}
                  className="min-w-[44px]"
                >
                  <ScanFace className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Chấm công ngay</span>
                  <span className="sm:hidden">Quét</span>
                </Button>
              )}
            </div>
          </div>

          {/* Mobile compact 5-state switcher strip */}
          <div className="flex items-center justify-between gap-2 border-t border-line bg-subtle px-4 py-1.5 md:hidden">
            <span className="text-[11px] font-medium text-ink-muted">Trạng thái:</span>
            <Combobox
              value={stateMode}
              onChange={setStateMode}
              ariaLabel="Chuyển trạng thái kiểm thử"
              compact
              options={STATE_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
              className="w-[150px]"
            />
          </div>
        </header>

        {/* Scrollable Workspace Content with smooth PageTransition */}
        <main className="overscroll-contain-y thin-scroll mx-auto w-full max-w-[1360px] flex-1 overflow-y-auto px-4 pb-6 pt-4 md:overflow-visible md:pb-8 lg:px-6 lg:pt-5">
          <PageTransition transitionKey={`${activeNav}-${stateMode}`}>
            {renderMainContent()}
          </PageTransition>
        </main>
      </div>

      {/* Mobile Safe-Area Bottom Navigation (non-overlapping flex sibling -> zero occlusion) */}
      <nav
        className="safe-bottom-compact grid shrink-0 grid-cols-4 border-t border-line bg-surface md:hidden"
        aria-label="Điều hướng di động"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 ${
                active ? 'text-accent' : 'text-ink-muted'
              }`}
            >
              <span className="relative inline-flex">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {item.id === 'tracking' && pendingExcCount > 0 && (
                  <span
                    className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-warn-dot ring-2 ring-surface"
                    aria-label={`${pendingExcCount} ngoại lệ`}
                  />
                )}
              </span>
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Right Slide-Over Inspector Drawer */}
      <EmployeeDrawer
        employee={selectedEmployee}
        allEmployees={employees}
        referenceMinutes={referenceMinutes}
        onClose={() => setSelectedEmployeeId(null)}
        onSelectEmployee={(id) => setSelectedEmployeeId(id)}
        onAdjustPunch={handleAdjustPunch}
        onApproveEmployee={(id) => {
          handleBulkApprove([id]);
          flashEmployeeRow(id);
        }}
        onExportEmployee={(emp) => exportCsv([emp.id])}
      />

      {/* Quick Command Palette */}
      <CommandPalette
        open={paletteOpen}
        employees={employees}
        onClose={() => setPaletteOpen(false)}
        onNavigate={(nav) => setActiveNav(nav)}
        onSelectEmployee={(id) => setSelectedEmployeeId(id)}
      />

      {/* Non-blocking Undo Toast Host */}
      <ToastHost
        toasts={toasts}
        onDismiss={dismissToast}
        offsetForDrawer={Boolean(selectedEmployee)}
      />
    </div>
  );
}
