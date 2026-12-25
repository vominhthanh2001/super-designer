import React from 'react';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

interface OdometerNumberProps {
  value: number | string;
  className?: string;
}

/**
 * GPU translate3d tabular-nums vertical digit roll.
 * Keys digits from the right so length changes roll the ones place smoothly.
 * Global prefers-reduced-motion collapses transition-duration to instant swap.
 */
export const OdometerNumber: React.FC<OdometerNumberProps> = ({ value, className = '' }) => {
  const str = String(value);
  const chars = Array.from(str);

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`}>
      <span className="sr-only">{str}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((ch, idx) => {
          const posKey = `d-${chars.length - 1 - idx}`;
          if (ch >= '0' && ch <= '9') {
            const digit = Number(ch);
            return (
              <span key={posKey} className="odometer-window">
                <span
                  className="odometer-track"
                  style={{ '--digit': digit } as React.CSSProperties}
                >
                  {DIGITS.map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              </span>
            );
          }
          return (
            <span key={posKey} className="leading-[1.2em]">
              {ch}
            </span>
          );
        })}
      </span>
    </span>
  );
};
