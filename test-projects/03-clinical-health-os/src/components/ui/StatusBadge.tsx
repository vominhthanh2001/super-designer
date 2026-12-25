import React from 'react';

export type StatusTone = 'critical' | 'warn' | 'ok' | 'neutral';

interface StatusBadgeProps {
  tone: StatusTone;
  label: string;
  className?: string;
}

const TONE_MAP: Record<StatusTone, { wrap: string; dot: string }> = {
  critical: {
    wrap: 'bg-status-badBg text-status-badInk border-status-badBorder',
    dot: 'bg-status-badDot',
  },
  warn: {
    wrap: 'bg-status-warnBg text-status-warnInk border-status-warnBorder',
    dot: 'bg-status-warnDot',
  },
  ok: {
    wrap: 'bg-status-okBg text-status-okInk border-status-okBorder',
    dot: 'bg-status-okDot',
  },
  neutral: {
    wrap: 'bg-status-neutralBg text-status-neutralInk border-status-neutralBorder',
    dot: 'bg-status-neutralDot',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, label, className = '' }) => {
  const styles = TONE_MAP[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.45] whitespace-nowrap ${styles.wrap} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
