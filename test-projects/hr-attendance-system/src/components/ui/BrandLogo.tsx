import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  subtitle?: string;
  className?: string;
}

/**
 * Bespoke precision biometric operational instrument emblem (5 geometric primitives).
 * Synced verbatim with index.html data-URI SVG favicon for crisp 16px-40px identity.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  subtitle,
  className = '',
}) => (
  <span className={`inline-flex min-w-0 items-center gap-2.5 ${className}`}>
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="h-7 w-7 shrink-0"
    >
      <rect x="1.5" y="1.5" width="25" height="25" rx="6" fill="#0F5C52" />
      <path
        d="M7.5 11V8.5a1 1 0 0 1 1-1H11M17 7.5h2.5a1 1 0 0 1 1 1V11M20.5 17v2.5a1 1 0 0 1-1 1H17M11 20.5H8.5a1 1 0 0 1-1-1V17"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.92"
      />
      <circle
        cx="14"
        cy="14"
        r="4.6"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeOpacity="0.55"
      />
      <path
        d="M11.6 14.3a2.4 2.4 0 0 1 4.8 0"
        stroke="#FFFFFF"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="1.75" fill="#5EEAD4" />
    </svg>
    {!compact && (
      <span className="min-w-0 leading-tight">
        <span className="flex items-baseline gap-1.5">
          <span className="truncate text-sm font-bold tracking-[-0.02em] text-ink">
            Minh Long
          </span>
          <span className="shrink-0 font-mono text-[11px] font-semibold tracking-wider text-accent">
            HR
          </span>
        </span>
        {subtitle && (
          <span className="block truncate font-mono text-[10px] tracking-[0.06em] text-ink-muted">
            {subtitle}
          </span>
        )}
      </span>
    )}
  </span>
);
