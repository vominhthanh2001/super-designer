import React from 'react';

interface BrandLogoProps {
  editionLabel?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Bespoke architectural-editorial monogram for Monolith:
 * Cantilevered lintel + monolithic wall plinth + terracotta laterite core.
 * 4 geometric primitives, strokeWidth=1.45, synced identically to index.html SVG favicon.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  editionLabel = 'ISSUE 14',
  compact = false,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 select-none ${className}`}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="h-[22px] w-[22px] sm:h-[26px] sm:w-[26px] shrink-0"
      >
        <path
          d="M3.5 7.5H24.5"
          stroke="#181614"
          strokeWidth="1.45"
          strokeLinecap="square"
        />
        <path
          d="M6.5 7.5V21.5H21.5V12.5"
          stroke="#181614"
          strokeWidth="1.45"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M12.5 7.5V21.5"
          stroke="#181614"
          strokeWidth="1.35"
          strokeLinecap="square"
        />
        <rect x="15.75" y="11.75" width="3" height="3" fill="#8C3A23" />
      </svg>
      <span className="inline-flex items-baseline gap-2.5">
        <span className="font-serif text-[1.0625rem] sm:text-[1.1875rem] font-medium tracking-[-0.02em] text-ink-primary leading-[1.3]">
          Monolith
        </span>
        {!compact && editionLabel && (
          <span className="hidden sm:inline-block tabular-mono text-[11px] font-medium tracking-[0.09em] text-ink-secondary border-l border-hairline pl-2.5 leading-[1.4]">
            {editionLabel}
          </span>
        )}
      </span>
    </span>
  );
};
