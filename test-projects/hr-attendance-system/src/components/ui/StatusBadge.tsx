import React from 'react';

export type BadgeTone = 'ok' | 'warn' | 'bad' | 'accent' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, { bg: string; text: string; dot: string }> = {
  ok: { bg: 'bg-ok-bg', text: 'text-ok', dot: 'bg-ok-dot' },
  warn: { bg: 'bg-warn-bg', text: 'text-warn', dot: 'bg-warn-dot' },
  bad: { bg: 'bg-bad-bg', text: 'text-bad', dot: 'bg-bad-dot' },
  accent: { bg: 'bg-accent-soft', text: 'text-accent', dot: 'bg-accent' },
  neutral: { bg: 'bg-leave-bg', text: 'text-leave', dot: 'bg-leave-dot' },
};

interface StatusBadgeProps {
  tone: BadgeTone;
  label: string;
  compact?: boolean;
  mono?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  tone,
  label,
  compact = false,
  mono = false,
  className = '',
}) => {
  const styles = TONE_CLASSES[tone];
  return (
    <span
      data-badge=""
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full py-1 font-medium leading-[1.45] ${styles.bg} ${styles.text} ${
        compact ? 'px-2.5 text-[11px]' : 'px-2.5 text-xs'
      } ${mono ? 'font-mono tabular-nums' : ''} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`} aria-hidden="true" />
      {label}
    </span>
  );
};
