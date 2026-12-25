import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2 select-none shrink-0 whitespace-nowrap ${className}`}>
      <svg
        width={compact ? 25 : 30}
        height={compact ? 25 : 30}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M5.5 22.5V11.2a8.5 8.5 0 0 1 17 0v11.3"
          stroke="#1B1714"
          strokeWidth={1.45}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="4"
          y1="22.5"
          x2="24"
          y2="22.5"
          stroke="#1B1714"
          strokeWidth={1.45}
          strokeLinecap="round"
        />
        <ellipse
          cx="14"
          cy="14.6"
          rx="3.9"
          ry="5.2"
          stroke="#1B1714"
          strokeWidth={1.45}
        />
        <path
          d="M14 9.5c-1.2 2-1.2 8.2 0 10.2"
          stroke="#7C3F28"
          strokeWidth={1.45}
          strokeLinecap="round"
        />
        <circle cx="14" cy="5.8" r="1.2" fill="#7C3F28" />
      </svg>
      <div className="flex items-baseline gap-1.5">
        <span className="font-display-editorial text-[17px] sm:text-[18px] font-semibold text-ink tracking-[-0.02em]">
          Alder Roasters
        </span>
        {!compact && (
          <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-tertiary">
            NYC
          </span>
        )}
      </div>
    </div>
  );
};
