export interface SegmentedTabItem<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedTabsProps<T extends string = string> {
  value: T;
  items: SegmentedTabItem<T>[];
  onChange: (next: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedTabs<T extends string = string>({
  value,
  items,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`w-full grid rounded-[11px] bg-subtle border border-line p-0.5 gap-0.5 ${className}`}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={[
              'min-h-[44px] px-2 py-1.5 rounded-[9px] text-[13px] leading-[1.4] font-medium',
              'inline-flex items-center justify-center gap-1 whitespace-nowrap',
              'transition-[background-color,color,transform] duration-150 active:scale-[0.98]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              active
                ? 'bg-graphite text-graphite-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]'
                : 'text-ink-secondary hover:text-ink hover:bg-card/60',
            ].join(' ')}
          >
            <span className="truncate">{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  active ? 'text-accent-bright' : 'text-ink-muted'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
