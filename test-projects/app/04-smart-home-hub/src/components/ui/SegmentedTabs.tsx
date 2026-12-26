export interface TabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface SegmentedTabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`no-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-[16px] border border-line bg-surface p-1 ${className}`}
    >
      {options.map((opt) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onChange(opt.id)}
            className={`min-h-[48px] min-w-[48px] flex-auto shrink-0 rounded-[12px] px-2.5 py-2 text-[12.5px] leading-[1.35] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98] ${
              selected
                ? 'border border-line bg-elevated font-semibold text-ink shadow-pill'
                : 'border border-transparent bg-transparent font-medium text-ink-2 hover:text-ink'
            }`}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`ml-1 font-mono text-[11px] tabular-nums ${
                  selected ? 'text-accent' : 'text-ink-3'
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
