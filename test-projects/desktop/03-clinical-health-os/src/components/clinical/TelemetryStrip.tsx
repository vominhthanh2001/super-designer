import React from 'react';
import { RefreshCw } from 'lucide-react';
import { SHIFT_CONFIG, WAIT_SLA_MINUTES } from '../../data/patients';
import { ActiveView, ClinicShift, PatientRecord, TriageStatus } from '../../types/clinical';
import { Button } from '../ui/Button';

interface TelemetryStripProps {
  patients: PatientRecord[];
  shift: ClinicShift;
  activeView: ActiveView;
  activeStatusFilter: 'all' | TriageStatus;
  lastSyncedAt: string;
  isRefreshing: boolean;
  onQuickFilter: (status: 'all' | TriageStatus) => void;
  onJumpToLabs: () => void;
  onRefresh: () => void;
}

export const TelemetryStrip: React.FC<TelemetryStripProps> = ({
  patients,
  shift,
  activeView,
  activeStatusFilter,
  lastSyncedAt,
  isRefreshing,
  onQuickFilter,
  onJumpToLabs,
  onRefresh,
}) => {
  const criticalCount = patients.filter((p) => p.status === 'critical').length;
  const waitingQueueCount = patients.filter((p) => p.status === 'waiting').length;

  const pendingLabCount = patients.reduce(
    (acc, p) =>
      acc +
      p.labOrders.filter((l) => l.status === 'pending_review' || l.status === 'critical_flag')
        .length,
    0
  );
  const criticalLabCount = patients.reduce(
    (acc, p) => acc + p.labOrders.filter((l) => l.status === 'critical_flag').length,
    0
  );

  const activeWaiting = patients.filter((p) => p.status !== 'stable');
  const avgWait =
    activeWaiting.length === 0
      ? 0
      : Math.round(activeWaiting.reduce((acc, p) => acc + p.waitMinutes, 0) / activeWaiting.length);
  const waitDelta = avgWait - WAIT_SLA_MINUTES;

  const shiftInfo = SHIFT_CONFIG[shift];

  const metrics: {
    id: string;
    label: string;
    value: string;
    cue: string;
    selected: boolean;
    toneClass: string;
    cueClass: string;
    onClick: () => void;
  }[] = [
    {
      id: 'critical',
      label: 'Cần xử trí ngay',
      value: `${criticalCount} ca`,
      cue: criticalCount > 0 ? 'Sinh hiệu báo động' : 'Không có ca khẩn',
      selected: activeView === 'queue' && activeStatusFilter === 'critical',
      toneClass: criticalCount > 0 ? 'text-status-badInk' : 'text-ink-primary',
      cueClass: criticalCount > 0 ? 'text-status-badInk' : 'text-ink-muted',
      onClick: () => onQuickFilter(activeStatusFilter === 'critical' ? 'all' : 'critical'),
    },
    {
      id: 'pending-lab',
      label: 'XN chờ ký duyệt',
      value: `${pendingLabCount} mẫu`,
      cue: criticalLabCount > 0 ? `${criticalLabCount} vượt ngưỡng` : 'Đang trong ngưỡng',
      selected: activeView === 'labs',
      toneClass: pendingLabCount > 0 ? 'text-status-warnInk' : 'text-ink-primary',
      cueClass: criticalLabCount > 0 ? 'text-status-badInk' : 'text-ink-muted',
      onClick: onJumpToLabs,
    },
    {
      id: 'waiting',
      label: 'Chờ gọi vào phòng',
      value: `${waitingQueueCount} ca`,
      cue: waitingQueueCount > 0 ? 'Sẵn sàng gọi số' : 'Hàng đợi trống',
      selected: activeView === 'queue' && activeStatusFilter === 'waiting',
      toneClass: 'text-ink-primary',
      cueClass: 'text-ink-muted',
      onClick: () => onQuickFilter(activeStatusFilter === 'waiting' ? 'all' : 'waiting'),
    },
    {
      id: 'avg-wait',
      label: `Chờ TB · Mốc ${WAIT_SLA_MINUTES}p`,
      value: `${avgWait} phút`,
      cue: waitDelta > 0 ? `+${waitDelta}p vượt mốc` : 'Đạt chuẩn tiếp đón',
      selected: activeView === 'queue' && activeStatusFilter === 'all' && false,
      toneClass: waitDelta > 0 ? 'text-status-warnInk' : 'text-clinical-ink',
      cueClass: waitDelta > 0 ? 'text-status-warnInk' : 'text-clinical-ink',
      onClick: () => onQuickFilter('all'),
    },
  ];

  return (
    <section
      aria-label="Chỉ số ưu tiên điều phối"
      className="rounded-[10px] border border-line bg-surface"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between lg:min-h-[68px]">
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line flex-1">
          {metrics.map((metric) => (
            <button
              key={metric.id}
              type="button"
              onClick={metric.onClick}
              className={`flex min-h-[64px] flex-col justify-center px-3.5 sm:px-4 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-clinical/35 ${
                metric.selected ? 'bg-clinical-soft/70' : 'hover:bg-subtle'
              }`}
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-ink-muted leading-[1.4]">
                {metric.label}
              </span>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span
                  className={`tabular-mono text-[18px] font-semibold leading-[1.3] ${metric.toneClass}`}
                >
                  {metric.value}
                </span>
                <span className={`text-[11px] font-medium leading-[1.4] ${metric.cueClass}`}>
                  {metric.cue}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3 border-t lg:border-t-0 lg:border-l border-line px-4 py-2.5 text-xs text-ink-secondary">
          <div className="text-left lg:text-right leading-[1.4]">
            <div className="font-medium text-ink-primary">{shiftInfo.shortLabel}</div>
            <div className="tabular-mono text-[11px] text-ink-muted">
              Cập nhật {lastSyncedAt}
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            actionState={isRefreshing ? 'loading' : 'idle'}
            onClick={onRefresh}
            icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />}
          >
            Làm mới
          </Button>
        </div>
      </div>
    </section>
  );
};
