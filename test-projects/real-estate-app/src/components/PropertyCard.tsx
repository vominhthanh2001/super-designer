import { useRef, useState } from 'react';
import { Heart, Scale, BedDouble, Bath, Maximize2, Compass, ArrowUpRight } from 'lucide-react';
import type { Property } from '../data/properties';
import { formatArea, formatTy, formatUnitPrice } from '../utils/format';
import { CurtainImage, StatusBadge, type StatusTone } from './ui';

export interface PropertyCardProps {
  property: Property;
  highlighted: boolean;
  saved: boolean;
  compared: boolean;
  compareFull: boolean;
  eager?: boolean;
  onHover: (id: string | null) => void;
  onInspect: (property: Property) => void;
  onToggleSave: (property: Property) => void;
  onToggleCompare: (property: Property) => void;
}

export function saleStatusTone(status: Property['status']): StatusTone {
  if (status === 'featured') return 'accent';
  if (status === 'reserved') return 'stone';
  if (status === 'sold') return 'neutral';
  return 'ok';
}

export function PropertyCard({
  property,
  highlighted,
  saved,
  compared,
  compareFull,
  eager = false,
  onHover,
  onInspect,
  onToggleSave,
  onToggleCompare,
}: PropertyCardProps) {
  const isSold = property.status === 'sold';
  const [slideIdx, setSlideIdx] = useState(0);
  const [popCount, setPopCount] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== slideIdx) setSlideIdx(Math.max(0, Math.min(property.images.length - 1, idx)));
  };

  return (
    <article
      id={`card-${property.id}`}
      onMouseEnter={() => onHover(property.id)}
      onMouseLeave={() => onHover(null)}
      className={[
        'group relative flex h-full flex-col rounded-card bg-surface border overflow-hidden transition-colors duration-150',
        highlighted ? 'border-forest ring-1 ring-forest' : 'border-hairline hover:border-hairline-strong',
        isSold ? 'opacity-90' : '',
      ].join(' ')}
    >
      {/* #18 Scroll-Snap Card Photo Carousel + #10 Clip-Path Curtain Unveil */}
      <div
        className="relative aspect-[16/10] sm:aspect-[4/3] w-full bg-sunken overflow-hidden cursor-pointer"
        onClick={() => onInspect(property)}
      >
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="flex h-full w-full overflow-x-auto snap-x snap-mandatory touch-pan-x overscroll-x-contain no-scrollbar"
        >
          {property.images.map((src, idx) => (
            <div key={src + idx} className="h-full w-full shrink-0 snap-center">
              {idx === 0 ? (
                <CurtainImage
                  eager={eager}
                  src={src}
                  alt={property.imageAlts[idx] ?? property.title}
                  className={[
                    'h-full w-full object-cover transition-transform duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isSold ? 'grayscale-[35%]' : 'group-hover:scale-[1.045]',
                  ].join(' ')}
                />
              ) : (
                <img
                  src={src}
                  alt={property.imageAlts[idx] ?? property.title}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover ${isSold ? 'grayscale-[35%]' : ''}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Max 1 semantic status pill */}
        <div className="pointer-events-none absolute top-2.5 left-2.5">
          <StatusBadge tone={saleStatusTone(property.status)} label={property.statusLabel} />
        </div>

        {/* #37 Saved-Favorite Heart Micro-Scale Pop (44px touch safe) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPopCount((c) => c + 1);
            onToggleSave(property);
          }}
          aria-label={saved ? `Bỏ lưu ${property.project}` : `Lưu ${property.project}`}
          aria-pressed={saved}
          className={[
            'absolute top-1.5 right-1.5 inline-flex items-center justify-center rounded-full min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] touch-manipulation',
            'transition-colors duration-150',
            saved ? 'bg-surface text-terracotta shadow-pin' : 'bg-surface/90 text-ink hover:bg-surface shadow-pin',
          ].join(' ')}
        >
          <Heart
            key={popCount}
            className={`h-4 w-4 ${popCount > 0 ? 'anim-heart-pop' : ''}`}
            fill={saved ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>

        <span className="pointer-events-none absolute bottom-2 left-2.5 rounded-[5px] bg-ink/85 px-2 py-1 font-mono text-[11px] font-medium text-white tabular-nums leading-[1.3]">
          {property.code}
        </span>

        {/* Non-interactive carousel dots (idle) + clean in-frame click cue (hover/focus) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-full bg-ink/55 px-1.5 py-1 transition-opacity duration-200 group-hover:opacity-0 group-focus-within:opacity-0"
        >
          {property.images.map((_, i) => (
            <span
              key={i}
              className={[
                'h-1.5 rounded-full transition-opacity duration-150',
                i === slideIdx ? 'w-3 bg-white opacity-100' : 'w-1.5 bg-white opacity-55',
              ].join(' ')}
            />
          ))}
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2.5 hidden sm:inline-flex items-center gap-1 rounded-[5px] bg-surface/95 border border-hairline px-2 py-1 text-[11px] font-medium text-ink shadow-pin opacity-0 translate-y-1 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 leading-[1.3]"
        >
          Xem chi tiết
          <ArrowUpRight className="h-3 w-3 text-forest" aria-hidden="true" />
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-lg font-bold tracking-tight text-ink tabular-nums leading-[1.25]">
            {formatTy(property.priceBillion)}
          </span>
          <span className="font-mono text-xs text-ink-secondary tabular-nums leading-[1.4]">
            {formatUnitPrice(property.pricePerSqm)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onInspect(property)}
          className="mt-1 py-1 text-left text-sm font-semibold text-ink hover:text-forest transition-colors leading-[1.45] min-h-[44px] sm:min-h-[3.2em] flex items-start w-full"
        >
          <span className="line-clamp-2">{property.title}</span>
        </button>

        <p className="mt-1 text-xs text-ink-muted leading-[1.4] truncate">
          {property.district}, {property.cityLabel} · {property.type}
        </p>

        <dl className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary tabular-nums">
          <div className="inline-flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            <dt className="sr-only">Diện tích</dt>
            <dd>{formatArea(property.areaSqm)}</dd>
          </div>
          <div className="inline-flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            <dt className="sr-only">Phòng ngủ</dt>
            <dd>{property.bedrooms === 0 ? (property.type === 'Đất nền' ? 'Đất nền' : 'Studio') : `${property.bedrooms} PN`}</dd>
          </div>
          {property.bathrooms > 0 ? (
            <div className="inline-flex items-center gap-1">
              <Bath className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              <dt className="sr-only">Phòng tắm</dt>
              <dd>{property.bathrooms} WC</dd>
            </div>
          ) : null}
          <div className="inline-flex items-center gap-1">
            <Compass className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            <dt className="sr-only">Hướng</dt>
            <dd>{property.direction}</dd>
          </div>
        </dl>

        <div className="mt-auto pt-3">
          <div className="pt-3 flex items-center justify-between gap-2 border-t border-hairline">
            <span className="text-xs text-ink-secondary truncate">{property.legal}</span>
            <button
              type="button"
              disabled={!compared && compareFull}
              onClick={() => onToggleCompare(property)}
              aria-pressed={compared}
              className={[
                'inline-flex items-center gap-1.5 rounded-[6px] px-2.5 h-11 sm:h-8 py-1 text-xs font-medium leading-[1.4] whitespace-nowrap touch-manipulation',
                'border transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed',
                compared
                  ? 'bg-forest-soft border-forest-border text-forest'
                  : 'bg-surface border-hairline text-ink-secondary hover:border-hairline-strong hover:text-ink',
              ].join(' ')}
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              {compared ? 'Đã chọn' : 'So sánh'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
