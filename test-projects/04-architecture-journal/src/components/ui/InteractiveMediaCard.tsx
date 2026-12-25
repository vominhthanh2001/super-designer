import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface InteractiveMediaCardProps {
  src: string;
  alt: string;
  aspect: '3/2' | '3/4';
  plateNumber: string;
  title: string;
  subtitle?: string;
  coordinates?: string;
  onInspect: () => void;
  priority?: boolean;
  className?: string;
}

export const InteractiveMediaCard: React.FC<InteractiveMediaCardProps> = ({
  src,
  alt,
  aspect,
  plateNumber,
  title,
  subtitle,
  coordinates,
  onInspect,
  priority = false,
  className = '',
}) => {
  const aspectClass = aspect === '3/2' ? 'aspect-[3/2]' : 'aspect-[3/4]';

  return (
    <figure className={`m-0 ${className}`}>
      <button
        type="button"
        onClick={onInspect}
        aria-label={`Phóng lớn ${plateNumber}: ${title}`}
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
              <span>Phóng lớn bản ảnh</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </span>
          </div>
        </div>

        <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-t border-hairline pt-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="folio-label text-laterite font-medium">
                {plateNumber}
              </span>
              <span className="text-sm font-medium leading-[1.45] text-ink-primary group-hover:text-laterite transition-colors duration-150">
                {title}
              </span>
            </div>
            {subtitle && (
              <p className="mt-1 text-xs leading-[1.55] text-ink-secondary">
                {subtitle}
              </p>
            )}
          </div>

          <div className="shrink-0 text-right">
            {coordinates && (
              <span className="hidden sm:block tabular-mono text-[11px] leading-[1.4] text-ink-muted">
                {coordinates}
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 text-xs font-medium leading-[1.4] text-ink-secondary group-hover:text-laterite transition-colors duration-150 sm:mt-0.5">
              <span>Chi tiết</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
            </span>
          </div>
        </figcaption>
      </button>
    </figure>
  );
};
