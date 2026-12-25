export interface TabOption<T extends string = string> {
  id: T;
  label: string;
}

interface SegmentedTabsProps<T extends string = string> {
  options: TabOption<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedTabs<T extends string = string>({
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
      className={[
        'inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 sm:p-[3px] sm:h-9 rounded-[7px]',
        'bg-paper-inset border border-hairline',
        className,
      ].join(' ')}
    >
      {options.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={[
              'min-h-[44px] sm:min-h-0 sm:h-full px-3 py-1 rounded-[5px] text-sm sm:text-[13px] font-medium whitespace-nowrap',
              'inline-flex items-center justify-center leading-[1.42] focus-editorial transition-[background-color,color] duration-150',
              selected
                ? 'bg-paper-elevated text-ink-primary shadow-[0_1px_2px_rgba(26,24,22,0.08)]'
                : 'bg-transparent text-ink-secondary hover:text-ink-primary',
            ].join(' ')}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
