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
  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );
  const count = Math.max(1, options.length);

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'relative inline-flex items-center rounded-xl bg-surface p-1 border border-line',
        className,
      ].join(' ')}
    >
      {/* GPU-composited sliding detent pill (zero layout reflow) */}
      <span
        aria-hidden="true"
        className="tactile-glide pointer-events-none absolute top-1 bottom-1 left-1 rounded-lg bg-elevated border border-line-strong specular-top"
        style={{
          width: `calc((100% - 8px) / ${count})`,
          transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
        }}
      />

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
              'relative z-10 min-h-[44px] min-w-[44px] flex-1 px-2.5 py-1.5 rounded-lg text-[13px] font-medium leading-[1.4]',
              'whitespace-nowrap transition-[color,transform] duration-150',
              'active:scale-[0.98] touch-manipulation select-none',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
              active ? 'text-ink' : 'text-ink-3 hover:text-ink-2',
            ].join(' ')}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
