import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface InteractiveMediaCardProps {
  image: string;
  alt: string;
  cue?: string;
  muted?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

/**
 * In-frame optical hover card for Experience/brand grids (no detached floating popups).
 * Keeps hover feedback calmly contained inside the card: subtle media scale (1.045),
 * sliding click-to-inspect cue, and gentle border/title ink elevation.
 */
export function InteractiveMediaCard({
  image,
  alt,
  cue = 'Xem chi tiết',
  muted = false,
  onClick,
  children,
  className = '',
}: InteractiveMediaCardProps) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className={[
        'group/card flex h-full flex-col rounded-card border border-line bg-surface overflow-hidden',
        'transition-[border-color,background-color] duration-200 ease-[var(--ease-style)]',
        'hover:border-kiln/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kiln/35',
        'cursor-pointer text-left',
        className,
      ].join(' ')}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-band">
        <img
          src={image}
          alt={alt}
          className={[
            'h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-style)]',
            'group-hover/card:scale-[1.045]',
            muted ? 'opacity-80 saturate-[0.75]' : '',
          ].join(' ')}
        />
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#241D18]/45 to-transparent',
            'opacity-0 group-hover/card:opacity-100 group-focus-visible/card:opacity-100 transition-opacity duration-200 ease-[var(--ease-style)]',
          ].join(' ')}
        />
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium leading-[1.4] text-ink border border-line/80',
            'opacity-0 translate-y-1.5 group-hover/card:opacity-100 group-hover/card:translate-y-0 group-focus-visible/card:opacity-100 group-focus-visible/card:translate-y-0',
            'transition-[transform,opacity] duration-200 ease-[var(--ease-style)]',
          ].join(' ')}
        >
          <span>{cue}</span>
          <ArrowUpRight className="w-3 h-3 text-kiln shrink-0" />
        </span>
      </div>

      {children}
    </article>
  );
}
