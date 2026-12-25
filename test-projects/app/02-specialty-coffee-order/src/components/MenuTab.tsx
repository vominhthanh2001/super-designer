import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowDownRight, RefreshCw, Search, X } from 'lucide-react';
import {
  type AvailabilityTone,
  type DrinkCategory,
  type DrinkItem,
  SIGNATURE_DRINKS,
  formatVnd,
} from '../data/coffeeData';
import { CoffeeArtwork } from './CoffeeArtwork';
import { Button } from './ui/Button';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealItem, RevealRegion } from './ui/RevealRegion';
import { SegmentedTabs, type SegmentedTabItem } from './ui/SegmentedTabs';

interface MenuTabProps {
  isLoadingBranch: boolean;
  hasLoadError: boolean;
  onRetryLoad: () => void;
  onSelectDrink: (drink: DrinkItem) => void;
}

const CATEGORY_TABS: SegmentedTabItem<DrinkCategory>[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'cold-brew', label: 'Ủ lạnh' },
  { value: 'espresso', label: 'Espresso' },
  { value: 'tea-milk', label: 'Trà & Sữa' },
];

function availabilityPillClass(tone: AvailabilityTone): string {
  if (tone === 'limited') {
    return 'bg-accent-soft text-accent border border-accent-border';
  }
  if (tone === 'sold-out') {
    return 'bg-surface-muted text-ink-tertiary border border-line line-through';
  }
  return 'bg-surface-muted text-ink-secondary border border-line';
}

export const MenuTab: React.FC<MenuTabProps> = ({
  isLoadingBranch,
  hasLoadError,
  onRetryLoad,
  onSelectDrink,
}) => {
  const [category, setCategory] = useState<DrinkCategory>('all');
  const [query, setQuery] = useState('');

  const featuredDrink = SIGNATURE_DRINKS.find((d) => d.id === 'v60-arabica') ?? SIGNATURE_DRINKS[0];

  const filteredDrinks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return SIGNATURE_DRINKS.filter((drink) => {
      const matchCat = category === 'all' || drink.category === category;
      if (!matchCat) return false;
      if (!normalized) return true;
      return (
        drink.name.toLowerCase().includes(normalized) ||
        drink.subtitle.toLowerCase().includes(normalized) ||
        drink.originNote.toLowerCase().includes(normalized)
      );
    });
  }, [category, query]);

  const resetFilters = () => {
    setCategory('all');
    setQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Tier 1 Showcase Hero: opposing editorial copy (from-left) + featured vessel plate (from-right) */}
      <section
        aria-label="Giới thiệu mùa vụ"
        className="rounded-card bg-surface-muted border border-line px-4 sm:px-5 py-5 space-y-4 overflow-x-clip"
      >
        <div className="flex items-start justify-between gap-3.5">
          <RevealRegion direction="from-left" className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-accent font-medium">
                Mùa vụ · Lô Cầu Đất 04
              </span>
              <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
                1.580m · 86.5đ
              </span>
            </div>

            <h1 className="font-display-vi text-[clamp(1.25rem,4.8vw,1.375rem)] font-medium text-ink">
              Cầu Đất Mùa Thu Hoạch · Arabica Sơ Chế Ướt
            </h1>
          </RevealRegion>

          <RevealRegion
            direction="from-right"
            delayMs={60}
            className="w-[78px] shrink-0 aspect-square rounded-xl overflow-hidden border border-line bg-[#F3EEE5]"
          >
            <CoffeeArtwork vessel="v60-carafe" />
          </RevealRegion>
        </div>

        <RevealRegion direction="from-left" delayMs={40} className="space-y-3.5">
          <p className="text-[13px] text-ink-secondary leading-[1.6]">
            Hương cam vàng chín, hoa cà phê trắng, hậu ngọt mía non. Rang mẻ nhỏ mỗi sáng cho pha
            giấy lọc và ủ lạnh 18 giờ.
          </p>

          <div className="flex items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              className="tabular-nums"
              onClick={() => onSelectDrink(featuredDrink)}
            >
              Đặt thử V60 · {formatVnd(featuredDrink.basePrice)}
            </Button>
            <a
              href="#signature-menu"
              className="h-11 min-h-[44px] px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-hover leading-[1.4] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 shrink-0"
            >
              <span>Thực đơn</span>
              <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </a>
          </div>
        </RevealRegion>
      </section>

      {/* Tier 2 Functional Controls: instant mount, zero sliding reveal */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm món, vùng hạt, kiểu pha..."
            aria-label="Tìm kiếm thức uống"
            className="w-full h-11 min-h-[44px] pl-10 pr-11 rounded-xl bg-surface-elevated border border-line-strong text-base text-ink placeholder:text-ink-tertiary leading-[1.4] focus:outline-none focus:ring-2 focus:ring-accent/35 focus:border-accent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-0 top-0 h-11 w-11 min-h-[44px] min-w-[44px] rounded-xl inline-flex items-center justify-center text-ink-secondary hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
          )}
        </div>

        <SegmentedTabs
          items={CATEGORY_TABS}
          value={category}
          onChange={setCategory}
          ariaLabel="Danh mục đồ uống"
        />
      </div>

      {/* Signature Menu Section */}
      <section id="signature-menu" aria-label="Danh sách món đặc trưng" className="space-y-3.5">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h2 className="font-display-vi text-[18px] font-medium text-ink">Món đặc trưng</h2>
          <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
            {filteredDrinks.length} / {SIGNATURE_DRINKS.length} món
          </span>
        </div>

        {hasLoadError ? (
          <div
            role="alert"
            className="rounded-card bg-error-surface border border-error-border p-5 text-center space-y-3"
          >
            <AlertCircle className="h-5 w-5 text-error-ink mx-auto" strokeWidth={1.5} />
            <p className="text-[14px] text-error-ink leading-[1.5]">
              Không tải được thực đơn quầy. Vui lòng thử lại.
            </p>
            <Button
              variant="danger"
              size="sm"
              leadingIcon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />}
              onClick={onRetryLoad}
            >
              Tải lại thực đơn
            </Button>
          </div>
        ) : isLoadingBranch ? (
          <div className="grid grid-cols-2 gap-3" aria-busy="true" aria-label="Đang tải thực đơn quầy">
            {[0, 1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="rounded-card bg-surface-elevated border border-line overflow-hidden flex flex-col"
              >
                <div className="aspect-square w-full border-b border-line skeleton-shimmer" />
                <div className="p-3.5 flex flex-1 flex-col justify-between gap-2.5">
                  <div className="space-y-1.5">
                    <div className="h-[26px] w-24 rounded-full skeleton-shimmer" />
                    <div className="h-9 w-full rounded skeleton-shimmer" />
                    <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                  </div>
                  <div className="pt-2 border-t border-line flex items-center justify-between gap-2">
                    <div className="h-5 w-16 rounded skeleton-shimmer" />
                    <div className="h-4 w-12 rounded skeleton-shimmer" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredDrinks.length === 0 ? (
          <div className="rounded-card bg-surface-elevated border border-line p-6 text-center space-y-3">
            <p className="font-display-vi text-[17px] font-medium text-ink">
              Không tìm thấy món phù hợp
            </p>
            <p className="text-[13px] text-ink-secondary leading-[1.5]">
              Không có thức uống khớp với “{query.trim() || 'bộ lọc hiện tại'}”.
            </p>
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              Đặt lại bộ lọc
            </Button>
          </div>
        ) : (
          <div key={category} className="grid grid-cols-2 gap-3">
            {filteredDrinks.map((drink, index) => {
              const isSoldOut = drink.availabilityTone === 'sold-out';
              return (
                <RevealItem key={drink.id} index={index}>
                  <InteractiveMediaCard
                    media={<CoffeeArtwork vessel={drink.artwork} />}
                    cueLabel="Tùy chỉnh"
                    disabled={isSoldOut}
                    onSelect={() => onSelectDrink(drink)}
                    className="h-full"
                  >
                    <div className="flex flex-1 flex-col justify-between gap-2.5">
                      <div className="space-y-1.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-medium leading-[1.45] ${availabilityPillClass(
                            drink.availabilityTone
                          )}`}
                        >
                          {drink.availabilityLabel}
                        </span>
                        <h3 className="text-[14px] font-semibold text-ink leading-[1.38] group-hover:text-accent transition-colors duration-150">
                          {drink.name}
                        </h3>
                        <p className="text-[12px] text-ink-secondary leading-[1.45] line-clamp-2">
                          {drink.originNote}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-line flex items-center justify-between gap-1">
                        <span className="font-mono text-[14px] font-semibold text-ink tabular-nums">
                          {formatVnd(drink.basePrice)}
                        </span>
                        <span className="text-[11px] text-ink-secondary leading-[1.4]">
                          {isSoldOut ? 'Hẹn mai' : 'Từ cỡ Nhỏ'}
                        </span>
                      </div>
                    </div>
                  </InteractiveMediaCard>
                </RevealItem>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
