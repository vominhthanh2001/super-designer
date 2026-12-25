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
      className={`no-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-2xl bg-surface p-1 border border-line ${className}`}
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
            className={`min-h-[48px] flex-auto shrink-0 px-2 py-2 rounded-xl text-[12.5px] font-medium leading-[1.4] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98] ${
              selected
                ? 'bg-elevated text-ink font-semibold border border-line shadow-sm'
                : 'bg-transparent text-ink-2 border border-transparent hover:text-ink'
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
