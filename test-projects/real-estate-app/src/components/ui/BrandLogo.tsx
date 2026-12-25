export interface BrandLogoProps {
  compact?: boolean;
  showTagline?: boolean;
  size?: number;
  className?: string;
}

/**
 * Bespoke Architectural Editorial SVG emblem for An Gia Estate.
 * 4 crisp geometric primitives synced identically with index.html SVG favicon.
 */
export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <path
        d="M5.5 22L14 5.5L22.5 22"
        stroke="#1B4332"
        strokeWidth="2.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M11 22V16C11 14.34 12.34 13 14 13C15.66 13 17 14.34 17 16V22"
        stroke="#1B4332"
        strokeWidth="1.8"
      />
      <line
        x1="3"
        y1="22"
        x2="25"
        y2="22"
        stroke="#A85532"
        strokeWidth="2.2"
        strokeLinecap="square"
      />
      <circle cx="14" cy="9.7" r="1.35" fill="#A85532" />
    </svg>
  );
}

export function BrandLogo({
  compact = false,
  showTagline = true,
  size = 26,
  className = '',
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      <BrandMark size={size} />
      {!compact ? (
        <span className="leading-[1.15] text-left">
          <span className="block text-[13px] font-bold tracking-[0.06em] text-ink leading-[1.15]">
            AN GIA ESTATE
          </span>
          {showTagline ? (
            <span className="hidden sm:block text-[11px] font-normal text-ink-muted mt-0.5 leading-[1.15]">
              TP.HCM · Hà Nội · Đà Nẵng
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
