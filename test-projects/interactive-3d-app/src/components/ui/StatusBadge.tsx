import React from 'react';

export type StatusTone = 'ok' | 'warn' | 'bad' | 'neutral';

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
  label: string;
}

const TONE_MAP: Record<StatusTone, { dot: string; text: string; wrap: string }> = {
  ok: {
    dot: 'bg-accent',
    text: 'text-ink-primary',
    wrap: 'border-studio-border-strong bg-studio-elevated',
  },
  warn: {
    dot: 'bg-[#F59E0B]',
    text: 'text-[#FCD34D]',
    wrap: 'border-[#F59E0B]/35 bg-[#F59E0B]/10',
  },
  bad: {
    dot: 'bg-[#EF4444]',
    text: 'text-[#FCA5A5]',
    wrap: 'border-[#EF4444]/35 bg-[#EF4444]/10',
  },
  neutral: {
    dot: 'bg-ink-muted',
    text: 'text-ink-secondary',
    wrap: 'border-studio-border bg-studio-elevated',
  },
};

export function StatusBadge({ tone = 'neutral', label, className = '', ...rest }: StatusBadgeProps) {
  const styles = TONE_MAP[tone];
  return (
    <span
      data-badge=""
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.45] whitespace-nowrap ${styles.wrap} ${styles.text} ${className}`}
      {...rest}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
