import React from 'react';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export interface SegmentedTabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  fullWidth?: boolean;
  className?: string;
}

/** Exact outer height parity (h-11 mobile / h-9 desktop) matching Button, Combobox, and Input. */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = false,
  className = '',
}: SegmentedTabsProps<T>) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = options.findIndex((o) => o.value === value);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(options[(idx + 1) % options.length].value);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(options[(idx - 1 + options.length) % options.length].value);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={[
        'inline-flex items-center h-11 sm:h-9 p-[3px] rounded-input border border-[var(--border-hairline)] bg-[var(--surface-solid-subtle)] gap-0.5 box-border',
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={[
              'h-full px-3 rounded-[6px] text-xs font-medium leading-[1.4] whitespace-nowrap touch-manipulation',
              'inline-flex items-center justify-center gap-1.5 transition-colors duration-100 focus-ring active:scale-[0.98]',
              fullWidth ? 'flex-1' : '',
              selected
                ? 'bg-[var(--surface-solid)] text-[var(--ink-primary)] border border-[var(--border-hairline)] shadow-sm'
                : 'text-[var(--ink-muted)] border border-transparent hover:text-[var(--ink-primary)]',
            ].join(' ')}
          >
            <span>{option.label}</span>
            {typeof option.count === 'number' && (
              <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
