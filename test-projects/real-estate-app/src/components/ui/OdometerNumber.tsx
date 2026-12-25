import React from 'react';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface OdometerNumberProps {
  value: string;
  className?: string;
}

/**
 * Entrance #25: Tabular-Nums Odometer Digit Roll.
 * Animates only GPU translate3d vertically inside masked digit slots.
 */
export function OdometerNumber({ value, className = '' }: OdometerNumberProps) {
  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`} aria-label={value}>
      {Array.from(value).map((ch, idx) => {
        if (ch >= '0' && ch <= '9') {
          return (
            <span
              key={`slot-${value.length - idx}`}
              className="odometer-slot"
              aria-hidden="true"
            >
              <span
                className="odometer-track"
                style={{ ['--d' as string]: Number(ch) } as React.CSSProperties}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="odometer-digit">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        }
        return (
          <span key={`sep-${idx}`} aria-hidden="true" className="whitespace-pre">
            {ch}
          </span>
        );
      })}
    </span>
  );
}
