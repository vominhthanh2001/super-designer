export interface TabOption<T extends string> {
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
      className={`inline-flex items-center h-11 sm:h-9 p-0.5 rounded-md bg-subtle border border-line shrink-0 ${className}`}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(opt.value)}
            className={[
              'h-full px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-[5px] text-[13px] leading-[1.4] py-1 whitespace-nowrap shrink-0',
              'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
              selected ? 'bg-surface text-ink font-semibold shadow-sm border border-line/80' : 'text-ink-2 font-medium hover:text-ink border border-transparent',
            ].join(' ')}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  selected ? 'text-accent font-semibold' : 'text-ink-3'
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
