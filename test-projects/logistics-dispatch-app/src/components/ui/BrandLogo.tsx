interface BrandLogoProps {
  size?: number;
  showText?: boolean;
}

export function BrandLogo({ size = 28, showText = true }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="6" fill="#141920" />
        <path
          d="M7 8.5H21M14 8.5V20M9 19.5L14 14L19 19.5"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="square"
        />
        <circle cx="20.5" cy="8.5" r="2.3" fill="#B93815" />
      </svg>
      {showText && (
        <div className="flex items-baseline gap-2 leading-none">
          <span className="font-bold tracking-[-0.02em] text-[15px] text-ink whitespace-nowrap">
            TRỤC VIỆT
          </span>
          <span className="hidden sm:inline font-mono text-[11px] font-medium text-ink-3 border border-line px-1.5 py-0.5 rounded bg-subtle leading-[1.3]">
            TV-OPS
          </span>
        </div>
      )}
    </div>
  );
}
