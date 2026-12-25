const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export interface OdometerNumberProps {
  value: string;
  className?: string;
}

/**
 * #25 Tabular-Nums Odometer Digit Roll.
 * Renders accessible full text for screen readers + GPU-translated masked digit reels.
 */
export function OdometerNumber({ value, className = '' }: OdometerNumberProps) {
  return (
    <span className={`inline-flex items-baseline font-mono tabular-nums ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {value.split('').map((ch, idx) => {
          const isDigit = ch >= '0' && ch <= '9';
          if (!isDigit) {
            return (
              <span key={`sep-${idx}`} className="inline-block leading-[1.35]">
                {ch}
              </span>
            );
          }
          const digit = Number(ch);
          return (
            <span
              key={`slot-${idx}`}
              className="relative inline-block overflow-hidden h-[1.35em] leading-[1.35em] align-top"
            >
              <span
                className="odometer-reel"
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
    </span>
  );
}
