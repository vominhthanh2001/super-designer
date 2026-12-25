import { cn } from './cn';

export type BadgeTone = 'ok' | 'warn' | 'bad' | 'neutral';

export interface StatusBadgeProps {
  tone: BadgeTone;
  label: string;
  className?: string;
}

// Experience-mode harmonized tones (Alabaster / Obsidian / Signal Orange) — zero alien green/yellow admin pills.
// `bad` stays locked strictly to real form/network errors.
const toneStyles: Record<BadgeTone, { wrap: string; dot: string }> = {
  ok: { wrap: 'bg-[#EFECE5] text-ink border-[#D8D4C9]', dot: 'bg-signal' },
  warn: { wrap: 'bg-signal-tint text-[#9C320E] border-[#EAC6B7]', dot: 'bg-[#C24115]' },
  bad: { wrap: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]', dot: 'bg-[#991B1B]' },
  neutral: { wrap: 'bg-[#ECEAE4] text-[#3F3E39] border-line', dot: 'bg-[#57554E]' },
};

export function StatusBadge({ tone, label, className }: StatusBadgeProps) {
  const style = toneStyles[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-[1.45] whitespace-nowrap',
        style.wrap,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', style.dot)} aria-hidden="true" />
      {label}
    </span>
  );
}
