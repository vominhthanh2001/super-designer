import React from 'react';
import { Clock3 } from 'lucide-react';
import { PatientRecord, TriageStatus } from '../../types/clinical';

interface TelemetryStripProps {
  patients: PatientRecord[];
  activeStatusFilter: 'all' | TriageStatus;
  onQuickFilter: (status: 'all' | TriageStatus) => void;
}

export const TelemetryStrip: React.FC<TelemetryStripProps> = ({
  patients,
  activeStatusFilter,
  onQuickFilter,
}) => {
  const waitingCount = patients.filter(
    (p) => p.status === 'waiting' || p.status === 'in_exam' || p.status === 'critical'
  ).length;
  const criticalCount = patients.filter((p) => p.status === 'critical').length;
  const pendingLabCount = patients.reduce(
    (acc, p) =>
      acc +
      p.labOrders.filter((l) => l.status === 'pending_review' || l.status === 'critical_flag')
        .length,
    0
  );
  const avgWait =
    patients.length === 0
      ? 0
      : Math.round(patients.reduce((acc, p) => acc + p.waitMinutes, 0) / patients.length);

  const metrics: {
    id: string;
    label: string;
    value: string;
    filterTarget: 'all' | TriageStatus;
    toneClass: string;
  }[] = [
    {
      id: 'waiting',
      label: 'Đang chờ khám',
      value: `${waitingCount}`,
      filterTarget: 'waiting',
      toneClass: 'text-ink-primary',
    },
    {
      id: 'critical',
      label: 'Ưu tiên cấp cứu',
      value: `${criticalCount}`,
      filterTarget: 'critical',
      toneClass: criticalCount > 0 ? 'text-status-badInk' : 'text-ink-primary',
    },
    {
      id: 'pending-lab',
      label: 'Chờ duyệt xét nghiệm',
      value: `${pendingLabCount}`,
      filterTarget: 'waiting_lab',
      toneClass: pendingLabCount > 0 ? 'text-status-warnInk' : 'text-ink-primary',
    },
    {
      id: 'avg-wait',
      label: 'Thời gian chờ TB',
      value: `${avgWait} phút`,
      filterTarget: 'all',
      toneClass: 'text-clinical-ink',
    },
  ];

  return (
    <section
      aria-label="Chỉ số điều phối trực tiếp"
      className="rounded-[10px] border border-line bg-surface"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between lg:min-h-[64px]">
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line flex-1">
          {metrics.map((metric) => {
            const selected =
              metric.filterTarget !== 'all' && activeStatusFilter === metric.filterTarget;
            return (
              <button
                key={metric.id}
                type="button"
                onClick={() =>
                  onQuickFilter(selected ? 'all' : metric.filterTarget)
                }
                className={`flex min-h-[60px] flex-col justify-center px-3.5 sm:px-4 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-clinical/35 ${
                  selected ? 'bg-clinical-soft/70' : 'hover:bg-subtle'
                }`}
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-ink-muted leading-[1.4]">
                  {metric.label}
                </span>
                <span
                  className={`mt-0.5 tabular-mono text-[19px] font-semibold leading-[1.3] ${metric.toneClass}`}
                >
                  {metric.value}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-2.5 border-t lg:border-t-0 lg:border-l border-line px-4 py-2.5 text-xs text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-clinical" aria-hidden="true" />
            <span className="font-medium text-ink-primary">Ca sáng</span>
          </span>
          <span className="inline-flex items-center gap-1 tabular-mono text-ink-muted">
            <Clock3 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            07:30–12:00
          </span>
        </div>
      </div>
    </section>
  );
};
