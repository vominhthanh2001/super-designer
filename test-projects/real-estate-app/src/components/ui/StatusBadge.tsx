export type StatusTone = 'ok' | 'warn' | 'bad' | 'accent' | 'neutral' | 'stone';

const toneStyles: Record<StatusTone, { bg: string; text: string; dot: string }> = {
  ok: { bg: 'bg-status-ok-bg', text: 'text-status-ok', dot: 'bg-status-ok' },
  warn: { bg: 'bg-status-warn-bg', text: 'text-status-warn', dot: 'bg-[#7C6643]' },
  bad: { bg: 'bg-status-bad-bg', text: 'text-status-bad', dot: 'bg-status-bad' },
  accent: { bg: 'bg-terracotta-soft', text: 'text-terracotta-ink', dot: 'bg-terracotta' },
  stone: { bg: 'bg-[#F1ECE2]', text: 'text-[#5C4B32]', dot: 'bg-[#7C6643]' },
  neutral: { bg: 'bg-sunken', text: 'text-ink-secondary', dot: 'bg-ink-muted' },
};

export interface StatusBadgeProps {
  tone: StatusTone;
  label: string;
  dot?: boolean;
  className?: string;
}

export function StatusBadge({ tone, label, dot = true, className = '' }: StatusBadgeProps) {
  const s = toneStyles[tone];
  return (
    <span
      data-badge=""
      className={[
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium leading-[1.45] whitespace-nowrap',
        s.bg,
        s.text,
        className,
      ].join(' ')}
    >
      {dot ? <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${s.dot}`} aria-hidden="true" /> : null}
      <span>{label}</span>
    </span>
  );
}
