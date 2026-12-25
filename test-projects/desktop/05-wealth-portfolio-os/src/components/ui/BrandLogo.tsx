import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Bespoke geometric SVG emblem synced verbatim with index.html favicon.
 * Precision vault brackets + balanced three-column capital bars + brass core node.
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
        <rect x="0.5" y="0.5" width="27" height="27" rx="5" fill="#101318" stroke="#2A303B" />
        <path
          d="M6 9.5V6H10.5M22 9.5V6H17.5M6 18.5V22H10.5M22 18.5V22H17.5"
          stroke="#F2F4F7"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M9.5 18V13.5M14 18V10.5M18.5 18V12"
          stroke="#D4A359"
          strokeWidth="1.65"
          strokeLinecap="square"
        />
        <rect x="13" y="7.5" width="2" height="2" fill="#D4A359" />
      </svg>

      {!compact && (
        <span className="font-display text-[15px] font-semibold tracking-[-0.015em] text-ink-primary leading-[1.35]">
          Vốn Lõi
        </span>
      )}
    </div>
  );
};
