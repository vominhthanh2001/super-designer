import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 h-11 select-none shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M4 5.5L6.5 3H21.5L24 5.5V11.5A2.5 2.5 0 0 0 24 16.5V22.5L21.5 25H6.5L4 22.5V16.5A2.5 2.5 0 0 0 4 11.5V5.5Z"
          fill="#14171C"
        />
        <path
          d="M8.5 10H18L15 7"
          stroke="#F4F5F7"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M8.5 18H19.5"
          stroke="#B4BAC6"
          strokeWidth="1.45"
          strokeLinecap="square"
        />
        <rect x="17.5" y="16.5" width="3" height="3" fill="#C97A2B" />
      </svg>
      {!compact && (
        <div className="flex items-baseline gap-1.5 leading-none">
          <span className="font-sans font-bold text-[15px] tracking-[-0.02em] text-ink leading-[1.35]">
            Lộ Trình
          </span>
          <span className="font-mono text-[11px] font-semibold tracking-[0.06em] uppercase text-ink-muted leading-[1.35]">
            V1
          </span>
        </div>
      )}
    </div>
  );
};
