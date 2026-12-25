import React from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'muted' | 'error';

interface StatusBadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Theme-harmonized domain availability tag for Experience/brand mode.
 * Avoids off-theme corporate green/yellow/red traffic-light badges; reserves 'error' strictly for real errors.
 * Generous vertical padding (py-1) + leading-[1.45] preserves tall Vietnamese diacritics.
 */
const TONE_CLASSES: Record<BadgeTone, { wrap: string; dot: string }> = {
  neutral: {
    wrap: 'bg-band/75 text-ink-secondary border-line-strong/80',
    dot: 'bg-ink-secondary',
  },
  accent: {
    wrap: 'bg-kiln-soft text-kiln border-kiln/25',
    dot: 'bg-kiln',
  },
  muted: {
    wrap: 'bg-canvas text-ink-muted border-line',
    dot: 'border border-ink-muted bg-transparent',
  },
  error: {
    wrap: 'bg-bad-bg text-bad border-bad/25',
    dot: 'bg-bad',
  },
};

export function StatusBadge({ tone = 'neutral', dot = true, children, className = '' }: StatusBadgeProps) {
  const styles = TONE_CLASSES[tone];
  return (
    <span
      data-badge=""
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.45] whitespace-nowrap ${styles.wrap} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${styles.dot}`} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
