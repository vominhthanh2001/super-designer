import React from 'react';
import { WAIT_SLA_MINUTES } from '../../data/patients';
import { ActiveView, PatientRecord, TriageStatus } from '../../types/clinical';

interface TelemetryStripProps {
  patients: PatientRecord[];
  activeView: ActiveView;
  activeStatusFilter: 'all' | TriageStatus;
  onQuickFilter: (status: 'all' | TriageStatus) => void;
  onJumpToLabs: () => void;
}

export const TelemetryStrip: React.FC<TelemetryStripProps> = ({
  patients,
  activeView,
  activeStatusFilter,
  onQuickFilter,
  onJumpToLabs,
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

  const metrics: {
    id: string;
    label: string;
    value: string;
    cue: string;
    dotClass: string;
    selected: boolean;
    toneClass: string;
    cueClass: string;
    onClick: () => void;
  }[] = [
    {
      id: 'critical',
      label: 'Immediate Triage',
      value: `${criticalCount} ${criticalCount === 1 ? 'case' : 'cases'}`,
      cue: criticalCount > 0 ? 'Critical vitals' : 'No urgent alerts',
      dotClass: criticalCount > 0 ? 'bg-status-badDot' : 'bg-status-okDot',
      selected: activeView === 'queue' && activeStatusFilter === 'critical',
      toneClass: criticalCount > 0 ? 'text-status-badInk' : 'text-ink-primary',
      cueClass: criticalCount > 0 ? 'text-status-badInk' : 'text-ink-muted',
      onClick: () => onQuickFilter(activeStatusFilter === 'critical' ? 'all' : 'critical'),
    },
    {
      id: 'pending-lab',
      label: 'Labs to Sign Off',
      value: `${pendingLabCount} ${pendingLabCount === 1 ? 'panel' : 'panels'}`,
      cue:
        criticalLabCount > 0
          ? `${criticalLabCount} critical ${criticalLabCount === 1 ? 'flag' : 'flags'}`
          : 'Within range',
      dotClass:
        criticalLabCount > 0
          ? 'bg-status-badDot'
          : pendingLabCount > 0
            ? 'bg-status-warnDot'
            : 'bg-status-okDot',
      selected: activeView === 'labs',
      toneClass: pendingLabCount > 0 ? 'text-status-warnInk' : 'text-ink-primary',
      cueClass: criticalLabCount > 0 ? 'text-status-badInk' : 'text-ink-muted',
      onClick: onJumpToLabs,
    },
    {
      id: 'waiting',
      label: 'Waiting for Exam',
      value: `${waitingQueueCount} ${waitingQueueCount === 1 ? 'case' : 'cases'}`,
      cue: waitingQueueCount > 0 ? 'Ready to room' : 'Queue clear',
      dotClass: 'bg-status-neutralDot',
      selected: activeView === 'queue' && activeStatusFilter === 'waiting',
      toneClass: 'text-ink-primary',
      cueClass: 'text-ink-muted',
      onClick: () => onQuickFilter(activeStatusFilter === 'waiting' ? 'all' : 'waiting'),
    },
    {
      id: 'avg-wait',
      label: `Avg Wait · ${WAIT_SLA_MINUTES}m SLA`,
      value: `${avgWait} min`,
      cue: waitDelta > 0 ? `+${waitDelta}m over SLA` : 'Within target',
      dotClass: waitDelta > 0 ? 'bg-status-warnDot' : 'bg-status-okDot',
      selected: false,
      toneClass: waitDelta > 0 ? 'text-status-warnInk' : 'text-clinical-ink',
      cueClass: waitDelta > 0 ? 'text-status-warnInk' : 'text-clinical-ink',
      onClick: () => onQuickFilter('all'),
    },
  ];

  return (
    <section
      aria-label="Clinical priority KPIs"
      className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3"
    >
      {metrics.map((metric) => (
        <button
          key={metric.id}
          type="button"
          onClick={metric.onClick}
          className={`flex min-h-[82px] flex-col justify-between rounded-[10px] border bg-surface px-3.5 sm:px-4 py-3 text-left shadow-card transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35 ${
            metric.selected
              ? 'border-clinical bg-clinical-soft/55 ring-1 ring-clinical/20'
              : 'border-line-card hover:border-line-strong hover:bg-[#FFFFFF]'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted leading-[1.35]">
              {metric.label}
            </span>
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${metric.dotClass}`}
              aria-hidden="true"
            />
          </div>

          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <span
              className={`tabular-mono text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] leading-[1.2] ${metric.toneClass}`}
            >
              {metric.value}
            </span>
            <span className={`text-xs font-medium leading-[1.35] ${metric.cueClass}`}>
              {metric.cue}
            </span>
          </div>
        </button>
      ))}
    </section>
  );
};
