interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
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
        <rect width="28" height="28" rx="7" fill="#11141A" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <circle cx="14" cy="14" r="10.2" stroke="#9CA6B5" strokeOpacity="0.36" strokeWidth="1.25" />
        <path
          d="M18.6 7.4A8.2 8.2 0 1 0 21.4 17.6"
          stroke="#D9A45B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M7.8 14.5H10.9L12.7 10.6L14.9 17.6L16.7 14.5H20.2"
          stroke="#5CC49E"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="4.6" r="1.15" fill="#F2F4F7" />
      </svg>
      <div className="flex items-baseline gap-1.5 min-w-0">
        <span className="font-display text-[15.5px] font-semibold tracking-[-0.025em] leading-[1.35] text-ink whitespace-nowrap">
          Duskline
        </span>
        {!compact && (
          <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-ink-3 leading-[1.35]">
            S2
          </span>
        )}
      </div>
    </div>
  );
}
