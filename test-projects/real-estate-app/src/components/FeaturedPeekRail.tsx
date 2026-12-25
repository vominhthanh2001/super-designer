import type { Property } from '../data/properties';
import { formatArea, formatTy } from '../utils/format';
import { StatusBadge } from './ui';
import { saleStatusTone } from './PropertyCard';

export interface FeaturedPeekRailProps {
  properties: Property[];
  onInspect: (property: Property) => void;
}

/**
 * Scroll #5: Asymmetric Peek Card Scroll-Snap Rail (82% card width showing next card peeking).
 * Displayed on compact viewports (< 1024px) where featured listings invite horizontal swipe.
 */
export function FeaturedPeekRail({ properties, onInspect }: FeaturedPeekRailProps) {
  const featured = properties.filter((p) => p.status === 'featured');
  if (featured.length < 2) return null;

  return (
    <section aria-label="Dự án nổi bật" className="lg:hidden space-y-2 pb-1">
      <div className="flex items-baseline justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-secondary">
          Đáng chú ý
        </h2>
        <span className="font-mono text-[11px] text-ink-muted tabular-nums">
          {featured.length} dự án
        </span>
      </div>

      <div className="peek-rail -mx-4 px-4 pb-1">
        {featured.map((prop) => (
          <div
            key={`peek-${prop.id}`}
            onClick={() => onInspect(prop)}
            className="peek-card rounded-card border border-hairline bg-surface overflow-hidden cursor-pointer flex items-stretch"
          >
            <img
              src={prop.images[0]}
              alt={prop.imageAlts[0] ?? prop.project}
              loading="eager"
              className="w-20 h-20 object-cover shrink-0 bg-sunken"
            />
            <div className="min-w-0 flex-1 px-2.5 py-2 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1.5">
                <span className="font-mono text-sm font-bold text-ink tabular-nums leading-[1.3]">
                  {formatTy(prop.priceBillion)}
                </span>
                <StatusBadge tone={saleStatusTone(prop.status)} label={prop.statusLabel} dot={false} />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspect(prop);
                }}
                className="text-left text-xs font-semibold text-ink hover:text-forest py-1 leading-[1.4] w-full"
              >
                <span className="block truncate">{prop.project}</span>
              </button>
              <span className="text-[11px] text-ink-muted font-mono tabular-nums truncate">
                {prop.district} · {formatArea(prop.areaSqm)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
