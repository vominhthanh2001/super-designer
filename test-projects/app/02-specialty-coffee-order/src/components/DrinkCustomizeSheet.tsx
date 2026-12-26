import React, { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  type CartItem,
  type DrinkItem,
  MILK_OPTIONS,
  type MilkOptionId,
  type OptionChoice,
  SIZE_OPTIONS,
  type SizeOptionId,
  SUGAR_OPTIONS,
  type SugarOptionId,
  TEMP_OPTIONS,
  type TempOptionId,
  formatUsd,
} from '../data/coffeeData';
import { CoffeeArtwork } from './CoffeeArtwork';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

interface DrinkCustomizeSheetProps {
  drink: DrinkItem | null;
  preferredSugar: SugarOptionId;
  onClose: () => void;
  onAddToCart: (item: CartItem, triggerEl?: HTMLElement | null) => void;
}

function OptionGroup<T extends string>({
  title,
  options,
  value,
  onChange,
  columns = 3,
}: {
  title: string;
  options: OptionChoice<T>[];
  value: T;
  onChange: (val: T) => void;
  columns?: 2 | 3;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
        {title}
      </legend>
      <div className={`grid gap-2 ${columns === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {options.map((opt) => {
          const selected = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(opt.id)}
              className={[
                'min-h-[44px] px-2.5 py-2 rounded-xl border text-center leading-[1.4] transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                selected
                  ? 'bg-accent-soft border-accent text-ink font-medium'
                  : 'bg-surface-elevated border-line text-ink-secondary hover:border-line-strong hover:text-ink',
              ].join(' ')}
            >
              <span className="block text-[13px] leading-[1.4]">{opt.label}</span>
              {opt.extraPrice > 0 && (
                <span className="block font-mono text-[11px] text-accent tabular-nums mt-0.5 leading-[1.35]">
                  +{formatUsd(opt.extraPrice)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export const DrinkCustomizeSheet: React.FC<DrinkCustomizeSheetProps> = ({
  drink,
  preferredSugar,
  onClose,
  onAddToCart,
}) => {
  const displayDrink = useRetainedValue(drink);
  const [size, setSize] = useState<SizeOptionId>('S');
  const [temp, setTemp] = useState<TempOptionId>('less-ice');
  const [sugar, setSugar] = useState<SugarOptionId>(preferredSugar);
  const [milk, setMilk] = useState<MilkOptionId>('fresh');
  const [quantity, setQuantity] = useState(1);
  const [addState, setAddState] = useState<ButtonActionState>('idle');

  useEffect(() => {
    if (drink) {
      setSize(drink.defaultSize);
      setTemp(drink.defaultTemp);
      setSugar(drink.defaultSugar === '0' ? '0' : preferredSugar);
      setMilk(drink.defaultMilk);
      setQuantity(1);
      setAddState('idle');
    }
  }, [drink, preferredSugar]);

  if (!displayDrink) return null;

  const sizeExtra = SIZE_OPTIONS.find((s) => s.id === size)?.extraPrice ?? 0;
  const milkExtra = displayDrink.supportsMilk
    ? (MILK_OPTIONS.find((m) => m.id === milk)?.extraPrice ?? 0)
    : 0;
  const unitPrice = displayDrink.basePrice + sizeExtra + milkExtra;
  const totalPrice = unitPrice * quantity;

  const handleConfirm = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (addState !== 'idle') return;
    const triggerEl = event.currentTarget;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const commitDelay = reducedMotion ? 0 : 180;
    const closeDelay = reducedMotion ? 0 : 320;

    setAddState('loading');
    window.setTimeout(() => {
      const milkKey = displayDrink.supportsMilk ? milk : 'none';
      onAddToCart(
        {
          key: `${displayDrink.id}|${size}|${temp}|${sugar}|${milkKey}`,
          drinkId: displayDrink.id,
          drinkName: displayDrink.name,
          artwork: displayDrink.artwork,
          size,
          temp,
          sugar,
          milk: displayDrink.supportsMilk ? milk : null,
          unitPrice,
          quantity,
        },
        triggerEl
      );
      setAddState('success');
      window.setTimeout(() => {
        onClose();
      }, closeDelay);
    }, commitDelay);
  };

  return (
    <OverlaySurface
      open={Boolean(drink)}
      onClose={onClose}
      title={displayDrink.name}
      subtitle={displayDrink.tasteLine}
      footer={
        <div className="flex items-center gap-3">
          <div
            className="h-11 inline-flex items-center rounded-xl bg-canvas ring-1 ring-inset ring-line-strong shrink-0"
            aria-label="Cup quantity"
          >
            <Button
              variant="ghost"
              size="icon"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              <Minus className="h-4 w-4" strokeWidth={1.6} />
            </Button>
            <span className="w-8 text-center font-mono text-[15px] font-medium text-ink tabular-nums">
              {quantity}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Increase quantity"
              disabled={quantity >= 10}
              onClick={() => setQuantity((q) => Math.min(10, q + 1))}
            >
              <Plus className="h-4 w-4" strokeWidth={1.6} />
            </Button>
          </div>

          <Button
            variant="primary"
            fullWidth
            actionState={addState}
            leadingIcon={<Plus className="h-4 w-4" strokeWidth={1.7} />}
            onClick={handleConfirm}
          >
            <span className="tabular-nums">Add to bag · {formatUsd(totalPrice)}</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Compact visual header */}
        <div className="flex items-center gap-3.5 p-3 rounded-xl bg-surface-elevated border border-line">
          <div className="w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-line">
            <CoffeeArtwork vessel={displayDrink.artwork} />
          </div>
          <div className="min-w-0 space-y-1">
            <p className="text-[13px] font-medium text-ink leading-[1.45]">
              {displayDrink.originSummary}
            </p>
            <p className="font-mono text-[13px] font-semibold text-accent tabular-nums">
              From {formatUsd(displayDrink.basePrice)} · Earns +1 bean
            </p>
          </div>
        </div>

        <OptionGroup
          title="Size"
          options={SIZE_OPTIONS}
          value={size}
          onChange={setSize}
          columns={3}
        />

        <OptionGroup
          title="Temperature &amp; Ice"
          options={TEMP_OPTIONS}
          value={temp}
          onChange={setTemp}
          columns={3}
        />

        <OptionGroup
          title="Sweetness"
          options={SUGAR_OPTIONS}
          value={sugar}
          onChange={setSugar}
          columns={3}
        />

        {displayDrink.supportsMilk && (
          <OptionGroup
            title="Milk"
            options={MILK_OPTIONS}
            value={milk}
            onChange={setMilk}
            columns={2}
          />
        )}

        {/* Progressive disclosure: bean origin & tasting craft */}
        <div className="rounded-xl bg-surface-elevated border border-line px-3.5 py-1">
          <Collapsible title="Origin &amp; tasting notes" meta="About this roast lot" indent>
            <p className="text-[13px] text-ink-secondary leading-[1.55]">
              {displayDrink.storyNote}
            </p>
          </Collapsible>
        </div>
      </div>
    </OverlaySurface>
  );
};
