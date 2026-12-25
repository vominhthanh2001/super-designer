import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarClock,
  ChevronRight,
  Fingerprint,
  GitFork,
  History,
  ScanFace,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  formatInitials,
  formatMinutes,
  METHOD_LABELS,
  STATUS_META,
  TIER_META,
  timeToMinutes,
} from '../data/fixtures';
import type { Employee } from '../types';
import { AttendanceTimeline } from './AttendanceTimeline';
import { StatusPill } from './StatusPill';
import {
  Button,
  CopyableValue,
  Input,
  OverlaySheet,
  PageTransition,
  SegmentedTabs,
  useRetainedValue,
  type ButtonActionState,
} from './ui';

type DrawerTab = 'attendance' | 'biometrics' | 'schedule' | 'hierarchy';

interface EmployeeDrawerProps {
  employee: Employee | null;
  allEmployees: Employee[];
  referenceMinutes: number;
  onClose: () => void;
  onSelectEmployee: (employeeId: string) => void;
  onAdjustPunch: (employeeId: string, checkIn: string, checkOut: string) => boolean;
  onApproveEmployee: (employeeId: string) => void;
  onExportEmployee: (employee: Employee) => void;
}

export const EmployeeDrawer: React.FC<EmployeeDrawerProps> = ({
  employee: incomingEmployee,
  allEmployees,
  referenceMinutes,
  onClose,
  onSelectEmployee,
  onAdjustPunch,
  onApproveEmployee,
  onExportEmployee,
}) => {
  const [tab, setTab] = useState<DrawerTab>('attendance');
  const [editingPunch, setEditingPunch] = useState(false);
  const [editIn, setEditIn] = useState('');
  const [editOut, setEditOut] = useState('');
  const [editError, setEditError] = useState('');
  const [exportState, setExportState] = useState<ButtonActionState>('idle');
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const employee = useRetainedValue(incomingEmployee);

  useEffect(() => {
    if (!incomingEmployee) return;
    setEditingPunch(false);
    setEditError('');
    setEditIn(incomingEmployee.checkIn ?? incomingEmployee.shiftStart);
    setEditOut(incomingEmployee.checkOut ?? incomingEmployee.shiftEnd);
  }, [incomingEmployee]);

  if (!employee) return null;

  // Build reporting chain upwards
  const chain: Employee[] = [];
  let cursor = employee.managerId
    ? allEmployees.find((e) => e.id === employee.managerId)
    : undefined;
  let guard = 0;
  while (cursor && guard < 8) {
    chain.unshift(cursor);
    cursor = cursor.managerId
      ? allEmployees.find((e) => e.id === cursor!.managerId)
      : undefined;
    guard += 1;
  }

  const directReports = allEmployees.filter((e) => e.managerId === employee.id);

  return (
    <OverlaySheet
      open={Boolean(incomingEmployee)}
      onClose={onClose}
      ariaLabel={`Hồ sơ nhân sự ${employee.fullName}`}
      variant="drawer"
      initialFocusRef={closeBtnRef}
    >
        {/* Mobile grabber */}
        <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-line-strong" />
        </div>

        {/* Header */}
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${employee.avatarTone}`}
              aria-hidden="true"
            >
              {formatInitials(employee.fullName)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold leading-[1.3] text-ink">
                  {employee.fullName}
                </h2>
                <StatusPill status={employee.status} compact />
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-1 font-mono text-xs text-ink-muted">
                <CopyableValue value={employee.id} label="mã NV" className="font-mono text-xs text-ink-muted" />
                <span>· {employee.tier} · {TIER_META[employee.tier].label}</span>
              </p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {employee.roleTitle} · {employee.department} · {employee.branch}
              </p>
            </div>
          </div>

          <Button
            ref={closeBtnRef}
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-ink-muted"
            aria-label="Đóng bảng chi tiết"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </header>

        {/* Segmented Tabs */}
        <div className="shrink-0 border-b border-line bg-subtle px-4 py-2">
          <SegmentedTabs
            value={tab}
            onChange={setTab}
            ariaLabel="Thông tin chi tiết nhân sự"
            scrollable
            options={[
              { id: 'attendance', label: 'Nhật ký công', icon: History },
              { id: 'biometrics', label: 'Sinh trắc', icon: ScanFace },
              { id: 'schedule', label: 'Ca & Phép', icon: CalendarClock },
              { id: 'hierarchy', label: 'Phân cấp', icon: GitFork },
            ]}
          />
        </div>

        {/* Scrollable Content with smooth tab transition */}
        <div className="overscroll-contain-y thin-scroll flex-1 overflow-y-auto px-5 py-4">
          <PageTransition transitionKey={`${employee.id}-${tab}`}>
          {tab === 'attendance' && (
            <div className="space-y-5">
              <div>
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                    Ca hôm nay · 25/12/2026
                  </h3>
                  <span className="font-mono text-xs text-ink tabular-nums">
                    {employee.shiftStart}–{employee.shiftEnd}
                  </span>
                </div>
                <div className="mt-3">
                  <AttendanceTimeline
                    employee={employee}
                    showAxis
                    heightClass="h-4"
                    referenceMinutes={referenceMinutes}
                  />
                </div>
                <dl className="mt-4 grid grid-cols-3 divide-x divide-line border-y border-line py-2.5 text-center tabular-nums">
                  <div>
                    <dt className="text-[11px] text-ink-muted">Giờ vào</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                      {employee.checkIn ?? '--:--'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-ink-muted">Giờ ra</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                      {employee.checkOut ?? '--:--'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-ink-muted">Tổng công</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                      {formatMinutes(employee.workedMinutes)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Inline manual adjustment form */}
              {editingPunch && (
                <div className="rounded-card border border-accent-line bg-accent-soft/45 p-3.5">
                  <p className="text-xs font-semibold text-ink">Điều chỉnh giờ chấm hôm nay</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-[11px] text-ink-secondary">Giờ vào</span>
                      <Input
                        type="time"
                        hasError={Boolean(editError)}
                        value={editIn}
                        onChange={(e) => {
                          setEditIn(e.target.value);
                          setEditError('');
                        }}
                        className="mt-1 w-full px-2.5 font-mono"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-ink-secondary">Giờ ra</span>
                      <Input
                        type="time"
                        hasError={Boolean(editError)}
                        value={editOut}
                        onChange={(e) => {
                          setEditOut(e.target.value);
                          setEditError('');
                        }}
                        className="mt-1 w-full px-2.5 font-mono"
                      />
                    </label>
                  </div>
                  {editError && (
                    <p className="mt-2 text-xs font-medium text-bad" role="alert">
                      {editError}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditError('');
                        setEditingPunch(false);
                      }}
                    >
                      Hủy
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        if (!editIn || !editOut) {
                          setEditError('Vui lòng nhập đầy đủ giờ vào và giờ ra.');
                          return;
                        }
                        if (timeToMinutes(editOut) <= timeToMinutes(editIn)) {
                          setEditError('Giờ ra phải lớn hơn giờ vào.');
                          return;
                        }
                        const saved = onAdjustPunch(employee.id, editIn, editOut);
                        if (saved) {
                          setEditError('');
                          setEditingPunch(false);
                        }
                      }}
                    >
                      Lưu giờ công
                    </Button>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                  Lịch sử 7 ngày gần nhất
                </h3>
                <div className="thin-scroll mt-2 overflow-x-auto rounded-card border border-line">
                  <table className="w-full border-collapse text-left text-[11.5px] tabular-nums sm:text-xs">
                    <thead className="border-b border-line bg-subtle text-[11px] font-semibold text-ink-secondary">
                      <tr>
                        <th className="whitespace-nowrap px-2.5 py-2 sm:px-3">Ngày</th>
                        <th className="whitespace-nowrap px-2 py-2 sm:px-3">Vào → Ra</th>
                        <th className="whitespace-nowrap px-2 py-2 text-right sm:px-3">Giờ</th>
                        <th className="whitespace-nowrap px-2.5 py-2 text-right sm:px-3">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {employee.history.map((h) => (
                        <tr key={h.date}>
                          <td className="whitespace-nowrap px-2.5 py-2 font-mono text-ink sm:px-3">
                            {h.date}
                            <span className="hidden text-ink-muted sm:inline"> ({h.dayLabel})</span>
                          </td>
                          <td className="whitespace-nowrap px-2 py-2 font-mono text-ink-secondary sm:px-3">
                            {h.checkIn ?? '--:--'}
                            <span className="mx-0.5 text-ink-muted sm:mx-1">→</span>
                            {h.checkOut ?? '--:--'}
                          </td>
                          <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-ink sm:px-3">
                            {formatMinutes(h.hoursWorked)}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2 text-right sm:px-3">
                            <span className={`font-medium ${STATUS_META[h.status].textClass}`}>
                              {STATUS_META[h.status].label}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'biometrics' && (
            <div className="space-y-4">
              <div className="divide-y divide-line border-y border-line">
                <div className="flex items-start justify-between gap-3 py-3.5">
                  <div className="flex items-start gap-2.5">
                    <ScanFace className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-ink">Mẫu khuôn mặt (Face ID)</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {employee.faceEnrolled
                          ? `Đăng ký ngày ${employee.faceTemplateDate} · Vector 512 chiều`
                          : 'Chưa thu thập mẫu khuôn mặt'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs font-medium ${
                      employee.faceEnrolled ? 'text-ok' : 'text-warn'
                    }`}
                  >
                    {employee.faceEnrolled ? 'Hoạt động' : 'Thiếu mẫu'}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 py-3.5">
                  <div className="flex items-start gap-2.5">
                    <Fingerprint className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-ink">Mẫu vân tay quang học</p>
                      <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
                        {employee.fingerprintsEnrolled}/3 ngón đã đăng ký
                        {employee.fingerprintQuality
                          ? ` · Chất lượng ${employee.fingerprintQuality.toFixed(1)}%`
                          : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-medium text-ink tabular-nums">
                    {employee.fingerprintsEnrolled}/3
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 py-3.5">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-ink">Lượt chấm gần nhất</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {employee.method
                          ? `${METHOD_LABELS[employee.method]} · ${employee.gate} · ${employee.branch}`
                          : 'Chưa có lượt chấm hôm nay'}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                    {employee.confidence !== null ? `${employee.confidence.toFixed(1)}%` : '—'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-1.5 rounded-input bg-subtle p-3 text-xs text-ink-secondary">
                <span className="font-semibold text-ink">Mã PIN dự phòng:</span>
                <CopyableValue value={employee.pinCode} label="mã PIN" className="font-mono text-ink tabular-nums" />
                <span>
                  · Ngưỡng khớp tối thiểu <span className="font-mono tabular-nums">80.0%</span>.
                </span>
              </div>
            </div>
          )}

          {tab === 'schedule' && (
            <div className="space-y-4">
              <dl className="divide-y divide-line border-y border-line text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-ink-muted">Ca phân công</dt>
                  <dd className="font-medium text-ink">{employee.shiftName}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-ink-muted">Khung giờ chuẩn</dt>
                  <dd className="font-mono font-medium text-ink tabular-nums">
                    {employee.shiftStart} – {employee.shiftEnd}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-ink-muted">Phép năm còn lại</dt>
                  <dd className="font-mono font-semibold text-ok tabular-nums">
                    {employee.leaveBalance} ngày
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-ink-muted">Đã sử dụng (2026)</dt>
                  <dd className="font-mono text-ink tabular-nums">{employee.leaveUsed} ngày</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-ink-muted">Liên hệ nội bộ</dt>
                  <dd className="flex flex-col items-end font-mono text-xs text-ink tabular-nums">
                    <CopyableValue value={employee.phone} label="SĐT" className="font-mono text-xs text-ink" />
                    <CopyableValue value={employee.email} label="email" className="font-mono text-xs text-ink-muted" />
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {tab === 'hierarchy' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                  Chuỗi báo cáo quản lý
                </h3>
                {chain.length === 0 ? (
                  <p className="mt-2 pl-3 text-xs text-ink-muted">Cấp cao nhất (không có quản lý trên).</p>
                ) : (
                  <div className="ml-1.5 mt-2 space-y-1.5 border-l border-line pl-3.5">
                    {chain.map((mgr, idx) => (
                      <button
                        key={mgr.id}
                        type="button"
                        onClick={() => onSelectEmployee(mgr.id)}
                        className="flex w-full items-center justify-between rounded-input border border-line bg-subtle px-3 py-2 text-left transition-colors duration-150 hover:bg-recessed"
                        style={{ marginLeft: `${Math.min(idx, 3) * 10}px`, width: `calc(100% - ${Math.min(idx, 3) * 10}px)` }}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">{mgr.fullName}</p>
                          <p className="truncate font-mono text-[11px] text-ink-muted">
                            {mgr.tier} · {mgr.roleTitle}
                          </p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                  Nhân sự báo cáo trực tiếp ({directReports.length})
                </h3>
                {directReports.length === 0 ? (
                  <p className="mt-2 pl-3 text-xs text-ink-muted">Không có cấp dưới trực tiếp.</p>
                ) : (
                  <div className="ml-1.5 mt-2 divide-y divide-line rounded-card border border-line pl-1">
                    {directReports.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onSelectEmployee(sub.id)}
                        className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors duration-150 hover:bg-subtle"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-ink">{sub.fullName}</p>
                          <p className="truncate font-mono text-[11px] text-ink-muted">
                            {sub.tier} · {sub.id}
                          </p>
                        </div>
                        <StatusPill status={sub.status} compact />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                  Quyền hạn hệ thống
                </h3>
                <ul className="ml-1.5 mt-2 space-y-1.5 border-l border-line pl-3.5 text-xs text-ink-secondary">
                  {employee.permissions.map((p) => (
                    <li key={p} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          </PageTransition>
        </div>

        {/* Pinned safe-area footer */}
        <footer className="safe-bottom flex shrink-0 flex-wrap items-center gap-2 border-t border-line bg-surface px-5 pt-3">
          <Button variant="primary" size="md" className="flex-1 text-xs" onClick={() => onApproveEmployee(employee.id)}>
            Duyệt công
          </Button>
          <Button
            variant="secondary"
            size="md"
            className="flex-1 text-xs"
            onClick={() => {
              setTab('attendance');
              setEditingPunch(true);
            }}
          >
            Điều chỉnh giờ
          </Button>
          <Button
            variant="secondary"
            size="md"
            actionState={exportState}
            className="text-xs text-ink-secondary"
            onClick={() => {
              setExportState('loading');
              onExportEmployee(employee);
              window.setTimeout(() => {
                setExportState('success');
                window.setTimeout(() => setExportState('idle'), 1200);
              }, 200);
            }}
          >
            Xuất CSV
          </Button>
        </footer>
    </OverlaySheet>
  );
};
