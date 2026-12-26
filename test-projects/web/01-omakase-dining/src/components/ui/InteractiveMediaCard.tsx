import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface InteractiveMediaCardProps {
  orderCode: string;
  warmthCue: string;
  title: string;
  sensorySummary: string;
  image: string;
  imageAlt: string;
  objectPosition?: string;
  onSelect: (triggerEl: HTMLElement) => void;
  className?: string;
}

/**
 * Photographed signature dish card — strictly capped at 3 human cues:
 * (1) Order & warmth cue, (2) Dish title, (3) 1-line sensory taste note.
 * Hover polish stays strictly in-frame (optical photo zoom + quiet corner cue).
 */
export const InteractiveMediaCard: React.FC<InteractiveMediaCardProps> = ({
  orderCode,
  warmthCue,
  title,
  sensorySummary,
  image,
  imageAlt,
  objectPosition = '50% 50%',
  onSelect,
  className = '',
}) => {
  return (
    <article className={`group card-contain ${className}`}>
      <button
        type="button"
        onClick={(e) => onSelect(e.currentTarget)}
        className="w-full text-left block focus-editorial rounded-[8px]"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[8px] border border-hairline bg-paper-band transition-colors duration-200 group-hover:border-hairline-strong">
          <img
            src={image}
            alt={imageAlt}
            loading="lazy"
            decoding="async"
            style={{ objectPosition }}
            className="media-card-img h-full w-full object-cover"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1A1816]/78 via-[#1A1816]/32 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#FCFBF8] leading-[1.42]">
              {orderCode} · {warmthCue}
            </span>
            <span className="media-card-cue inline-flex items-center gap-1 text-xs font-medium text-[#FCFBF8] leading-[1.42]">
              <span>Tasting notes</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="pt-4 space-y-1.5">
          <h3 className="font-display text-[21px] sm:text-[22px] font-medium tracking-[-0.015em] leading-[1.28] text-ink-primary group-hover:text-lacquer transition-colors duration-200">
            {title}
          </h3>
          <p className="text-sm text-ink-secondary leading-[1.6]">
            {sensorySummary}
          </p>
        </div>
      </button>
    </article>
  );
};

interface EditorialCourseCardProps {
  orderNumber: string;
  orderCode: string;
  warmthCue: string;
  courseTiming: string;
  intensityLabel: string;
  title: string;
  sensorySummary: string;
  onSelect: (triggerEl: HTMLElement) => void;
  className?: string;
}

/**
 * Archival tasting folio card for companion courses (02, 04, 06) —
 * maintains 100% honest food photography without reusing mismatched photos,
 * while giving crisp architectural rhythm and clear in-card click affordance.
 */
export const EditorialCourseCard: React.FC<EditorialCourseCardProps> = ({
  orderNumber,
  orderCode,
  warmthCue,
  courseTiming,
  intensityLabel,
  title,
  sensorySummary,
  onSelect,
  className = '',
}) => {
  return (
    <article className={`group card-contain ${className}`}>
      <button
        type="button"
        onClick={(e) => onSelect(e.currentTarget)}
        className="w-full h-full text-left flex flex-col justify-between rounded-[8px] border border-hairline bg-paper-elevated p-6 sm:p-7 transition-colors duration-200 hover:border-hairline-strong hover:bg-[#FAF7F1] focus-editorial"
      >
        <div>
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-hairline">
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted tabular-nums leading-[1.42]">
                {orderCode} · {courseTiming}
              </span>
              <span className="mt-1 block text-xs text-lacquer font-medium leading-[1.42]">
                {warmthCue} · {intensityLabel}
              </span>
            </div>
            <span
              aria-hidden="true"
              className="font-display text-[32px] leading-none text-ink-primary/15 tabular-nums select-none"
            >
              {orderNumber}
            </span>
          </div>

          <h3 className="mt-6 font-display text-[22px] sm:text-[24px] font-medium tracking-[-0.015em] leading-[1.26] text-ink-primary group-hover:text-lacquer transition-colors duration-200">
            {title}
          </h3>

          <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary leading-[1.65]">
            {sensorySummary}
          </p>
        </div>

        <div className="mt-8 pt-4 border-t border-hairline flex items-center justify-between gap-3">
          <span className="text-xs text-ink-muted leading-[1.45]">
            Provenance &amp; preparation
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-primary group-hover:text-lacquer transition-colors duration-150 leading-[1.42]">
            <span>Tasting notes</span>
            <ArrowUpRight className="folio-card-arrow h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
          </span>
        </div>
      </button>
    </article>
  );
};
