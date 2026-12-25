export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (next: T) => void;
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
      className={[
        'inline-flex items-center rounded-xl bg-surface p-1 border border-line',
        className,
      ].join(' ')}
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
              'min-h-[44px] flex-1 px-3.5 py-1.5 rounded-lg text-[13px] font-medium leading-[1.4]',
              'whitespace-nowrap transition-[background-color,color,transform] duration-150',
              'active:scale-[0.98] touch-manipulation select-none',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
              active
                ? 'bg-elevated text-ink specular-top border border-line-strong'
                : 'text-ink-3 border border-transparent hover:text-ink-2',
            ].join(' ')}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
