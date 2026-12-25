export interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  edition?: string;
  className?: string;
}

/**
 * Bespoke FLOWFORGE geometric emblem (6 primitives on a 28x28 grid).
 * Coding / Node-Workflow studio grammar: 2 modular node sockets joined by an
 * orthogonal conductor bus + coral diamond trigger + upper branch terminal.
 * Crisp at 16px favicon, 22px toolbar, and 40px splash sizes.
 */
export function BrandLogo({
  size = 22,
  showWordmark = true,
  edition,
  className = '',
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 shrink-0 select-none ${className}`.trim()}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Left & right node sockets */}
        <rect x="2.5" y="10" width="6.5" height="9.5" rx="1.5" stroke="#F1F5F9" strokeWidth="2" />
        <rect x="19" y="10" width="6.5" height="9.5" rx="1.5" stroke="#F1F5F9" strokeWidth="2" />
        {/* Orthogonal conductor bus & upper branch rail */}
        <path d="M9 14.75H19" stroke="#F97316" strokeWidth="2" strokeLinecap="square" />
        <path d="M14 14.75V6H20.5" stroke="#A3B1C2" strokeWidth="1.75" strokeLinecap="square" />
        {/* Coral diamond trigger & upper branch terminal */}
        <polygon points="14,10.75 18,14.75 14,18.75 10,14.75" fill="#F97316" />
        <rect x="20.5" y="3.75" width="4.5" height="4.5" rx="0.75" fill="#F97316" />
      </svg>
      {showWordmark && (
        <span className="inline-flex items-baseline gap-1.5 leading-none">
          <span className="font-mono text-[13px] font-semibold tracking-tight text-ink whitespace-nowrap">
            FLOWFORGE
          </span>
          {edition && (
            <span className="font-mono text-[10px] font-medium text-ink-subtle whitespace-nowrap">
              {edition}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
