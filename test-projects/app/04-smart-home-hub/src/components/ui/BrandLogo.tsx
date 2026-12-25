import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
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
          x="0.75"
          y="0.75"
          width="26.5"
          height="26.5"
          rx="6"
          fill="#FAFBFB"
          stroke="rgba(18,26,29,0.14)"
          strokeWidth="1.25"
        />
        <path
          d="M6 12.75L14 6.5L22 12.75V21.5H6V12.75Z"
          stroke="#131B1E"
          strokeWidth="1.5"
          strokeLinejoin="miter"
        />
        <line
          x1="9"
          y1="17.25"
          x2="19"
          y2="17.25"
          stroke="#25587B"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <line
          x1="14"
          y1="10"
          x2="14"
          y2="13.5"
          stroke="#131B1E"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <circle cx="14" cy="17.25" r="2.2" fill="#25587B" />
      </svg>
      {!compact && (
        <div className="flex items-baseline gap-1.5 leading-[1.4]">
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            Tổ Ấm
          </span>
          <span className="font-mono text-[11px] font-semibold tracking-[0.06em] text-accent">
            OS
          </span>
        </div>
      )}
    </div>
  );
};
