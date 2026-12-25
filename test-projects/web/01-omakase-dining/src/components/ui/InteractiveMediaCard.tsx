import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface InteractiveMediaCardProps {
  orderCode: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  objectPosition?: string;
  onSelect: () => void;
  className?: string;
}

export const InteractiveMediaCard: React.FC<InteractiveMediaCardProps> = ({
  orderCode,
  categoryLabel,
  title,
  subtitle,
  image,
  imageAlt,
  objectPosition = '50% 50%',
  onSelect,
  className = '',
}) => {
  return (
    <article className={`group ${className}`}>
      <button
        type="button"
        onClick={onSelect}
        className="w-full text-left block focus-editorial rounded-[8px]"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[8px] border border-hairline bg-paper-band">
          <img
            src={image}
            alt={imageAlt}
            loading="lazy"
            style={{ objectPosition }}
            className="media-card-img h-full w-full object-cover"
          />

          {/* Bottom directional contrast scrim protecting the quiet in-frame click cue */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1A1816]/75 via-[#1A1816]/30 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#FCFBF8] leading-[1.42]">
              {orderCode}
            </span>
            <span className="media-card-cue inline-flex items-center gap-1 text-xs font-medium text-[#FCFBF8] leading-[1.42]">
              <span>Xem hương vị</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="pt-4 space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
              {categoryLabel}
            </span>
          </div>
          <h3 className="font-display text-[21px] sm:text-[22px] font-medium tracking-[-0.015em] leading-[1.28] text-ink-primary group-hover:text-lacquer transition-colors duration-200">
            {title}
          </h3>
          <p className="text-sm text-ink-secondary leading-[1.55]">
            {subtitle}
          </p>
        </div>
      </button>
    </article>
  );
};
