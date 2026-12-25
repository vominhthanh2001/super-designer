import { useLayoutEffect, useRef, useState } from 'react';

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
  size?: 'default' | 'compact';
  className?: string;
  fullWidth?: boolean;
}

/**
 * #11 Sliding Active Tab Pill (GPU translate3d glide behind active tab).
 * Preserves exact outer height token parity (h-11 sm:h-9 / compact h-11 sm:h-8).
 */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'default',
  className = '',
  fullWidth = false,
}: SegmentedTabsProps<T>) {
  const heightCls = size === 'compact' ? 'h-11 sm:h-8' : 'h-11 sm:h-9';
  const trackRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const [pill, setPill] = useState<{ x: number; w: number; ready: boolean }>({
    x: 0,
    w: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      const activeEl = btnRefs.current.get(value);
      if (!track || !activeEl) return;
      const x = activeEl.offsetLeft;
      const w = activeEl.offsetWidth;
      setPill({ x, w, ready: true });
    };
    measure();
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [value, options.length, size]);

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'relative inline-flex items-center rounded-md bg-inset border border-line p-[3px] gap-0.5 shrink-0',
        heightCls,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {pill.ready && (
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none absolute top-[3px] bottom-[3px] left-0 rounded-[4px]',
            'bg-elevated border border-line-strong',
            'transition-transform duration-150 ease-enter',
          ].join(' ')}
          style={{
            width: `${pill.w}px`,
            transform: `translate3d(${pill.x}px, 0, 0)`,
          }}
        />
      )}

      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              if (el) btnRefs.current.set(opt.value, el);
              else btnRefs.current.delete(opt.value);
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={[
              'relative z-10 inline-flex items-center justify-center gap-1.5 h-full px-2.5 rounded-[4px]',
              'text-[12.5px] leading-[1.4] whitespace-nowrap font-medium border border-transparent',
              'transition-colors duration-150 ease-micro',
              fullWidth ? 'flex-1' : '',
              active
                ? pill.ready
                  ? 'text-ink'
                  : 'text-ink bg-elevated border-line-strong'
                : 'text-ink-muted hover:text-ink',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={[
                  'font-mono text-[11px] leading-[1.3] tabular-nums',
                  active ? 'text-accent-bright' : 'text-ink-subtle',
                ].join(' ')}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
