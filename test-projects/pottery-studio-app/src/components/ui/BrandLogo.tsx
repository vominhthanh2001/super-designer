interface BrandLogoProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

/** Custom geometric kiln-vessel emblem synced verbatim with index.html SVG favicon. */
export function BrandLogo({ compact = false, inverted = false, className = '' }: BrandLogoProps) {
  const stroke = inverted ? '#F6F2EC' : '#241D18';
  const accent = inverted ? '#E38C6B' : '#9E472A';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M11 8h10M12.5 8c0 3.2-4.5 5.4-4.5 10.6C8 22.8 11.4 25 16 25s8-2.2 8-6.4C24 13.4 19.5 11.2 19.5 8"
          stroke={stroke}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 19.5h13"
          stroke={stroke}
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.45"
        />
        <circle cx="16" cy="15" r="2.1" fill={accent} />
      </svg>
      <span className="inline-flex items-baseline gap-2 leading-none">
        <span
          className={`font-display text-[19px] font-semibold tracking-[-0.02em] ${
            inverted ? 'text-canvas' : 'text-ink'
          }`}
        >
          Mộc Sương
        </span>
        {!compact && (
          <span
            className={`hidden sm:inline font-mono text-[10px] tracking-[0.1em] uppercase ${
              inverted ? 'text-canvas/75' : 'text-ink-muted'
            }`}
          >
            ĐL·1240°C
          </span>
        )}
      </span>
    </span>
  );
}
