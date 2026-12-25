import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        width="30"
        height="30"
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
          rx="7"
          fill="#FDFCF9"
          stroke="rgba(27,25,23,0.13)"
          strokeWidth="1.25"
        />
        <path
          d="M5.5 13L14 6.2L22.5 13V21.5H5.5V13Z"
          stroke="#1B1917"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 21.5V16.2C10.5 14.3 12.05 12.8 14 12.8C15.95 12.8 17.5 14.3 17.5 16.2V21.5"
          stroke="#1E5E52"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <circle cx="14" cy="16.4" r="1.8" fill="#1E5E52" />
      </svg>
      {!compact && (
        <div className="flex items-baseline gap-1.5 leading-[1.4]">
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            Hearth
          </span>
          <span className="font-mono text-[11px] font-semibold tracking-[0.06em] text-accent">
            HOME
          </span>
        </div>
      )}
    </div>
  );
};
