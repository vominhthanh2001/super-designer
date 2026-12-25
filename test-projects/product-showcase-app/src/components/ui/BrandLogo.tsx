import { cn } from './cn';

export interface BrandLogoProps {
  variant?: 'lockup' | 'mark' | 'footer';
  size?: number;
  className?: string;
}

/**
 * Bespoke Industrial CNC brand emblem for KINETA A1 (5 crisp geometric primitives):
 * Chamfered AL-6061 octagon enclosure + concentric rotary encoder ring + Signal Orange datum notch.
 */
export function BrandLogo({ variant = 'lockup', size = 24, className }: BrandLogoProps) {
  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M9 2.5h10l6.5 6.5v10L19 25.5H9L2.5 19V9L9 2.5Z"
        fill="#111312"
      />
      <circle cx="14" cy="14" r="6.5" stroke="#F4F3EE" strokeWidth="1.8" />
      <line
        x1="14"
        y1="14"
        x2="18.5"
        y2="9.5"
        stroke="#D94E1F"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="2" fill="#F4F3EE" />
      <circle cx="20.5" cy="7.5" r="1.5" fill="#D94E1F" />
    </svg>
  );

  if (variant === 'mark') {
    return <span className={cn('inline-flex items-center justify-center', className)}>{mark}</span>;
  }

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      {mark}
      <span className="font-mono text-sm font-semibold tracking-[0.12em] text-ink leading-[1.4]">
        {variant === 'footer' ? 'KINETA AUDIO LABS' : 'KINETA'}
      </span>
      {variant === 'lockup' && (
        <span className="hidden sm:inline font-mono text-xs text-ink-secondary tabular-nums leading-[1.4]">
          A1
        </span>
      )}
    </span>
  );
}
