import React, { useEffect, useMemo } from 'react';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Fingerprint,
  ScanFace,
} from 'lucide-react';
import { METHOD_LABELS, STATUS_META } from '../data/fixtures';
import type {
  AttendanceStatus,
  DeviceLog,
  Employee,
  ExceptionItem,
} from '../types';
import { AttendanceTimeline } from './AttendanceTimeline';
import { ExceptionQueue } from './ExceptionQueue';
import { OdometerNumber, RevealRegion } from './ui';

export type QuickFilter = 'all' | AttendanceStatus;

interface TrackingViewProps {
  employees: Employee[];
  exceptions: ExceptionItem[];
  deviceLogs: DeviceLog[];
  quickFilter: QuickFilter;
  onQuickFilterChange: (filter: QuickFilter) => void;
  onApproveException: (id: string) => void;
  onRejectException: (id: string) => void;
  onInspectEmployee: (employeeId: string) => void;
  onOpenEmployees: () => void;
  highlightedId: string | null;
  referenceMinutes: number;
  latestLogId?: string | null;
  onConsumeLatestLog?: () => void;
}

export const TrackingView: React.FC<TrackingViewProps> = ({
  employees,
  exceptions,
  deviceLogs,
  quickFilter,
  onQuickFilterChange,
  onApproveException,
  onRejectException,
  onInspectEmployee,
  onOpenEmployees,
  highlightedId,
  referenceMinutes,
  latestLogId = null,
  onConsumeLatestLog,
}) => {
  useEffect(() => {
    if (!latestLogId || !onConsumeLatestLog) return;
    if (!deviceLogs.some((l) => l.id === latestLogId)) return;
    const t = window.setTimeout(onConsumeLatestLog, 650);
    return () => window.clearTimeout(t);
  }, [latestLogId, deviceLogs, onConsumeLatestLog]);
  const counts = useMemo(() => {
    const c = {
      all: employees.length,
      on_time: 0,
      late: 0,
      overtime: 0,
      absent: 0,
      leave: 0,
      missing_out: 0,
    };
    employees.forEach((e) => {
      c[e.status] += 1;
    });
    return c;
  }, [employees]);

  // Dynamic department coverage horizontal bars (zero fake chart curves)
  const deptBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { dept: string; total: number; present: number; late: number; absent: number; leave: number }
    >();
    employees.forEach((e) => {
      const cur = map.get(e.department) ?? {
        dept: e.department,
        total: 0,
        present: 0,
        late: 0,
        absent: 0,
        leave: 0,
      };
      cur.total += 1;
      if (e.status === 'on_time' || e.status === 'overtime') cur.present += 1;
      else if (e.status === 'late') cur.late += 1;
      else if (e.status === 'leave') cur.leave += 1;
      else cur.absent += 1;
      map.set(e.department, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [employees]);

  const timelineEmployees = useMemo(() => {
    const list =
      quickFilter === 'all'
        ? employees
        : employees.filter((e) =>
            quickFilter === 'absent'
              ? e.status === 'absent' || e.status === 'missing_out'
              : e.status === quickFilter
          );
    return list.slice(0, 10);
  }, [employees, quickFilter]);

  const summaryItems: {
    id: QuickFilter;
    label: string;
    value: number;
    dot?: string;
  }[] = [
    { id: 'all', label: 'Tổng quân số', value: counts.all },
    { id: 'on_time', label: 'Đúng giờ', value: counts.on_time, dot: 'bg-ok-dot' },
    { id: 'late', label: 'Đi muộn', value: counts.late, dot: 'bg-warn-dot' },
    { id: 'overtime', label: 'Tăng ca', value: counts.overtime, dot: 'bg-accent' },
    {
      id: 'absent',
      label: 'Chưa chấm / Quên ra',
      value: counts.absent + counts.missing_out,
      dot: 'bg-bad-dot',
    },
    { id: 'leave', label: 'Nghỉ phép', value: counts.leave, dot: 'bg-leave-dot' },
  ];

  return (
    <div className="space-y-4">
      {/* Compact Inline Summary Strip (<= 72px desktop, hairline-divided, clickable filter) */}
      <RevealRegion direction="from-top">
      <section
        aria-label="Tóm tắt chấm công hôm nay"
        className="overflow-x-auto rounded-card border border-line bg-surface thin-scroll"
      >
        <div className="flex min-w-max divide-x divide-line sm:grid sm:min-w-0 sm:grid-cols-3 lg:grid-cols-6">
          {summaryItems.map((item) => {
            const active = quickFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onQuickFilterChange(item.id)}
                className={`flex min-h-[64px] min-w-[132px] flex-col justify-center px-4 py-2.5 text-left transition-colors duration-150 sm:min-w-0 ${
                  active ? 'bg-accent-soft' : 'bg-surface hover:bg-subtle'
                }`}
                aria-pressed={active}
              >
                <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-secondary">
                  {item.dot && (
                    <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} aria-hidden="true" />
                  )}
                  <span className="truncate">{item.label}</span>
                </span>
                <span
                  className={`mt-1 font-mono text-xl font-semibold leading-none tabular-nums ${
                    active ? 'text-accent' : 'text-ink'
                  }`}
                >
                  <OdometerNumber value={item.value} />
                </span>
              </button>
            );
          })}
        </div>
      </section>
      </RevealRegion>

      {/* Work-queue-first Exception Queue */}
      <RevealRegion direction="fade" delayMs={30}>
      <ExceptionQueue
        exceptions={exceptions}
        onApprove={onApproveException}
        onReject={onRejectException}
        onInspectEmployee={onInspectEmployee}
      />
      </RevealRegion>

      {/* Master-Detail Split Grid: 8/4 */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Shift Timeline 06:00-22:00 + Dept Coverage */}
        <RevealRegion direction="from-left" delayMs={50} className="space-y-4 xl:col-span-8">
          <section className="overflow-hidden rounded-card border border-line bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Timeline ca làm việc · 06:00–22:00
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-3 rounded-[2px] bg-[#2C4F4A]" aria-hidden="true" />
                  Thực tế
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-3 rounded-[2px] bg-warn-dot/80" aria-hidden="true" />
                  Trễ ca
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="ot-hatch h-2.5 w-3 rounded-[2px]" aria-hidden="true" />
                  OT
                </span>
                <button
                  type="button"
                  onClick={onOpenEmployees}
                  className="inline-flex min-h-[44px] items-center gap-1 py-1 font-medium leading-[1.45] text-accent hover:underline sm:min-h-[26px]"
                >
                  Xem tất cả ({employees.length})
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Header axis */}
            <div className="hidden grid-cols-[minmax(190px,240px)_1fr_84px] items-center gap-4 border-b border-line bg-subtle px-4 py-2 font-mono text-[11px] text-ink-muted tabular-nums sm:grid">
              <span>Nhân sự</span>
              <div className="flex justify-between">
                <span>06:00</span>
                <span>10:00</span>
                <span>14:00</span>
                <span>18:00</span>
                <span>22:00</span>
              </div>
              <span className="text-right">Trạng thái</span>
            </div>

            <div className="divide-y divide-line">
              {timelineEmployees.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-ink-muted">
                  Không có nhân sự ở bộ lọc này.
                </div>
              ) : (
                timelineEmployees.map((emp) => {
                  const isHighlighted = highlightedId === emp.id;
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => onInspectEmployee(emp.id)}
                      className="relative grid w-full grid-cols-1 gap-2 px-4 py-3 text-left transition-colors duration-150 hover:bg-subtle sm:grid-cols-[minmax(190px,240px)_1fr_84px] sm:items-center sm:gap-4"
                    >
                      {isHighlighted && (
                        <span
                          className="row-flash-overlay absolute inset-0 bg-accent-soft/85"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative min-w-0">
                        <p className="truncate text-[13px] font-medium text-ink">
                          {emp.fullName}
                        </p>
                        <p className="truncate font-mono text-[11px] text-ink-muted tabular-nums">
                          {emp.tier} · {emp.checkIn ?? '--:--'}→{emp.checkOut ?? '--:--'}
                        </p>
                      </div>

                      <div className="relative">
                        <AttendanceTimeline
                          employee={emp}
                          heightClass="h-3"
                          referenceMinutes={referenceMinutes}
                        />
                      </div>

                      <div className="relative flex items-center justify-between sm:justify-end">
                        <span className="font-mono text-[11px] text-ink-muted sm:hidden tabular-nums">
                          Ca {emp.shiftStart}–{emp.shiftEnd}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${STATUS_META[emp.status].textClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${STATUS_META[emp.status].dotClass}`}
                            aria-hidden="true"
                          />
                          {STATUS_META[emp.status].label}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Horizontal Segmented Coverage Bar by Department (No fake pie charts) */}
          <section className="rounded-card border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">Tỷ lệ hiện diện theo phòng ban</h2>
            <div className="mt-3.5 space-y-3">
              {deptBreakdown.map((d) => {
                const pPct = (d.present / d.total) * 100;
                const lPct = (d.late / d.total) * 100;
                const lvPct = (d.leave / d.total) * 100;
                const aPct = (d.absent / d.total) * 100;
                return (
                  <div key={d.dept} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{d.dept}</span>
                      <span className="font-mono text-ink-muted tabular-nums">
                        {d.present + d.late}/{d.total} có mặt
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-[3px] bg-recessed">
                      {pPct > 0 && (
                        <div className="h-full bg-ok-dot" style={{ width: `${pPct}%` }} title={`Đúng giờ/OT: ${d.present}`} />
                      )}
                      {lPct > 0 && (
                        <div className="h-full bg-warn-dot" style={{ width: `${lPct}%` }} title={`Đi muộn: ${d.late}`} />
                      )}
                      {lvPct > 0 && (
                        <div className="h-full bg-leave-dot/60" style={{ width: `${lvPct}%` }} title={`Nghỉ phép: ${d.leave}`} />
                      )}
                      {aPct > 0 && (
                        <div className="h-full bg-bad-dot/75" style={{ width: `${aPct}%` }} title={`Vắng/Quên ra: ${d.absent}`} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </RevealRegion>

        {/* Right: Real-time Device / Gate Log Stream */}
        <RevealRegion direction="from-right" delayMs={70} className="xl:col-span-4">
        <aside className="overflow-hidden rounded-card border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-ink">Nhật ký cổng trực tiếp</h2>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-ok tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-ok-dot" aria-hidden="true" />
              LIVE
            </span>
          </div>

          <div
            data-lenis-prevent=""
            className="thin-scroll max-h-[580px] divide-y divide-line overflow-y-auto"
          >
            {deviceLogs.map((log, idx) => {
              const Icon =
                log.method === 'face'
                  ? ScanFace
                  : log.method === 'fingerprint'
                  ? Fingerprint
                  : CheckCircle2;
              const isFreshInsert = latestLogId !== null && log.id === latestLogId;
              return (
                <button
                  key={log.id}
                  type="button"
                  onClick={() => onInspectEmployee(log.employeeId)}
                  className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors duration-150 hover:bg-subtle ${
                    idx === 0 ? 'bg-accent-soft/35' : ''
                  } ${isFreshInsert ? 'animate-feed-insert' : ''}`}
                >
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      log.confidence !== null && log.confidence < 80
                        ? 'text-warn-dot'
                        : 'text-ink-secondary'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13px] font-medium text-ink">
                        {log.employeeName}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-ink-muted tabular-nums">
                        {log.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {log.action === 'check_in' ? 'Vào ca' : log.action === 'check_out' ? 'Tan ca' : 'Từ chối'} ·{' '}
                      {METHOD_LABELS[log.method]}
                      {log.confidence !== null && (
                        <span
                          className={`ml-1 font-mono tabular-nums ${
                            log.confidence < 80 ? 'font-semibold text-bad' : 'text-ink-muted'
                          }`}
                        >
                          ({log.confidence.toFixed(1)}%)
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                      {log.gate} · {log.branch} · {log.note}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
        </RevealRegion>
      </div>
    </div>
  );
};
