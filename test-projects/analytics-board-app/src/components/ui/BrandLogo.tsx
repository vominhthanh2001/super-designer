export interface BrandLogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
}

/**
 * Bespoke coding-terminal geometric brand emblem for PULSE GRID (5 SVG primitives).
 * Crisp at 16x16 favicon, 24x24 header lockup, and 40x40 splash state.
 */
export function BrandLogo({ size = 26, className = '', showText = true }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`.trim()}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="24" height="24" rx="4" fill="#11161B" stroke="#32404D" strokeWidth="1.5" />
        <path
          d="M9.5 8H6.5V20H9.5"
          stroke="#94A3B8"
          strokeWidth="1.75"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M18.5 8H21.5V20H18.5"
          stroke="#94A3B8"
          strokeWidth="1.75"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M8.5 14.5H11.2L13 9.2L15.4 18.8L17.1 14.5H19.5"
          stroke="#2DD4BF"
          strokeWidth="1.9"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <circle cx="13" cy="9.2" r="1.5" fill="#F1F5F9" />
      </svg>
      {showText && (
        <span className="inline-flex items-baseline gap-1.5 min-w-0">
          <span className="text-[15px] font-semibold tracking-tight text-ink leading-[1.35]">
            PULSE GRID
          </span>
          <span className="hidden sm:inline font-mono text-[10.5px] font-medium text-accent-bright tracking-wide leading-[1.35]">
            OPS
          </span>
        </span>
      )}
    </span>
  );
}
