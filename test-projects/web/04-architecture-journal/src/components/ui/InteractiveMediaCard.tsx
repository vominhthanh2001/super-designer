import React from 'react';
import { ArrowUpRight, Bookmark } from 'lucide-react';

interface InteractiveMediaCardProps {
  src: string;
  alt: string;
  aspect: '3/2' | '3/4';
  plateNumber: string;
  title: string;
  sensoryCue: string;
  locationShort?: string;
  onInspect: () => void;
  saved?: boolean;
  onToggleSave?: (triggerEl: HTMLElement) => void;
  priority?: boolean;
  className?: string;
}

/**
 * In-frame architectural plate card:
 * - Capped at 3 clean human cues at rest (Plate + Title, 1-line lived sensory cue, Save / Location).
 * - Technical GPS coordinates, lens metadata & deep field notes live in the opened Lightbox.
 * - Calm in-frame optical zoom (scale 1.04 inside overflow-hidden) + corner click-to-inspect cue.
 * - Sibling Save button (never nested inside inspect button) with >= 44x44px mobile ergonomics.
 */
export const InteractiveMediaCard: React.FC<InteractiveMediaCardProps> = ({
  src,
  alt,
  aspect,
  plateNumber,
  title,
  sensoryCue,
  locationShort,
  onInspect,
  saved = false,
  onToggleSave,
  priority = false,
  className = '',
}) => {
  const aspectClass = aspect === '3/2' ? 'aspect-[3/2]' : 'aspect-[3/4]';

  return (
    <figure className={`m-0 ${className}`}>
      <button
        type="button"
        onClick={onInspect}
        aria-label={`Inspect ${plateNumber}: ${title}`}
        className="group block w-full text-left focus-visible:outline-none"
      >
        <div className="border border-hairline bg-paper-mount p-2 sm:p-2.5 transition-colors duration-200 group-hover:border-strong group-focus-visible:border-laterite">
          <div className={`relative w-full overflow-hidden bg-paper-folio ${aspectClass}`}>
            <img
              src={src}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="plate-image h-full w-full object-cover"
            />
            <span
              aria-hidden="true"
              className="plate-cue pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-[3px] bg-ink-primary/90 px-2.5 py-1.5 text-xs font-medium leading-[1.4] text-paper-mount opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
            >
              <span>Inspect Plate</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </span>
          </div>
        </div>
      </button>

      {/* 3 human cues max: (1) Plate + Title, (2) Lived sensory cue, (3) Save toggle */}
      <figcaption className="mt-3 flex items-start justify-between gap-3 border-t border-hairline pt-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="folio-label text-laterite font-medium">
              {plateNumber}
            </span>
            <span className="text-sm font-medium leading-[1.45] text-ink-primary">
              {title}
            </span>
          </div>
          <p className="mt-1 text-xs leading-[1.55] text-ink-secondary">
            {sensoryCue}
            {locationShort ? (
              <span className="text-ink-muted"> · {locationShort}</span>
            ) : null}
          </p>
        </div>

        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => onToggleSave(e.currentTarget)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${plateNumber} from Reading Folio` : `Save ${plateNumber} to Reading Folio`}
            className={`inline-flex min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-[32px] shrink-0 items-center justify-center gap-1.5 rounded-[3px] border px-2.5 sm:px-2 text-xs font-medium leading-[1.4] transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${
              saved
                ? 'border-laterite/40 bg-laterite-soft text-laterite'
                : 'border-hairline bg-paper-mount text-ink-secondary hover:border-strong hover:text-ink-primary'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 shrink-0 ${
                saved ? 'fill-laterite text-laterite' : ''
              }`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
        )}
      </figcaption>
    </figure>
  );
};
