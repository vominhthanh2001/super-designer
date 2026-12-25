export interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Bespoke Precision Cinema Optics & Gimbal Hardware emblem for VORTEX M-04.
 * 7 crisp geometric primitives — razor sharp at 16px favicon and 24-28px HUD lockup.
 */
export function BrandMarkSvg({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Chamfered CNC octagon camera enclosure */}
      <path
        d="M9 2.5h10l6.5 6.5v10L19 25.5H9L2.5 19V9L9 2.5Z"
        stroke="#E5EAF0"
        strokeWidth="1.9"
        strokeLinejoin="miter"
      />
      {/* Optical lens barrel ring */}
      <circle cx="14" cy="14" r="6.2" stroke="#95A1AE" strokeWidth="1.6" />
      {/* Anamorphic aperture horizontal reticle */}
      <line x1="5.2" y1="14" x2="9.4" y2="14" stroke="#E5EAF0" strokeWidth="1.6" strokeLinecap="square" />
      <line x1="18.6" y1="14" x2="22.8" y2="14" stroke="#E5EAF0" strokeWidth="1.6" strokeLinecap="square" />
      {/* Vertical focal axis ticks */}
      <line x1="14" y1="5.2" x2="14" y2="9.4" stroke="#95A1AE" strokeWidth="1.5" strokeLinecap="square" />
      <line x1="14" y1="18.6" x2="14" y2="22.8" stroke="#95A1AE" strokeWidth="1.5" strokeLinecap="square" />
      {/* Optical center focal dot + registration tally dot */}
      <circle cx="14" cy="14" r="1.9" fill="#10B981" />
      <circle cx="20.8" cy="7.2" r="1.5" fill="#10B981" />
    </svg>
  );
}

export function BrandLogo({ size = 20, showWordmark = true, className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap select-none ${className}`}>
      <BrandMarkSvg size={size} />
      {showWordmark && (
        <span className="inline-flex items-baseline gap-1.5 font-mono text-xs leading-[1.4] tracking-wider">
          <span className="font-semibold text-ink-primary">VORTEX</span>
          <span className="text-ink-muted">M-04</span>
        </span>
      )}
    </span>
  );
}
