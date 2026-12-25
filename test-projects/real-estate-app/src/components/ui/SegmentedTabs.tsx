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
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  fullWidth = false,
  className = '',
}: SegmentedTabsProps<T>) {
  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % options.length
        : (idx - 1 + options.length) % options.length;
    onChange(options[nextIdx].value);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'inline-flex items-center p-[3px] rounded-input bg-sunken border border-hairline gap-0.5',
        size === 'sm' ? 'h-11 sm:h-9' : 'h-11 sm:h-9',
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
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
            className={[
              'inline-flex h-full items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] font-medium leading-[1.4] select-none touch-manipulation',
              'transition-colors duration-150',
              size === 'sm' ? 'px-2.5 text-xs' : 'px-3 text-sm',
              fullWidth ? 'flex-1' : '',
              active ? 'bg-surface text-ink shadow-pin' : 'text-ink-secondary hover:text-ink',
            ].join(' ')}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' ? (
              <span
                className={[
                  'font-mono text-[11px] tabular-nums leading-[1.35] px-1.5 py-0.5 rounded-[4px]',
                  active ? 'bg-forest-soft text-forest' : 'bg-hairline/70 text-ink-secondary',
                ].join(' ')}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
