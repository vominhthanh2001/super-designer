export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  pulseKey?: number;
  pulsing?: boolean;
  deltaLabel?: string;
  dotClass?: string;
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
      className={`inline-flex min-h-[44px] sm:min-h-0 sm:h-9 items-center rounded-[6px] border border-line bg-band p-[1px] sm:p-0.5 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        const isPulsing = Boolean(opt.pulsing);
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 h-full items-center justify-center gap-1 rounded-[4px] px-2 sm:px-3 py-1 text-xs sm:text-[13px] font-medium leading-[1.4] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35 ${
              active
                ? 'bg-surface text-ink-primary shadow-[0_1px_2px_rgba(19,26,24,0.08)]'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {opt.dotClass && (
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${opt.dotClass}`}
                aria-hidden="true"
              />
            )}
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                key={`${opt.value}-cnt-${opt.pulseKey ?? 0}`}
                className={`tabular-mono text-[11px] leading-[1.35] rounded-[4px] px-1 ${
                  isPulsing
                    ? 'badge-spring-pop bg-clinical-soft text-clinical-ink font-semibold'
                    : active
                      ? 'text-clinical-ink font-semibold'
                      : 'text-ink-muted'
                }`}
              >
                {opt.count}
              </span>
            )}
            {opt.deltaLabel && (
              <span
                key={`${opt.value}-delta-${opt.pulseKey ?? 0}`}
                aria-hidden="true"
                className="delta-cue-pop tabular-mono text-[10px] font-semibold text-clinical-ink"
              >
                {opt.deltaLabel}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
