export interface SegmentedTabItem<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

export interface SegmentedTabsProps<T extends string = string> {
  value: T;
  items: SegmentedTabItem<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  size?: 'standard' | 'compact';
}

export function SegmentedTabs<T extends string = string>({
  value,
  items,
  onChange,
  ariaLabel,
  className = '',
  size = 'standard',
}: SegmentedTabsProps<T>) {
  const heightClass = size === 'compact' ? 'min-h-[46px] sm:min-h-0 sm:h-8' : 'min-h-[46px] sm:min-h-0 sm:h-9';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'inline-flex items-center rounded-[7px] bg-canvas border border-line p-0.5',
        heightClass,
        className,
      ].join(' ')}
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
              'inline-flex min-h-[44px] sm:min-h-0 h-full items-center justify-center gap-1.5 rounded-[5px] px-2.5 sm:px-3 py-1',
              'text-xs sm:text-[13px] font-medium leading-[1.4] whitespace-nowrap select-none',
              'transition-[color,background-color,border-color] duration-150',
              active
                ? 'bg-elevated text-ink-primary border border-line-strong specular-top'
                : 'text-ink-muted border border-transparent hover:text-ink-primary',
            ].join(' ')}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`font-mono tabular-nums text-[11px] leading-[1.35] ${
                  active ? 'text-brass' : 'text-ink-muted'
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
