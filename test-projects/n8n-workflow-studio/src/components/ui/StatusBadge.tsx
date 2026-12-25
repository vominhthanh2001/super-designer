import { ExecutionStatus } from '../../types/workflow';

export interface StatusBadgeProps {
  status: ExecutionStatus | 'neutral';
  label: string;
  className?: string;
}

const STYLES: Record<ExecutionStatus | 'neutral', { wrap: string; dot: string }> = {
  ok: {
    wrap: 'bg-ok/10 text-ok border-ok/30',
    dot: 'bg-ok',
  },
  warn: {
    wrap: 'bg-warn/10 text-warn border-warn/30',
    dot: 'bg-warn',
  },
  running: {
    wrap: 'bg-warn/15 text-warn border-warn/40',
    dot: 'bg-warn',
  },
  bad: {
    wrap: 'bg-bad/10 text-bad border-bad/30',
    dot: 'bg-bad',
  },
  skipped: {
    wrap: 'bg-elevated text-ink-subtle border-line',
    dot: 'bg-ink-subtle',
  },
  idle: {
    wrap: 'bg-elevated text-ink-muted border-line',
    dot: 'bg-ink-subtle',
  },
  neutral: {
    wrap: 'bg-elevated text-ink-muted border-line',
    dot: 'bg-ink-subtle',
  },
};

/** Diacritic-safe badge: py-1 + leading-[1.45] guarantees tall Vietnamese marks (Ổn định, Đang chạy) never clip. */
export function StatusBadge({ status, label, className = '' }: StatusBadgeProps) {
  const s = STYLES[status];
  return (
    <span
      data-badge=""
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1',
        'text-xs font-medium leading-[1.45] whitespace-nowrap select-none',
        s.wrap,
        className,
      ].join(' ')}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
