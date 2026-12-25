import { cn } from './cn';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export interface OdometerPriceProps {
  value: number;
  suffix?: string;
  className?: string;
}

/**
 * #25 Tabular-nums masked digit roller (zero external deps, GPU transform only).
 * Falls back cleanly to static rendering under prefers-reduced-motion.
 */
export function OdometerPrice({ value, suffix = ' ₫', className }: OdometerPriceProps) {
  const formatted = new Intl.NumberFormat('vi-VN').format(Math.round(value));
  const chars = Array.from(formatted);

  return (
    <span
      className={cn('inline-flex items-center font-mono tabular-nums whitespace-nowrap leading-[1.4]', className)}
      aria-label={`${formatted}${suffix}`}
    >
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((ch, idx) => {
          const isDigit = ch >= '0' && ch <= '9';
          if (!isDigit) {
            return (
              <span key={`sep-${idx}`} className="inline-block">
                {ch}
              </span>
            );
          }
          const digit = Number(ch);
          return (
            <span
              key={`slot-${chars.length - idx}`}
              className="relative inline-block h-[1.4em] overflow-hidden align-middle"
            >
              <span
                className="odometer-track"
                style={{ transform: `translate3d(0, ${-digit * 10}%, 0)` }}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1.4em] leading-[1.4]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
        <span className="ml-1">{suffix.trim()}</span>
      </span>
    </span>
  );
}
