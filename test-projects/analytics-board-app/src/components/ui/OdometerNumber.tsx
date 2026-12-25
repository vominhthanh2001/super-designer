import { useMemo } from 'react';
import { formatNumber } from '../../data/telemetryData';

export interface OdometerNumberProps {
  value: number;
  decimals?: number;
  className?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * #25 Tabular-Nums Odometer Digit Roll.
 * Masks each decimal digit inside a 1.35em GPU slot translating vertically
 * via translate3d. Settles completely with 0 idle animations and honors
 * prefers-reduced-motion via global CSS.
 */
export function OdometerNumber({
  value,
  decimals = 0,
  className = '',
}: OdometerNumberProps) {
  const formatted = useMemo(() => formatNumber(value, decimals), [value, decimals]);

  return (
    <span
      className={`inline-flex items-baseline tabular-nums font-mono leading-[1.35] ${className}`.trim()}
      aria-label={formatted}
    >
      {formatted.split('').map((ch, idx) => {
        if (ch < '0' || ch > '9') {
          return (
            <span key={`sep-${idx}`} aria-hidden="true" className="inline-block">
              {ch}
            </span>
          );
        }
        const digit = Number(ch);
        return (
          <span
            key={`d-${formatted.length - idx}`}
            aria-hidden="true"
            className="inline-block relative overflow-hidden h-[1.35em] align-bottom"
          >
            <span
              className="flex flex-col transition-transform duration-200 ease-enter"
              style={{ transform: `translate3d(0, ${digit * -10}%, 0)` }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1.35em] leading-[1.35em]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
