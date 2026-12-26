import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface SegmentedTabItem<T extends string = string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  value: T;
  items: SegmentedTabItem<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  value,
  items,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ x: 0, scaleX: 0, ready: false });

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );

  useLayoutEffect(() => {
    const syncIndicator = () => {
      const container = containerRef.current;
      const activeBtn = tabRefs.current[activeIndex];
      if (!container || !activeBtn) return;
      const trackWidth = Math.max(1, container.clientWidth - 6);
      const x = activeBtn.offsetLeft - 3;
      const scaleX = activeBtn.offsetWidth / trackWidth;
      setIndicator({ x, scaleX, ready: true });
    };

    syncIndicator();
    if (typeof ResizeObserver === 'undefined' || !containerRef.current) return;
    const ro = new ResizeObserver(syncIndicator);
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [activeIndex, items.length]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onChange(items[(idx + 1) % items.length].value);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onChange(items[(idx - 1 + items.length) % items.length].value);
    }
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative flex p-[3px] rounded-[4px] bg-surface-primary border border-[rgba(255,255,255,0.08)] sm:h-9 items-center ${className}`}
    >
      {/* GPU-composited mechanical detent surface & amber calibration hairline */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] right-[3px] origin-left rounded-[2px] bg-surface-hover transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          indicator.ready ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          transform: `translate3d(${indicator.x}px, 0, 0) scaleX(${indicator.scaleX})`,
        }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[3px] left-[3px] right-[3px] h-[1.5px] origin-left bg-tube-bright transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          indicator.ready ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          transform: `translate3d(${indicator.x}px, 0, 0) scaleX(${indicator.scaleX})`,
        }}
      />

      {items.map((item, idx) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative z-10 flex-auto min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 h-full px-2 sm:px-3 inline-flex items-center justify-center text-[11.5px] sm:text-[13px] font-medium leading-[1.4] rounded-[2px] whitespace-nowrap transition-[color,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright ${
              selected ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
