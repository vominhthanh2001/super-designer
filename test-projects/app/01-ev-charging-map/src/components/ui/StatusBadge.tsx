export type StatusTone = 'ok' | 'warn' | 'bad' | 'neutral';

interface StatusBadgeProps {
  tone: StatusTone;
  label: string;
  withDot?: boolean;
  livePulse?: boolean;
}

const TONE_STYLES: Record<StatusTone, { pill: string; dot: string }> = {
  ok: {
    pill: 'bg-status-ok-bg text-status-ok border-accent-line',
    dot: 'bg-status-ok',
  },
  warn: {
    pill: 'bg-status-warn-bg text-status-warn border-status-warn/25',
    dot: 'bg-status-warn',
  },
  bad: {
    pill: 'bg-status-bad-bg text-status-bad border-status-bad/25',
    dot: 'bg-status-bad',
  },
  neutral: {
    pill: 'bg-surface-sub text-ink-muted border-line',
    dot: 'bg-ink-subtle',
  },
};

export function StatusBadge({
  tone,
  label,
  withDot = true,
  livePulse = false,
}: StatusBadgeProps) {
  const styles = TONE_STYLES[tone];
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border',
        'text-[12px] font-medium leading-[1.42] whitespace-nowrap tabular-nums shrink-0',
        styles.pill,
      ].join(' ')}
    >
      {withDot && (
        <span className="relative inline-flex w-1.5 h-1.5 shrink-0" aria-hidden="true">
          {livePulse && (
            <span
              className={`live-badge-pulse absolute inset-0 rounded-full ${styles.dot}`}
            />
          )}
          <span className={`relative w-1.5 h-1.5 rounded-full ${styles.dot}`} />
        </span>
      )}
      {label}
    </span>
  );
}
