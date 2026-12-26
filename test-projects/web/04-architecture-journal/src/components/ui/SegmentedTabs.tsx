import React from 'react';

export interface SegmentedTabOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  value: T;
  options: SegmentedTabOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Accessible segmented tab switcher:
 * - Exact outer height parity (h-11 mobile / h-9 desktop) with sibling Combobox & Button.
 * - Mobile <button role="tab"> enforces min-h-[44px] directly so outer framing never clips touch height.
 */
export function SegmentedTabs<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedTabsProps<T>) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(options[(index + 1) % options.length].value);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(options[(index - 1 + options.length) % options.length].value);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex h-11 sm:h-9 items-stretch overflow-hidden rounded-[4px] ring-1 ring-inset ring-strong bg-paper-mount divide-x divide-strong ${className}`}
    >
      {options.map((opt, idx) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`inline-flex min-w-[44px] sm:min-w-0 min-h-[44px] sm:min-h-[34px] h-full items-center justify-center px-3 py-1.5 text-sm sm:text-xs font-medium leading-[1.42] whitespace-nowrap transition-colors duration-150 active:scale-[0.98] ${
              active
                ? 'bg-ink-primary text-paper-mount'
                : 'bg-paper-mount text-ink-secondary hover:bg-paper-folio hover:text-ink-primary'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
