import React from 'react';

export interface SegmentedTabItem<T extends string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  items: SegmentedTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedTabsProps<T>) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let targetIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      targetIndex = (index + 1) % items.length;
    } else if (event.key === 'ArrowLeft') {
      targetIndex = (index - 1 + items.length) % items.length;
    }
    if (targetIndex === null) return;
    event.preventDefault();
    const targetItem = items[targetIndex];
    if (targetItem) {
      onChange(targetItem.value);
      const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      buttons?.[targetIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex items-center gap-1 p-1 rounded-xl bg-surface-muted border border-line w-full ${className}`}
    >
      {items.map((item, idx) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={[
              'flex-auto min-h-[44px] min-w-[44px] h-11 px-2 py-1.5 rounded-lg text-[13px] font-medium leading-[1.4] whitespace-nowrap',
              'inline-flex items-center justify-center transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
              selected
                ? 'bg-surface-elevated text-ink border border-line-strong'
                : 'bg-transparent text-ink-secondary border border-transparent hover:text-ink',
            ].join(' ')}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
