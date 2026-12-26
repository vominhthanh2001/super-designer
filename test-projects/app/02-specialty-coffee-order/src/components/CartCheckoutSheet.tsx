import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Gift,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  type BranchInfo,
  type CartItem,
  MILK_OPTIONS,
  type MemberReward,
  PICKUP_SLOTS,
  SIZE_OPTIONS,
  SUGAR_OPTIONS,
  TEMP_OPTIONS,
  formatUsd,
  optionLabel,
} from '../data/coffeeData';
import { CoffeeArtwork } from './CoffeeArtwork';
import { Button, type ButtonActionState } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

interface CartCheckoutSheetProps {
  open: boolean;
  isOffline: boolean;
  onClose: () => void;
  items: CartItem[];
  branch: BranchInfo;
  availableVouchers: MemberReward[];
  onUpdateQty: (key: string, delta: number) => void;
  onClearCart: () => void;
  onSubmitOrder: (payload: {
    pickupWindow: string;
    note: string;
    voucherId: string | null;
  }) => void;
}

export const CartCheckoutSheet: React.FC<CartCheckoutSheetProps> = ({
  open,
  isOffline,
  onClose,
  items,
  branch,
  availableVouchers,
  onUpdateQty,
  onClearCart,
  onSubmitOrder,
}) => {
  const [pickupSlotId, setPickupSlotId] = useState(PICKUP_SLOTS[0].id);
  const [selectedVoucherId, setSelectedVoucherId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [submitState, setSubmitState] = useState<ButtonActionState>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Retain last non-empty bag items while the sheet animates closed after submitting
  const retainedNonEmptyItems = useRetainedValue(items.length > 0 ? items : null);
  const displayItems = open ? items : (retainedNonEmptyItems ?? items);

  useEffect(() => {
    if (open) {
      setSubmitState('idle');
      setSubmitError(null);
      if (selectedVoucherId && !availableVouchers.some((v) => v.id === selectedVoucherId)) {
        setSelectedVoucherId(null);
      }
    }
  }, [open, availableVouchers, selectedVoucherId]);

  const totalCups = displayItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = displayItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const activeVoucher = availableVouchers.find((v) => v.id === selectedVoucherId) ?? null;
  const discountAmount = activeVoucher ? Math.min(subtotal, activeVoucher.discountAmount) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);
  const selectedSlot = PICKUP_SLOTS.find((s) => s.id === pickupSlotId) ?? PICKUP_SLOTS[0];

  const handlePlaceOrder = () => {
    if (items.length === 0 || submitState === 'loading') return;
    setSubmitError(null);
    setSubmitState('loading');

    window.setTimeout(() => {
      if (isOffline) {
        setSubmitState('error');
        setSubmitError("You're offline. Your bag and barista note are safely preserved.");
        window.setTimeout(() => setSubmitState('idle'), 1600);
        return;
      }

      setSubmitState('success');
      window.setTimeout(() => {
        onSubmitOrder({
          pickupWindow:
            selectedSlot.id === 'asap'
              ? `Ready in ${branch.waitLabel}`
              : `${selectedSlot.label} at the bar`,
          note: note.trim(),
          voucherId: activeVoucher ? activeVoucher.id : null,
        });
        setNote('');
        setSelectedVoucherId(null);
        setSubmitState('idle');
      }, 520);
    }, 360);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Pickup bag"
      subtitle={`${branch.name} · Ready in ${branch.waitLabel}`}
      footer={
        displayItems.length > 0 ? (
          <div className="space-y-3">
            <div className="space-y-1 text-[13px]">
              <div className="flex items-center justify-between text-ink-secondary">
                <span>Order-ahead fee</span>
                <span className="font-mono tabular-nums text-ink">$0.00</span>
              </div>
              {discountAmount > 0 && activeVoucher && (
                <div className="flex items-center justify-between text-accent">
                  <span className="truncate pr-2">Applied reward</span>
                  <span className="font-mono tabular-nums shrink-0">
                    -{formatUsd(discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <span className="font-medium text-ink tabular-nums">
                  Total ({totalCups} {totalCups === 1 ? 'cup' : 'cups'} · +{totalCups}{' '}
                  {totalCups === 1 ? 'bean' : 'beans'})
                </span>
                <span className="font-mono text-[16px] font-semibold text-ink tabular-nums">
                  {formatUsd(finalTotal)}
                </span>
              </div>
            </div>
            <Button
              variant="primary"
              fullWidth
              actionState={submitState}
              leadingIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.6} />}
              onClick={handlePlaceOrder}
            >
              Place order · {formatUsd(finalTotal)}
            </Button>
          </div>
        ) : (
          <Button variant="secondary" fullWidth onClick={onClose}>
            Back to menu
          </Button>
        )
      }
    >
      {displayItems.length === 0 ? (
        <div className="py-10 text-center space-y-2.5">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <ShoppingBag className="h-5 w-5" strokeWidth={1.45} />
          </div>
          <p className="font-display-editorial text-[17px] font-medium text-ink">
            Your bag is empty
          </p>
          <p className="text-[13px] text-ink-secondary max-w-[248px] mx-auto leading-[1.5]">
            Pick a drink from the menu so our baristas can pour it fresh before you arrive.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {submitError && (
            <div
              role="alert"
              className="rounded-xl bg-error-surface border border-error-border p-3 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2 min-w-0">
                <AlertCircle className="h-4 w-4 text-error-ink shrink-0 mt-0.5" strokeWidth={1.6} />
                <p className="text-[13px] text-error-ink leading-[1.45]">{submitError}</p>
              </div>
              <Button
                variant="danger"
                size="sm"
                leadingIcon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />}
                onClick={handlePlaceOrder}
              >
                Retry
              </Button>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
                Selected drinks
              </h3>
              <button
                type="button"
                onClick={onClearCart}
                className="min-h-[44px] min-w-[44px] px-2 rounded-lg inline-flex items-center gap-1.5 text-[12px] text-ink-secondary hover:text-error-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Clear all</span>
              </button>
            </div>

            {displayItems.map((item) => {
              const summaryParts = [
                optionLabel(SIZE_OPTIONS, item.size),
                optionLabel(TEMP_OPTIONS, item.temp, true),
                optionLabel(SUGAR_OPTIONS, item.sugar, true),
                item.milk ? optionLabel(MILK_OPTIONS, item.milk) : null,
              ].filter(Boolean);

              return (
                <div
                  key={item.key}
                  className="p-3 rounded-xl bg-surface-elevated border border-line flex items-start gap-3"
                >
                  <div className="w-12 h-12 shrink-0 rounded-lg overflow-hidden border border-line">
                    <CoffeeArtwork vessel={item.artwork} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14px] font-medium text-ink leading-[1.4]">
                        {item.drinkName}
                      </p>
                      <span className="font-mono text-[13px] font-medium text-ink tabular-nums shrink-0">
                        {formatUsd(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                    <p className="text-[12px] text-ink-secondary leading-[1.45] mt-0.5">
                      {summaryParts.join(' · ')}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="icon"
                        aria-label={`Remove one ${item.drinkName}`}
                        onClick={() => onUpdateQty(item.key, -1)}
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </Button>
                      <span className="w-7 text-center font-mono text-[14px] font-medium text-ink tabular-nums">
                        {item.quantity}
                      </span>
                      <Button
                        variant="secondary"
                        size="icon"
                        aria-label={`Add one more ${item.drinkName}`}
                        onClick={() => onUpdateQty(item.key, 1)}
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {availableVouchers.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
                Saved rewards ({availableVouchers.length})
              </h3>
              <div className="space-y-2">
                {availableVouchers.map((voucher) => {
                  const applied = voucher.id === selectedVoucherId;
                  return (
                    <button
                      key={voucher.id}
                      type="button"
                      aria-pressed={applied}
                      onClick={() => setSelectedVoucherId(applied ? null : voucher.id)}
                      className={[
                        'w-full min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                        applied
                          ? 'bg-accent-soft border-accent text-ink'
                          : 'bg-surface-elevated border-line text-ink hover:border-line-strong',
                      ].join(' ')}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Gift className="h-4 w-4 text-accent shrink-0" strokeWidth={1.55} />
                        <span className="min-w-0">
                          <span className="block text-[13px] font-medium leading-[1.4] truncate">
                            {voucher.title}
                          </span>
                          <span className="block font-mono text-[11px] text-accent tabular-nums leading-[1.4]">
                            Save {formatUsd(voucher.discountAmount)}
                          </span>
                        </span>
                      </span>
                      <span
                        className={[
                          'h-5 w-5 rounded-full shrink-0 inline-flex items-center justify-center border',
                          applied
                            ? 'bg-accent border-accent text-accent-ink'
                            : 'bg-canvas border-line-strong text-transparent',
                        ].join(' ')}
                        aria-hidden="true"
                      >
                        <Check className="h-3 w-3" strokeWidth={2.2} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <fieldset className="space-y-2">
            <legend className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
              Pickup timing
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {PICKUP_SLOTS.map((slot) => {
                const selected = slot.id === pickupSlotId;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPickupSlotId(slot.id)}
                    className={[
                      'min-h-[44px] px-2 py-2 rounded-xl border text-center leading-[1.4] transition-colors duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                      selected
                        ? 'bg-accent-soft border-accent text-ink font-medium'
                        : 'bg-surface-elevated border-line text-ink-secondary hover:border-line-strong',
                    ].join(' ')}
                  >
                    <span className="block text-[13px] leading-[1.4]">{slot.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] text-ink-secondary pl-1 leading-[1.45]">
              {selectedSlot.detail}
            </p>
          </fieldset>

          <div className="space-y-1.5">
            <label
              htmlFor="pickup-note-input"
              className="block text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary"
            >
              Note for the bar
            </label>
            <input
              id="pickup-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Light foam, wooden stir stick"
              className="w-full h-11 min-h-[44px] px-3.5 rounded-xl bg-surface-elevated border border-line-strong text-base text-ink placeholder:text-ink-tertiary leading-[1.4] focus:outline-none focus:ring-2 focus:ring-accent/35 focus:border-accent"
            />
          </div>
        </div>
      )}
    </OverlaySurface>
  );
};
