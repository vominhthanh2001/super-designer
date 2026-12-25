import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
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
          x="2"
          y="2"
          width="24"
          height="24"
          rx="4"
          fill="#FAFBFB"
          stroke="#131A18"
          strokeWidth="1.5"
        />
        <path
          d="M14 7V21M7 14H21"
          stroke="#0F6E65"
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect
          x="11.5"
          y="11.5"
          width="5"
          height="5"
          fill="#FAFBFB"
          stroke="#131A18"
          strokeWidth="1.5"
        />
        <circle cx="21" cy="7" r="2" fill="#0F6E65" />
      </svg>
      <div className="flex items-baseline gap-1.5 leading-[1.35]">
        <span className="font-display font-semibold text-[17px] tracking-[-0.02em] text-ink-primary">
          AnTâm
        </span>
        {!compact && (
          <span className="tabular-mono text-[11px] font-medium uppercase tracking-[0.06em] text-clinical-ink">
            Clinic OS
          </span>
        )}
      </div>
    </div>
  );
};
