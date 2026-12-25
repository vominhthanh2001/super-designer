import React from 'react';

export type StatusTone = 'ok' | 'warn' | 'bad' | 'neutral';

export interface StatusBadgeProps {
  tone: StatusTone;
  label: string;
  className?: string;
}

const TONE_MAP: Record<StatusTone, { box: string; dot: string }> = {
  ok: {
    box: 'bg-status-ok-bg text-status-ok border-status-ok-border',
    dot: 'bg-status-ok',
  },
  warn: {
    box: 'bg-status-warn-bg text-status-warn border-status-warn-border',
    dot: 'bg-status-warn',
  },
  bad: {
    box: 'bg-status-bad-bg text-status-bad border-status-bad-border',
    dot: 'bg-status-bad',
  },
  neutral: {
    box: 'bg-status-neutral-bg text-status-neutral border-status-neutral-border',
    dot: 'bg-status-neutral',
  },
};

/**
 * Operate-mode semantic status indicator.
 * Enforces py-1 + leading-[1.45] for crisp vertical balance and zero clipping.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, label, className = '' }) => {
  const styles = TONE_MAP[tone];
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-1 text-xs font-medium leading-[1.45] whitespace-nowrap',
        styles.box,
        className,
      ].join(' ')}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${styles.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
