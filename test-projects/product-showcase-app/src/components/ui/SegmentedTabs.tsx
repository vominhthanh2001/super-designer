import React, { useRef } from 'react';
import { cn } from './cn';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  meta?: string;
}

export interface SegmentedTabsProps<T extends string> {
  options: Array<TabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  tone?: 'light' | 'dark';
  fullWidth?: boolean;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  tone = 'light',
  fullWidth = false,
  className,
}: SegmentedTabsProps<T>) {
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: React.KeyboardEvent, idx: number) => {
    let nextIdx = -1;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % options.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + options.length) % options.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = options.length - 1;
    if (nextIdx >= 0) {
      event.preventDefault();
      onChange(options[nextIdx].value);
      buttonsRef.current[nextIdx]?.focus();
    }
  };

  const trackClass =
    tone === 'dark'
      ? 'bg-[#1D211E] border border-obsidian-line'
      : 'bg-[#E9E7E0] border border-line';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center h-11 sm:h-9 p-[3px] rounded-[8px] gap-0.5 max-w-full overflow-x-auto',
        trackClass,
        fullWidth && 'w-full',
        className,
      )}
    >
      {options.map((option, idx) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonsRef.current[idx] = el;
            }}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'h-full px-3 sm:px-3.5 py-0.5 rounded-[5px] text-[13px] font-medium leading-[1.4] whitespace-nowrap',
              'inline-flex items-center justify-center gap-1.5 transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal',
              fullWidth && 'flex-1',
              tone === 'dark'
                ? active
                  ? 'bg-[#F4F3EE] text-obsidian'
                  : 'text-ink-on-dark-muted hover:text-ink-on-dark'
                : active
                  ? 'bg-surface text-ink border border-line'
                  : 'text-ink-secondary hover:text-ink border border-transparent',
            )}
          >
            <span>{option.label}</span>
            {option.meta && (
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  tone === 'dark'
                    ? active
                      ? 'text-[#57554E]'
                      : 'text-ink-on-dark-muted'
                    : 'text-ink-secondary',
                )}
              >
                {option.meta}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
