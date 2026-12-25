interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <polygon
          points="7,2.5 21,2.5 25.5,7 25.5,21 21,25.5 7,25.5 2.5,21 2.5,7"
          stroke="#F3F4F6"
          strokeWidth="1.4"
          strokeLinejoin="miter"
        />
        <circle
          cx="14"
          cy="14"
          r="5.5"
          stroke="#97A0AE"
          strokeWidth="1.4"
        />
        <line
          x1="14"
          y1="5.2"
          x2="14"
          y2="8.2"
          stroke="#F3F4F6"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
        <line
          x1="14"
          y1="19.8"
          x2="14"
          y2="22.8"
          stroke="#F3F4F6"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
        <circle cx="14" cy="14" r="2.1" fill="#D9822B" />
      </svg>

      {!compact && (
        <span className="inline-flex items-baseline gap-2">
          <span className="font-display text-[13.5px] sm:text-[15px] font-semibold tracking-[0.06em] text-ink-primary uppercase leading-[1.4] whitespace-nowrap">
            Kestrel Mastering
          </span>
          <span className="hidden sm:inline-block font-mono text-[10.5px] tracking-[0.09em] text-tube-bright border border-[rgba(217,130,43,0.38)] bg-tube/10 px-1.5 py-0.5 leading-[1.45]">
            CLASS-A
          </span>
        </span>
      )}
    </span>
  );
}
