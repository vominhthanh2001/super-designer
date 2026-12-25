import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Minus, Plus, RefreshCw, ShoppingBag, Trash2 } from 'lucide-react';
import {
  type BranchInfo,
  type CartItem,
  ICE_OPTIONS,
  MILK_OPTIONS,
  PICKUP_SLOTS,
  SIZE_OPTIONS,
  formatVnd,
  optionLabel,
} from '../data/coffeeData';
import { CoffeeArtwork } from './CoffeeArtwork';
import { Button, type ButtonActionState } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';

interface CartCheckoutSheetProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  branch: BranchInfo;
  onUpdateQty: (key: string, delta: number) => void;
  onClearCart: () => void;
  onSubmitOrder: (payload: { pickupWindow: string; note: string }) => void;
}

export const CartCheckoutSheet: React.FC<CartCheckoutSheetProps> = ({
  open,
  onClose,
  items,
  branch,
  onUpdateQty,
  onClearCart,
  onSubmitOrder,
}) => {
  const [pickupSlotId, setPickupSlotId] = useState(PICKUP_SLOTS[0].id);
  const [note, setNote] = useState('');
  const [submitState, setSubmitState] = useState<ButtonActionState>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSubmitState('idle');
      setSubmitError(null);
    }
  }, [open]);

  const totalCups = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const selectedSlot = PICKUP_SLOTS.find((s) => s.id === pickupSlotId) ?? PICKUP_SLOTS[0];

  const handlePlaceOrder = () => {
    if (items.length === 0 || submitState === 'loading') return;
    setSubmitError(null);
    setSubmitState('loading');

    window.setTimeout(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSubmitState('error');
        setSubmitError('Mất kết nối mạng. Đơn tạm vẫn được giữ nguyên.');
        window.setTimeout(() => setSubmitState('idle'), 1600);
        return;
      }

      setSubmitState('success');
      window.setTimeout(() => {
        onSubmitOrder({
          pickupWindow:
            selectedSlot.id === 'asap'
              ? `Nhận ngay · ~${branch.waitLabel}`
              : selectedSlot.label,
          note: note.trim(),
        });
        setNote('');
        setSubmitState('idle');
      }, 650);
    }, 420);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Giỏ đặt nhận tại quầy"
      subtitle={`${branch.name} · ${branch.waitLabel}`}
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-ink-secondary tabular-nums">
                Tổng cộng ({totalCups} ly · +{totalCups} hạt tích điểm)
              </span>
              <span className="font-mono text-[16px] font-semibold text-ink tabular-nums">
                {formatVnd(subtotal)}
              </span>
            </div>
            <Button
              variant="primary"
              fullWidth
              actionState={submitState}
              leadingIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.6} />}
              onClick={handlePlaceOrder}
            >
              Gửi đơn cho quầy pha chế
            </Button>
          </div>
        ) : (
          <Button variant="secondary" fullWidth onClick={onClose}>
            Quay lại thực đơn
          </Button>
        )
      }
    >
      {items.length === 0 ? (
        <div className="py-10 text-center space-y-2.5">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <ShoppingBag className="h-5 w-5" strokeWidth={1.4} />
          </div>
          <p className="font-display-vi text-[17px] font-medium text-ink">Giỏ hàng đang trống</p>
          <p className="text-[13px] text-ink-secondary max-w-[240px] mx-auto leading-[1.5]">
            Chọn món từ thực đơn để đặt trước và nhận nhanh không chờ đợi.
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
                Thử lại
              </Button>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
                Món đã chọn
              </h3>
              <button
                type="button"
                onClick={onClearCart}
                className="min-h-[44px] px-2 rounded-lg inline-flex items-center gap-1.5 text-[12px] text-ink-secondary hover:text-error-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Xóa tất cả</span>
              </button>
            </div>

            {items.map((item) => {
              const summaryParts = [
                optionLabel(SIZE_OPTIONS, item.size),
                optionLabel(ICE_OPTIONS, item.ice),
                `${item.sugar}% đường`,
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
                        {formatVnd(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                    <p className="text-[12px] text-ink-secondary leading-[1.45] mt-0.5">
                      {summaryParts.join(' · ')}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="icon"
                        aria-label={`Giảm ${item.drinkName}`}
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
                        aria-label={`Tăng ${item.drinkName}`}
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

          <fieldset className="space-y-2">
            <legend className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
              Thời gian ghé quầy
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
                    <span className="block text-[13px]">{slot.label}</span>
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
              Ghi chú cho barista
            </label>
            <input
              id="pickup-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Độ ngọt vừa phải, không lấy nắp nhựa"
              className="w-full h-11 min-h-[44px] px-3.5 rounded-xl bg-surface-elevated border border-line-strong text-base text-ink placeholder:text-ink-tertiary leading-[1.4] focus:outline-none focus:ring-2 focus:ring-accent/35 focus:border-accent"
            />
          </div>
        </div>
      )}
    </OverlaySurface>
  );
};
