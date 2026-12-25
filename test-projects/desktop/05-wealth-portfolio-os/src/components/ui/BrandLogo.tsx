import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Bespoke geometric SVG emblem synced verbatim with index.html favicon.
 * Terminal-precision ledger reticle + vault core + brass growth vector.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex h-11 sm:h-9 items-center gap-2.5 select-none ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="0.5" y="0.5" width="27" height="27" rx="4" fill="#101318" stroke="rgba(255,255,255,0.12)" />
        <path
          d="M5 9V5H10M23 9V5H18M5 19V23H10M23 19V23H18"
          stroke="#F2F4F7"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect x="9.5" y="9.5" width="9" height="9" stroke="#9AA5B4" strokeWidth="1.35" />
        <path
          d="M9.5 15.5L13 12.5L15.5 14.5L18.5 11"
          stroke="#D4A359"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect x="17.5" y="9.5" width="2.5" height="2.5" fill="#D4A359" />
      </svg>

      {!compact && (
        <div className="flex items-baseline gap-2 leading-[1.3]">
          <span className="font-display text-[15px] font-semibold tracking-[-0.015em] text-ink-primary leading-[1.3]">
            Vốn Lõi
          </span>
          <span className="hidden xl:inline-block font-mono text-[11px] font-medium tracking-[0.06em] uppercase text-ink-muted border-l border-line pl-2 leading-[1.3]">
            CORELEDGER
          </span>
        </div>
      )}
    </div>
  );
};
