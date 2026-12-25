import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  shortLabel?: string;
  count?: number;
}

export interface SegmentedTabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'default' | 'compact';
  className?: string;
}

const BASE_PILL_WIDTH = 100;

/** #11 Sliding Active Tab Pill — pure GPU translate3d + scaleX (zero animated width/left). */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'compact',
  className = '',
}: SegmentedTabsProps<T>) {
  const outerH = size === 'default' ? 'h-11 sm:h-9' : 'h-11 sm:h-8';
  const textCls = size === 'default' ? 'text-[13px]' : 'text-xs';

  const trackRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState<{ x: number; scaleX: number; ready: boolean }>({
    x: 0,
    scaleX: 1,
    ready: false,
  });

  const measure = useCallback(() => {
    const activeBtn = btnRefs.current[value];
    const track = trackRef.current;
    if (!activeBtn || !track) return;
    const x = activeBtn.offsetLeft;
    const w = activeBtn.offsetWidth;
    if (w <= 0) return;
    setPill({ x, scaleX: w / BASE_PILL_WIDTH, ready: true });
  }, [value]);

  useLayoutEffect(() => {
    measure();
  }, [measure, options.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'relative inline-flex items-center p-0.5 rounded-md bg-inset border border-line shrink-0',
        outerH,
        className,
      ].join(' ')}
    >
      {/* Sliding GPU indicator pill */}
      <span
        aria-hidden="true"
        style={{
          width: `${BASE_PILL_WIDTH}px`,
          transform: `translate3d(${pill.x}px, 0, 0) scaleX(${pill.scaleX})`,
          transformOrigin: 'left center',
        }}
        className={[
          'absolute top-0.5 bottom-0.5 left-0 rounded-[4px] bg-elevated pointer-events-none',
          'transition-[transform,opacity] duration-200 ease-enter',
          pill.ready ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />

      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[opt.value] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={[
              'relative z-10 inline-flex items-center justify-center gap-1.5 h-full px-2.5 rounded-[4px] whitespace-nowrap select-none',
              'py-1 leading-[1.4] font-medium transition-colors duration-150 ease-micro',
              textCls,
              active ? 'text-ink' : 'text-ink-muted hover:text-ink',
            ].join(' ')}
          >
            <span>
              {opt.shortLabel ? (
                <>
                  <span className="sm:hidden">{opt.shortLabel}</span>
                  <span className="hidden sm:inline">{opt.label}</span>
                </>
              ) : (
                opt.label
              )}
            </span>
            {opt.count !== undefined && (
              <span className="font-mono text-[11px] tabular-nums text-ink-subtle">
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
