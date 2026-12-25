export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedTabsProps<T extends string> {
  value: T;
  options: TabOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex min-h-[46px] sm:min-h-0 sm:h-9 items-center rounded-[6px] border border-line bg-band p-0.5 ${className}`}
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
            className={`inline-flex min-h-[44px] sm:min-h-0 h-full items-center gap-1.5 rounded-[4px] px-2.5 sm:px-3 py-1 text-xs sm:text-[13px] font-medium leading-[1.4] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35 ${
              active
                ? 'bg-surface text-ink-primary shadow-[0_1px_2px_rgba(19,26,24,0.08)]'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={`tabular-mono text-[11px] leading-[1.35] ${
                  active ? 'text-clinical-ink font-semibold' : 'text-ink-muted'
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
