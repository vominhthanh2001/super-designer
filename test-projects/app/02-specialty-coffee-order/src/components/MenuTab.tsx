import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowDownRight, Plus, RefreshCw, RotateCcw, Search, X } from 'lucide-react';
import {
  type BranchInfo,
  type DrinkCategory,
  type DrinkItem,
  SIGNATURE_DRINKS,
  formatUsd,
} from '../data/coffeeData';
import { CoffeeArtwork } from './CoffeeArtwork';
import { Button, type ButtonActionState } from './ui/Button';
import { RevealRegion } from './ui/RevealRegion';
import { SegmentedTabs, type SegmentedTabItem } from './ui/SegmentedTabs';

interface MenuTabProps {
  branch: BranchInfo;
  isLoadingBranch: boolean;
  hasLoadError: boolean;
  onRetryLoad: () => void;
  onSelectDrink: (drink: DrinkItem) => void;
  onQuickAddDrink: (drink: DrinkItem) => void;
}

const CATEGORY_TABS: SegmentedTabItem<DrinkCategory>[] = [
  { value: 'all', label: 'All' },
  { value: 'espresso', label: 'Espresso' },
  { value: 'cold-brew', label: 'Cold Brew' },
  { value: 'tea', label: 'Tea' },
];

export const MenuTab: React.FC<MenuTabProps> = ({
  branch,
  isLoadingBranch,
  hasLoadError,
  onRetryLoad,
  onSelectDrink,
  onQuickAddDrink,
}) => {
  const [category, setCategory] = useState<DrinkCategory>('all');
  const [query, setQuery] = useState('');
  const [quickAddMap, setQuickAddMap] = useState<Record<string, ButtonActionState>>({});
  const [usualState, setUsualState] = useState<ButtonActionState>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const featuredDrink =
    SIGNATURE_DRINKS.find((d) => d.id === 'citrus-honey-cold-brew') ?? SIGNATURE_DRINKS[0];
  const usualDrink =
    SIGNATURE_DRINKS.find((d) => d.id === 'salted-cream-latte') ?? SIGNATURE_DRINKS[0];

  const filteredDrinks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return SIGNATURE_DRINKS.filter((drink) => {
      const matchCat = category === 'all' || drink.category === category;
      if (!matchCat) return false;
      if (!normalized) return true;
      return (
        drink.name.toLowerCase().includes(normalized) ||
        drink.tasteLine.toLowerCase().includes(normalized) ||
        drink.originSummary.toLowerCase().includes(normalized)
      );
    });
  }, [category, query]);

  const resetFilters = () => {
    setCategory('all');
    setQuery('');
  };

  const triggerQuickAdd = (drink: DrinkItem) => {
    if (drink.availabilityTone === 'sold-out') return;
    if (quickAddMap[drink.id] && quickAddMap[drink.id] !== 'idle') return;
    onQuickAddDrink(drink);
    setQuickAddMap((prev) => ({ ...prev, [drink.id]: 'success' }));
    const id = window.setTimeout(() => {
      setQuickAddMap((prev) => {
        const next = { ...prev };
        delete next[drink.id];
        return next;
      });
    }, 1000);
    timersRef.current.push(id);
  };

  const triggerUsualReorder = () => {
    if (usualState !== 'idle') return;
    onQuickAddDrink(usualDrink);
    setUsualState('success');
    const id = window.setTimeout(() => setUsualState('idle'), 1100);
    timersRef.current.push(id);
  };

  return (
    <div className="space-y-4">
      {/* Tier 1 Showcase Hero: full-width single-line eyebrow + balanced editorial spread + framed roastery plate */}
      <section
        aria-label="Morning feature"
        className="rounded-card bg-[#F2ECE1] border border-line-strong shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] px-4 pt-3.5 pb-4 space-y-3 overflow-x-clip"
      >
        <RevealRegion
          direction="from-top"
          className="flex items-center gap-2 pb-2.5 border-b border-line"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
          <span className="text-[11.5px] sm:text-[12px] font-medium text-accent tracking-[0.01em] leading-[1.35] whitespace-nowrap tabular-nums">
            Roasted this morning · Ready in {branch.waitLabel}
          </span>
        </RevealRegion>

        <div className="flex items-center justify-between gap-3.5">
          <RevealRegion direction="from-left" delayMs={25} className="min-w-0 flex-1 space-y-1.5">
            <h1 className="font-display-editorial text-[20px] sm:text-[22px] font-medium text-ink leading-[1.2]">
              Bright citrus &amp; honey, ready at the bar
            </h1>
            <p className="text-[12.5px] sm:text-[13px] text-ink-secondary leading-[1.48]">
              18-hour washed cold brew with dried orange peel and wildflower honey — crisp, clean
              finish.
            </p>
          </RevealRegion>

          <RevealRegion
            direction="from-right"
            delayMs={45}
            className="w-[96px] sm:w-[104px] shrink-0 aspect-[5/6] rounded-2xl overflow-hidden border border-line-strong bg-[#EAE0CF] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
          >
            <CoffeeArtwork vessel={featuredDrink.artwork} framed="hero" />
          </RevealRegion>
        </div>

        <RevealRegion direction="from-left" delayMs={60} className="flex items-center gap-2 pt-0.5">
          <Button
            variant="primary"
            size="sm"
            className="tabular-nums px-4"
            onClick={() => onSelectDrink(featuredDrink)}
          >
            Order · {formatUsd(featuredDrink.basePrice)}
          </Button>
          <a
            href="#signature-menu"
            className="h-11 min-h-[44px] px-3 py-1.5 rounded-xl inline-flex items-center gap-1 text-[13px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-hover/80 leading-[1.4] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 shrink-0"
          >
            <span>Browse menu</span>
            <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </a>
        </RevealRegion>
      </section>

      {/* Everyday 1-Tap Quick Reorder Strip (Tier 2 Functional: instant mount) */}
      <section
        aria-label="Quick reorder your usual"
        className="rounded-card bg-surface-elevated border border-line px-3.5 py-3 flex items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.09em] text-accent leading-[1.4]">
            YOUR USUAL
          </span>
          <p className="text-[14px] font-semibold text-ink leading-[1.4] truncate mt-0.5">
            {usualDrink.name} · Less ice
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          actionState={usualState}
          leadingIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />}
          onClick={triggerUsualReorder}
          className="shrink-0"
        >
          Reorder
        </Button>
      </section>

      {/* Tier 2 Functional Controls: instant mount, zero sliding reveals */}
      <div className="space-y-2.5">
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
            placeholder="Search lattes, cold brew, matcha..."
            aria-label="Search drinks"
            className={`w-full h-11 min-h-[44px] pl-10 ${
              query ? 'pr-11' : 'pr-3.5'
            } rounded-xl bg-surface-elevated border border-line-strong text-base text-ink placeholder:text-ink-tertiary leading-[1.4] focus:outline-none focus:ring-2 focus:ring-accent/35 focus:border-accent`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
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
          ariaLabel="Drink categories"
        />
      </div>

      {/* Signature Everyday Menu List (Tier 2 Functional: 3-cue horizontal cards, instant filter) */}
      <section id="signature-menu" aria-label="Today's menu" className="space-y-3 pt-1">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h2 className="font-display-editorial text-[18px] font-medium text-ink">
            Today&apos;s menu
          </h2>
          <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
            {filteredDrinks.length} {filteredDrinks.length === 1 ? 'drink' : 'drinks'}
          </span>
        </div>

        {hasLoadError ? (
          <div
            role="alert"
            className="rounded-card bg-error-surface border border-error-border p-5 text-center space-y-3"
          >
            <AlertCircle className="h-5 w-5 text-error-ink mx-auto" strokeWidth={1.55} />
            <p className="text-[14px] text-error-ink leading-[1.5]">
              Couldn&apos;t load the menu for {branch.name}. Your bag is saved.
            </p>
            <Button
              variant="danger"
              size="sm"
              leadingIcon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />}
              onClick={onRetryLoad}
            >
              Try again
            </Button>
          </div>
        ) : isLoadingBranch ? (
          <div className="space-y-2.5" aria-busy="true" aria-label="Updating bar menu">
            {[0, 1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="rounded-card bg-surface-elevated border border-line p-3 flex items-center gap-3"
              >
                <div className="w-[78px] h-[78px] shrink-0 rounded-xl skeleton-shimmer" />
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                  <div className="h-3.5 w-11/12 rounded skeleton-shimmer" />
                  <div className="h-4 w-20 rounded skeleton-shimmer" />
                </div>
                <div className="h-11 w-11 shrink-0 rounded-xl skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : filteredDrinks.length === 0 ? (
          <div className="rounded-card bg-surface-elevated border border-line p-6 text-center space-y-3">
            <p className="font-display-editorial text-[17px] font-medium text-ink">
              No matching drinks
            </p>
            <p className="text-[13px] text-ink-secondary leading-[1.5]">
              Nothing matched &ldquo;{query.trim() || 'this category'}&rdquo;. Browse the full bar
              menu instead.
            </p>
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              Show all drinks
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredDrinks.map((drink) => {
              const isSoldOut = drink.availabilityTone === 'sold-out';
              const quickState = quickAddMap[drink.id] ?? 'idle';

              return (
                <article
                  key={drink.id}
                  className={[
                    'rounded-card bg-surface-elevated border border-line p-3 flex items-center gap-3 transition-colors duration-150',
                    isSoldOut ? 'opacity-70' : 'hover:border-line-strong',
                  ].join(' ')}
                >
                  {/* Tap-to-customize area (artwork + <= 3 human cues) */}
                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => onSelectDrink(drink)}
                    className={[
                      'group flex-1 min-w-0 flex items-center gap-3 text-left rounded-xl',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                      isSoldOut ? 'cursor-not-allowed' : 'cursor-pointer',
                    ].join(' ')}
                  >
                    <div className="w-[78px] h-[78px] shrink-0 aspect-square rounded-xl overflow-hidden border border-line bg-[#ECE3D4]">
                      <div
                        className={`w-full h-full ed-media-zoom ${
                          isSoldOut ? 'opacity-75' : 'group-hover:scale-[1.04]'
                        }`}
                      >
                        <CoffeeArtwork vessel={drink.artwork} />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      {/* Cue 1: Drink name */}
                      <h3 className="text-[15px] font-semibold text-ink leading-[1.35] group-hover:text-accent transition-colors duration-150 truncate">
                        {drink.name}
                      </h3>

                      {/* Cue 2: Plain everyday flavor note */}
                      <p className="text-[12.5px] text-ink-secondary leading-[1.45] line-clamp-1">
                        {drink.tasteLine}
                      </p>

                      {/* Cue 3: Price + quiet harmonized availability note */}
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="font-mono text-[14px] font-semibold text-ink tabular-nums leading-[1.4]">
                          {formatUsd(drink.basePrice)}
                        </span>
                        {drink.availabilityLabel && (
                          <span
                            className={[
                              'text-[11.5px] leading-[1.4] truncate',
                              drink.availabilityTone === 'limited' ||
                              drink.availabilityTone === 'popular'
                                ? 'font-medium text-accent'
                                : 'text-ink-tertiary line-through',
                            ].join(' ')}
                          >
                            · {drink.availabilityLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Non-overlapping sibling quick-add button */}
                  {isSoldOut ? (
                    <span className="shrink-0 px-2.5 py-1.5 rounded-xl bg-surface-muted border border-line text-[11.5px] font-medium text-ink-tertiary leading-[1.4]">
                      Tomorrow
                    </span>
                  ) : (
                    <Button
                      variant="secondary"
                      size="icon"
                      actionState={quickState}
                      leadingIcon={<Plus className="h-4 w-4 text-accent" strokeWidth={1.8} />}
                      aria-label={`Quick add ${drink.name}`}
                      onClick={() => triggerQuickAdd(drink)}
                      className="shrink-0"
                    />
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
