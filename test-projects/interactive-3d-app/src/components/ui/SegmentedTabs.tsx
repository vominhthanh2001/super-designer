import React, { useLayoutEffect, useRef, useState } from 'react';

export interface TabItem<T extends string> {
  value: T;
  label: string;
  shortcut?: string;
  icon?: React.ReactNode;
}

export interface SegmentedTabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  items: TabItem<T>[];
  ariaLabel: string;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  value,
  onChange,
  items,
  ariaLabel,
  compact = false,
  disabled = false,
  className = '',
}: SegmentedTabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [pill, setPill] = useState<{ x: number; w: number; ready: boolean }>({
    x: 0,
    w: 0,
    ready: false,
  });

  const activeIdx = Math.max(
    0,
    items.findIndex((i) => i.value === value)
  );

  // #11 Sliding active tab pill — updates translate3d smoothly on GPU
  useLayoutEffect(() => {
    const sync = () => {
      const container = listRef.current;
      const btn = btnRefs.current[activeIdx];
      if (!container || !btn) return;
      const cr = container.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      setPill({ x: br.left - cr.left, w: br.width, ready: br.width > 0 });
    };
    sync();
    const ro = new ResizeObserver(sync);
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [activeIdx, items.length]);

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const next = items[(idx + dir + items.length) % items.length];
    onChange(next.value);
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative inline-flex h-12 sm:h-9 items-center gap-0.5 rounded-input border border-studio-border bg-studio-base p-0.5 ${className}`}
    >
      {pill.ready && (
        <span
          aria-hidden="true"
          className="sliding-pill pointer-events-none absolute left-0 top-0.5 bottom-0.5 rounded-[6px] border border-studio-border-strong bg-studio-elevated"
          style={{
            width: `${pill.w}px`,
            transform: `translate3d(${pill.x}px, 0, 0)`,
          }}
        />
      )}
      {items.map((item, idx) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative z-10 inline-flex h-full min-h-[42px] sm:min-h-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] py-1 leading-[1.4] font-medium transition-colors duration-150 ease-micro active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
              compact ? 'px-2.5 text-xs' : 'px-3 text-xs sm:text-sm'
            } ${
              selected ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.shortcut && (
              <kbd className="hidden lg:inline-block rounded border border-studio-border px-1 font-mono text-[10px] leading-4 text-ink-muted">
                {item.shortcut}
              </kbd>
            )}
          </button>
        );
      })}
    </div>
  );
}
