import type { RoomStatus } from '../../types/luma';

const TONE_MAP: Record<RoomStatus, { fg: string; bg: string; dot: string }> = {
  ok: { fg: 'var(--status-ok-fg)', bg: 'var(--status-ok-bg)', dot: 'var(--status-ok-dot)' },
  warn: { fg: 'var(--status-warn-fg)', bg: 'var(--status-warn-bg)', dot: 'var(--status-warn-dot)' },
  bad: { fg: 'var(--status-bad-fg)', bg: 'var(--status-bad-bg)', dot: 'var(--status-bad-dot)' },
  neutral: {
    fg: 'var(--status-neutral-fg)',
    bg: 'var(--status-neutral-bg)',
    dot: 'var(--status-neutral-dot)',
  },
};

export interface StatusBadgeProps {
  status: RoomStatus;
  label: string;
  className?: string;
}

export function StatusBadge({ status, label, className = '' }: StatusBadgeProps) {
  const tone = TONE_MAP[status];
  return (
    <span
      data-badge=""
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium leading-[1.45] whitespace-nowrap ${className}`}
      style={{ color: tone.fg, backgroundColor: tone.bg }}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: tone.dot }}
      />
      <span>{label}</span>
    </span>
  );
}
