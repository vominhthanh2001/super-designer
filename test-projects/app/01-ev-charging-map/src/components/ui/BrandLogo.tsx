interface BrandLogoProps {
  compact?: boolean;
  iconOnly?: boolean;
  size?: number;
}

export function BrandLogo({ compact = false, iconOnly = false, size = 28 }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="24" height="24" rx="7" fill="#0E7A5F" />
        <circle
          cx="14"
          cy="14"
          r="8.25"
          stroke="#FAFBFB"
          strokeWidth="1.5"
          strokeOpacity="0.34"
        />
        <path
          d="M15.4 7.5L10.3 14.5H14.2L12.6 20.5L17.7 13.5H13.8L15.4 7.5Z"
          fill="#FAFBFB"
        />
        <circle cx="20.5" cy="7.5" r="1.4" fill="#A7F3D0" />
      </svg>
      {!iconOnly && (
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-[15px] font-semibold tracking-[-0.015em] text-ink leading-[1.35] whitespace-nowrap">
            Trạm Xanh
          </span>
          {!compact && (
            <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-ink-subtle leading-[1.35] whitespace-nowrap">
              TP.HCM
            </span>
          )}
        </div>
      )}
    </div>
  );
}
