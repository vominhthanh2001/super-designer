export interface TabOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedTabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: TabOption<T>[];
  ariaLabel: string;
  className?: string;
}

/**
 * Shared SegmentedTabs with exact height parity (h-11 sm:h-9) matching Combobox, Button, and Input.
 * Generous line-height & padding preserve tall Vietnamese diacritics.
 */
export function SegmentedTabs<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className = '',
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex h-11 sm:h-9 items-center gap-0.5 rounded-control bg-band p-1 border border-line max-w-full overflow-x-auto no-scrollbar ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={[
              'inline-flex h-9 sm:h-7 shrink-0 items-center justify-center gap-1.5 rounded-[4px] px-3 text-xs sm:text-[13px] leading-[1.4] font-medium whitespace-nowrap',
              'transition-colors duration-150 ease-[var(--ease-style)] touch-manipulation',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25',
              active
                ? 'bg-surface text-ink border border-line/80 shadow-[0_1px_2px_rgba(36,29,24,0.06)]'
                : 'bg-transparent text-ink-secondary border border-transparent hover:text-ink',
            ].join(' ')}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  active ? 'text-kiln' : 'text-ink-muted'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
