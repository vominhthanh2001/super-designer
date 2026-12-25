import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="6"
          fill="#FCFBF8"
          stroke="#1A1816"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />
        <path
          d="M6 15.5C6 19.6 9.6 22 14 22C18.4 22 22 19.6 22 15.5H6Z"
          stroke="#1A1816"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="8.5"
          y1="22"
          x2="19.5"
          y2="22"
          stroke="#1A1816"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <path
          d="M10 12V8.5C10 7.1 11.8 6 14 6C16.2 6 18 7.1 18 8.5V12"
          stroke="#1A1816"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <circle cx="14" cy="10.5" r="1.75" fill="#8C3D28" />
      </svg>

      {!compact && (
        <span className="inline-flex items-baseline gap-2.5">
          <span className="font-display text-[20px] font-medium tracking-[-0.02em] leading-[1.2] text-ink-primary">
            Kiri Counter
          </span>
          <span className="hidden sm:inline font-mono text-[10.5px] font-medium tracking-[0.1em] leading-[1.35] text-ink-muted uppercase">
            Portland
          </span>
        </span>
      )}
    </span>
  );
};
