export type StatusTone = 'accent' | 'sage' | 'danger' | 'neutral';

interface StatusBadgeProps {
  tone?: StatusTone;
  label: string;
  dot?: boolean;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  accent: 'bg-accent/15 text-accent border-accent-line',
  sage: 'bg-sage/15 text-sage border-sage-line',
  danger: 'bg-danger/15 text-danger border-danger-line',
  neutral: 'bg-elevated text-ink-2 border-line-strong',
};

const DOT_COLORS: Record<StatusTone, string> = {
  accent: 'bg-accent',
  sage: 'bg-sage',
  danger: 'bg-danger',
  neutral: 'bg-ink-3',
};

export function StatusBadge({ tone = 'neutral', label, dot = false }: StatusBadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1',
        'text-[11.5px] font-medium leading-[1.4] whitespace-nowrap',
        TONE_CLASSES[tone],
      ].join(' ')}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${DOT_COLORS[tone]}`} aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}
