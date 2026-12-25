import { useState } from 'react';
import { Minus, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import type { Product } from '../data/studioData';
import { formatVnd, makeBookingCode } from '../lib/format';
import { Button, type ActionState } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';

export interface CartEntry {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onOrderConfirmed: (orderCode: string) => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [delivery, setDelivery] = useState<'pickup' | 'ship'>('pickup');
  const [error, setError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<ActionState>('idle');
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  const subtotal = items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const shippingFee = delivery === 'ship' && items.length > 0 ? 45000 : 0;
  const total = subtotal + shippingFee;

  const handleClose = () => {
    setConfirmedCode(null);
    setSubmitState('idle');
    setError(null);
    onClose();
  };

  const handleCheckout = () => {
    if (name.trim().length < 2) {
      setError('Vui lòng nhập họ tên người nhận.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^[0-9]{9,11}$/.test(cleanPhone)) {
      setError('Số điện thoại cần có 9–11 chữ số.');
      return;
    }
    if (delivery === 'ship' && address.trim().length < 8) {
      setError('Vui lòng nhập địa chỉ giao hàng cụ thể.');
      return;
    }
    setError(null);
    setSubmitState('loading');
    window.setTimeout(() => {
      const code = makeBookingCode('MS');
      setConfirmedCode(code);
      setSubmitState('success');
      onOrderConfirmed(code);
      setName('');
      setPhone('');
      setAddress('');
    }, 450);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={handleClose}
      placement="drawer-right"
      title="Giỏ hàng & đặt mua"
      subtitle={
        confirmedCode
          ? 'Đơn hàng đã được xưởng ghi nhận'
          : `${items.reduce((s, i) => s + i.quantity, 0)} món trong giỏ`
      }
      footer={
        confirmedCode ? (
          <Button variant="primary" className="w-full" onClick={handleClose}>
            Tiếp tục xem xưởng gốm
          </Button>
        ) : items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-secondary">
                Tổng cộng {shippingFee > 0 ? '(gồm phí đóng gỗ/ship)' : '(nhận tại xưởng)'}
              </span>
              <span className="font-mono text-base font-semibold text-ink tabular-nums">
                {formatVnd(total)}
              </span>
            </div>
            <Button
              variant="primary"
              actionState={submitState}
              onClick={handleCheckout}
              className="w-full"
            >
              Xác nhận đặt mua
            </Button>
          </div>
        ) : null
      }
    >
      {confirmedCode ? (
        <div className="py-8 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-kiln-soft text-kiln">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <h4 className="font-display text-2xl font-medium text-ink">
            Xưởng đã giữ gốm giúp bạn
          </h4>
          <p className="text-sm text-ink-secondary max-w-[34ch] mx-auto leading-[1.6]">
            Chúng mình sẽ gọi xác nhận trong vòng 2 giờ làm việc và gói chống sốc cẩn thận trước khi giao.
          </p>
          <div className="inline-flex items-center gap-2 rounded-control border border-line-strong bg-band px-4 py-2.5 text-sm">
            <span className="text-ink-muted">Mã đơn:</span>
            <CopyableValue value={confirmedCode} label="mã đơn hàng" mono className="font-medium text-ink" />
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center space-y-2">
          <p className="font-display text-xl text-ink">Giỏ hàng đang trống</p>
          <p className="text-sm text-ink-muted">
            Chọn vài món gốm yêu thích từ kệ hàng để đặt giữ nhé.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <ul className="divide-y divide-line">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-3.5 py-4 first:pt-0">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-20 w-20 shrink-0 rounded-control border border-line object-cover bg-band"
                />
                <div className="flex flex-1 flex-col min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-medium text-ink leading-[1.35] truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5">{product.glazeLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Xóa ${product.name} khỏi giỏ`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-ink-muted hover:text-bad hover:bg-bad-bg/60 transition-colors touch-manipulation"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-control border border-line-strong bg-canvas">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label="Giảm số lượng"
                        className="inline-flex h-8 w-8 items-center justify-center text-ink hover:bg-band touch-manipulation"
                      >
                        <Minus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-medium tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= product.stock}
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label="Tăng số lượng"
                        className="inline-flex h-8 w-8 items-center justify-center text-ink hover:bg-band disabled:opacity-40 touch-manipulation"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-medium text-ink tabular-nums">
                      {formatVnd(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-line pt-5 space-y-4">
            <h4 className="font-display text-base font-medium text-ink">Thông tin đặt mua</h4>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDelivery('pickup')}
                className={`h-11 sm:h-9 rounded-control border text-xs font-medium leading-[1.4] transition-colors touch-manipulation ${
                  delivery === 'pickup'
                    ? 'border-kiln bg-kiln-soft text-kiln'
                    : 'border-line-strong bg-canvas text-ink-secondary hover:text-ink'
                }`}
              >
                Nhận tại xưởng (0 ₫)
              </button>
              <button
                type="button"
                onClick={() => setDelivery('ship')}
                className={`h-11 sm:h-9 rounded-control border text-xs font-medium leading-[1.4] transition-colors touch-manipulation ${
                  delivery === 'ship'
                    ? 'border-kiln bg-kiln-soft text-kiln'
                    : 'border-line-strong bg-canvas text-ink-secondary hover:text-ink'
                }`}
              >
                Giao toàn quốc (45.000 ₫)
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="cart-name" className="block text-xs font-medium text-ink-secondary mb-1">
                  Họ và tên
                </label>
                <input
                  id="cart-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError(null);
                  }}
                  placeholder="Ví dụ: Lê Hoàng Minh Anh"
                  className="h-11 sm:h-9 w-full rounded-control border border-line-strong bg-canvas px-3 text-base sm:text-sm text-ink focus:outline-none focus:border-kiln focus:ring-2 focus:ring-kiln/20"
                />
              </div>
              <div>
                <label htmlFor="cart-phone" className="block text-xs font-medium text-ink-secondary mb-1">
                  Số điện thoại
                </label>
                <input
                  id="cart-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError(null);
                  }}
                  placeholder="0908 412 735"
                  className="h-11 sm:h-9 w-full rounded-control border border-line-strong bg-canvas px-3 text-base sm:text-sm text-ink focus:outline-none focus:border-kiln focus:ring-2 focus:ring-kiln/20"
                />
              </div>
              {delivery === 'ship' && (
                <div>
                  <label htmlFor="cart-address" className="block text-xs font-medium text-ink-secondary mb-1">
                    Địa chỉ nhận hàng
                  </label>
                  <textarea
                    id="cart-address"
                    rows={2}
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setError(null);
                    }}
                    placeholder="Số nhà, đường, phường, quận/thành phố"
                    className="w-full rounded-control border border-line-strong bg-canvas px-3 py-2 text-base sm:text-sm text-ink focus:outline-none focus:border-kiln focus:ring-2 focus:ring-kiln/20"
                  />
                </div>
              )}
            </div>

            {error && <p className="text-xs font-medium text-bad">{error}</p>}
          </div>
        </div>
      )}
    </OverlaySurface>
  );
}
