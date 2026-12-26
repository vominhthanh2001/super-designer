import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export interface SegmentedTabItem<T extends string = string> {
  value: T;
  label: string;
  count?: number;
  pulseSeq?: number;
  liveDot?: boolean;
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
  const heightClass = size === 'compact' ? 'min-h-[44px] sm:min-h-0 sm:h-8' : 'min-h-[44px] sm:min-h-0 sm:h-9';
  const trackRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [clipInset, setClipInset] = useState<string | null>(null);

  const syncIndicator = useCallback(() => {
    const track = trackRef.current;
    const activeBtn = tabRefs.current[value];
    if (!track || !activeBtn) return;
    const trackW = track.clientWidth;
    const trackH = track.clientHeight;
    if (trackW <= 0 || trackH <= 0) return;
    const top = Math.max(0, activeBtn.offsetTop);
    const bottom = Math.max(0, trackH - (activeBtn.offsetTop + activeBtn.offsetHeight));
    const left = Math.max(0, activeBtn.offsetLeft);
    const right = Math.max(0, trackW - (activeBtn.offsetLeft + activeBtn.offsetWidth));
    setClipInset(`inset(${Math.round(top)}px ${Math.round(right)}px ${Math.round(bottom)}px ${Math.round(left)}px round 5px)`);
  }, [value]);

  useLayoutEffect(() => {
    syncIndicator();
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncIndicator);
    ro.observe(track);
    return () => ro.disconnect();
  }, [syncIndicator, items]);

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'relative inline-flex items-center rounded-[7px] bg-canvas border border-line p-0 sm:p-0.5',
        heightClass,
        className,
      ].join(' ')}
    >
      {/* Pure GPU clip-path sliding mechanical rail indicator */}
      {clipInset && (
        <div
          aria-hidden="true"
          style={{ clipPath: clipInset }}
          className="pointer-events-none absolute inset-0 bg-elevated specular-top segmented-rail-pill"
        />
      )}

      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              tabRefs.current[item.value] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={[
              'relative z-10 inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 h-full items-center justify-center gap-1.5 rounded-[5px] px-2.5 sm:px-3 py-1',
              'text-xs sm:text-[13px] font-medium leading-[1.4] whitespace-nowrap select-none',
              'transition-[color,border-color,transform] duration-150 active:scale-[0.98]',
              active
                ? 'text-ink-primary border border-line-strong'
                : 'text-ink-muted border border-transparent hover:text-ink-primary',
            ].join(' ')}
          >
            {item.liveDot && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-brass shrink-0 badge-spring-pop"
                aria-hidden="true"
              />
            )}
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                key={item.pulseSeq ? `${item.value}-${item.pulseSeq}` : item.value}
                className={`font-mono tabular-nums text-[11px] leading-[1.35] ${
                  active ? 'text-brass' : 'text-ink-muted'
                } ${item.pulseSeq ? 'badge-spring-pop' : ''}`}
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
