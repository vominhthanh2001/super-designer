import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon?: React.FC<{ className?: string }>;
}

interface SegmentedTabsProps<T extends string> {
  value: T;
  options: readonly TabOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  scrollable?: boolean;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  scrollable = false,
  className = '',
}: SegmentedTabsProps<T>) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillClip, setPillClip] = useState<string | null>(null);

  const measurePill = useCallback(() => {
    const track = trackRef.current;
    const activeBtn = tabRefs.current[value];
    if (!track || !activeBtn) return;
    const left = activeBtn.offsetLeft;
    const right = Math.max(0, track.offsetWidth - left - activeBtn.offsetWidth);
    setPillClip(`inset(0px ${right}px 0px ${left}px round 5px)`);
  }, [value]);

  useLayoutEffect(() => {
    measurePill();
  }, [measurePill, options]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => measurePill());
    ro.observe(track);
    window.addEventListener('resize', measurePill);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measurePill);
    };
  }, [measurePill]);

  return (
    <div
      className={`inline-flex h-11 items-center rounded-input border border-line bg-recessed p-[3px] sm:h-9 ${
        scrollable ? 'thin-scroll max-w-full overflow-x-auto' : ''
      } ${className}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      <div ref={trackRef} className="relative inline-flex h-full min-w-max items-center">
        {pillClip && (
          <span
            aria-hidden="true"
            className="tab-sliding-pill pointer-events-none absolute inset-0 rounded-[5px] border border-line-strong/60 bg-surface"
            style={{ clipPath: pillClip }}
          />
        )}
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              ref={(el) => {
                tabRefs.current[opt.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.id)}
              className={`relative z-10 inline-flex h-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] px-3 py-1 text-xs font-medium leading-[1.4] transition-colors duration-150 ${
                active
                  ? pillClip
                    ? 'text-ink'
                    : 'border border-line-strong/60 bg-surface text-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
