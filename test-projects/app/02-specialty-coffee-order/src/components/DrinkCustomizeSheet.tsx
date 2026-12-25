import React, { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  type CartItem,
  type DrinkItem,
  ICE_OPTIONS,
  type IceOptionId,
  MILK_OPTIONS,
  type MilkOptionId,
  type OptionChoice,
  SIZE_OPTIONS,
  type SizeOptionId,
  SUGAR_OPTIONS,
  type SugarOptionId,
  formatVnd,
} from '../data/coffeeData';
import { CoffeeArtwork } from './CoffeeArtwork';
import { Button, type ButtonActionState } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

interface DrinkCustomizeSheetProps {
  drink: DrinkItem | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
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
              <span className="block text-[13px]">{opt.label}</span>
              {opt.extraPrice > 0 && (
                <span className="block font-mono text-[11px] text-accent tabular-nums mt-0.5">
                  +{formatVnd(opt.extraPrice)}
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
  onClose,
  onAddToCart,
}) => {
  const displayDrink = useRetainedValue(drink);
  const [size, setSize] = useState<SizeOptionId>('S');
  const [ice, setIce] = useState<IceOptionId>('regular');
  const [sugar, setSugar] = useState<SugarOptionId>('30');
  const [milk, setMilk] = useState<MilkOptionId>('fresh');
  const [quantity, setQuantity] = useState(1);
  const [addState, setAddState] = useState<ButtonActionState>('idle');

  useEffect(() => {
    if (drink) {
      setSize(drink.defaultSize);
      setIce(drink.defaultIce);
      setSugar(drink.defaultSugar);
      setMilk(drink.defaultMilk);
      setQuantity(1);
      setAddState('idle');
    }
  }, [drink]);

  if (!displayDrink) return null;

  const sizeExtra = SIZE_OPTIONS.find((s) => s.id === size)?.extraPrice ?? 0;
  const milkExtra = displayDrink.supportsMilk
    ? (MILK_OPTIONS.find((m) => m.id === milk)?.extraPrice ?? 0)
    : 0;
  const unitPrice = displayDrink.basePrice + sizeExtra + milkExtra;
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    if (addState !== 'idle') return;
    setAddState('loading');
    window.setTimeout(() => {
      const milkKey = displayDrink.supportsMilk ? milk : 'none';
      onAddToCart({
        key: `${displayDrink.id}|${size}|${ice}|${sugar}|${milkKey}`,
        drinkId: displayDrink.id,
        drinkName: displayDrink.name,
        artwork: displayDrink.artwork,
        size,
        ice,
        sugar,
        milk: displayDrink.supportsMilk ? milk : null,
        unitPrice,
        quantity,
      });
      setAddState('success');
      window.setTimeout(() => {
        onClose();
      }, 420);
    }, 240);
  };

  return (
    <OverlaySurface
      open={Boolean(drink)}
      onClose={onClose}
      title={displayDrink.name}
      subtitle={displayDrink.originNote}
      footer={
        <div className="flex items-center gap-3">
          <div
            className="h-11 inline-flex items-center rounded-xl bg-canvas ring-1 ring-inset ring-line-strong shrink-0"
            aria-label="Số lượng"
          >
            <Button
              variant="ghost"
              size="icon"
              aria-label="Giảm số lượng"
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
              aria-label="Tăng số lượng"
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
            <span className="tabular-nums">Thêm vào giỏ · {formatVnd(totalPrice)}</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-3.5 p-3 rounded-xl bg-surface-elevated border border-line">
          <div className="w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-line">
            <CoffeeArtwork vessel={displayDrink.artwork} />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-ink leading-[1.45]">
              {displayDrink.subtitle}
            </p>
            <p className="text-[12px] text-ink-secondary leading-[1.5] mt-1">
              {displayDrink.tastingNotes}
            </p>
          </div>
        </div>

        <OptionGroup
          title="Cỡ ly"
          options={SIZE_OPTIONS}
          value={size}
          onChange={setSize}
          columns={3}
        />

        <OptionGroup
          title="Độ đá"
          options={ICE_OPTIONS}
          value={ice}
          onChange={setIce}
          columns={3}
        />

        <OptionGroup
          title="Mức đường"
          options={SUGAR_OPTIONS}
          value={sugar}
          onChange={setSugar}
          columns={3}
        />

        {displayDrink.supportsMilk && (
          <OptionGroup
            title="Loại sữa"
            options={MILK_OPTIONS}
            value={milk}
            onChange={setMilk}
            columns={2}
          />
        )}
      </div>
    </OverlaySurface>
  );
};
