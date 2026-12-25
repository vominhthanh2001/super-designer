export interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke Optical Spatial Glass emblem for LUMA OS (5 crisp geometric primitives):
 * two offset rounded glass planes refracting light + specular rim + optical focal core.
 * Synced directly with the data-URI SVG favicon in index.html.
 */
export function BrandLogo({ size = 26, className = '' }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Back refracting glass plane */}
      <rect
        x="3"
        y="3"
        width="16"
        height="16"
        rx="5"
        fill="var(--accent)"
        fillOpacity="0.22"
        stroke="var(--accent)"
        strokeWidth="1.5"
        strokeOpacity="0.72"
      />
      {/* Front calibrated optical plane */}
      <rect
        x="9"
        y="9"
        width="16"
        height="16"
        rx="5"
        fill="var(--surface-solid)"
        fillOpacity="0.92"
        stroke="var(--accent)"
        strokeWidth="1.75"
      />
      {/* Top specular highlight hairline */}
      <line
        x1="12.5"
        y1="12.25"
        x2="21.5"
        y2="12.25"
        stroke="var(--chrome-highlight)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Central optical aperture focus */}
      <circle cx="17" cy="17" r="2.6" fill="var(--accent)" />
    </svg>
  );
}
