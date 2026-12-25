import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, BellRing } from 'lucide-react';
import type { Product } from '../data/studioData';
import { formatVnd } from '../lib/format';
import { Button, type ActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { OverlaySurface } from './ui/OverlaySurface';
import { StatusBadge } from './ui/StatusBadge';
import { useRetainedValue } from './ui/useRetainedValue';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onPreorder: (product: Product, contact: string) => void;
}

/**
 * Centered editorial product modal (bottom-sheet on mobile) freezing its last non-null
 * payload via useRetainedValue so closing exits intact in ONE fluid motion.
 */
export function ProductModal({ product, onClose, onAddToCart, onPreorder }: ProductModalProps) {
  const displayProduct = useRetainedValue(product);
  const [qty, setQty] = useState(1);
  const [btnState, setBtnState] = useState<ActionState>('idle');
  const [preorderPhone, setPreorderPhone] = useState('');
  const [preorderError, setPreorderError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setQty(1);
      setBtnState('idle');
      setPreorderPhone('');
      setPreorderError(null);
    }
  }, [product?.id]);

  const open = Boolean(product);
  if (!displayProduct) return null;

  const outOfStock = displayProduct.stock <= 0;
  const maxQty = Math.max(1, displayProduct.stock);

  const handleAdd = () => {
    if (outOfStock) {
      const cleaned = preorderPhone.replace(/\s+/g, '');
      if (!/^[0-9]{9,11}$/.test(cleaned)) {
        setPreorderError('Nhập số điện thoại 9–11 chữ số để xưởng báo khi ra lò.');
        return;
      }
      setPreorderError(null);
      setBtnState('loading');
      window.setTimeout(() => {
        onPreorder(displayProduct, cleaned);
        setBtnState('success');
        window.setTimeout(() => {
          onClose();
        }, 650);
      }, 360);
      return;
    }

    setBtnState('loading');
    window.setTimeout(() => {
      onAddToCart(displayProduct, qty);
      setBtnState('success');
      window.setTimeout(() => {
        onClose();
      }, 550);
    }, 300);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      maxWidthClass="max-w-[780px]"
      title={displayProduct.name}
      subtitle={
        <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>{displayProduct.categoryLabel}</span>
          <span>·</span>
          <span>{displayProduct.glazeLabel}</span>
          <span>·</span>
          <span className="font-mono tabular-nums">{displayProduct.sku}</span>
        </span>
      }
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-4">
            <div>
              <p className="text-xs text-ink-muted">Đơn giá</p>
              <p className="font-mono text-lg font-semibold text-ink tabular-nums">
                {formatVnd(outOfStock ? displayProduct.price : displayProduct.price * qty)}
              </p>
            </div>
            {!outOfStock && (
              <div className="inline-flex items-center rounded-control border border-line-strong bg-canvas">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="inline-flex h-11 w-10 sm:h-9 sm:w-9 items-center justify-center text-ink hover:bg-band disabled:opacity-40 touch-manipulation"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-medium tabular-nums text-ink">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={qty >= maxQty}
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                  className="inline-flex h-11 w-10 sm:h-9 sm:w-9 items-center justify-center text-ink hover:bg-band disabled:opacity-40 touch-manipulation"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <Button
            variant="primary"
            actionState={btnState}
            icon={
              outOfStock ? (
                <BellRing className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              )
            }
            onClick={handleAdd}
            className="w-full sm:w-auto sm:min-w-[180px]"
          >
            {outOfStock ? 'Báo khi ra lò mới' : 'Thêm vào giỏ hàng'}
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-6 space-y-3">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-card border border-line bg-band">
            <img
              src={displayProduct.image}
              alt={displayProduct.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="font-mono tabular-nums">Mẻ lò {displayProduct.batchDate}</span>
            {outOfStock ? (
              <StatusBadge tone="muted">Tạm hết · chờ mẻ mới</StatusBadge>
            ) : displayProduct.stock <= 3 ? (
              <StatusBadge tone="accent">Chỉ còn {displayProduct.stock} chiếc</StatusBadge>
            ) : (
              <StatusBadge tone="neutral">Sẵn kệ · {displayProduct.stock} chiếc</StatusBadge>
            )}
          </div>
        </div>

        <div className="md:col-span-6 flex flex-col gap-4">
          <p className="text-sm sm:text-[15px] leading-[1.65] text-ink-secondary">
            {displayProduct.story}
          </p>

          <dl className="divide-y divide-line border-t border-b border-line text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-ink-muted">Cốt đất</dt>
              <dd className="text-ink font-medium text-right">{displayProduct.clayBody}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-ink-muted">Dòng men</dt>
              <dd className="text-ink font-medium text-right">{displayProduct.glazeLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-ink-muted">Kích thước</dt>
              <dd className="text-ink font-mono text-xs sm:text-sm tabular-nums text-right">
                {displayProduct.dimensions}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-ink-muted">Trọng lượng</dt>
              <dd className="text-ink font-mono text-xs sm:text-sm tabular-nums text-right">
                {displayProduct.weight}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-ink-muted">Nhiệt nung</dt>
              <dd className="text-ink font-mono text-xs sm:text-sm tabular-nums text-right">
                {displayProduct.firingTemp}
              </dd>
            </div>
          </dl>

          {outOfStock && (
            <div className="space-y-1.5 rounded-control border border-line-strong bg-band/60 p-3.5">
              <label
                htmlFor="preorder-phone"
                className="block text-xs font-medium text-ink"
              >
                Số điện thoại nhận tin khi mẻ lò mới ra kệ
              </label>
              <input
                id="preorder-phone"
                type="tel"
                value={preorderPhone}
                onChange={(e) => {
                  setPreorderPhone(e.target.value);
                  setPreorderError(null);
                }}
                placeholder="Ví dụ: 0908412735"
                className="h-11 sm:h-9 w-full rounded-control border border-line-strong bg-surface px-3 text-base sm:text-sm text-ink focus:outline-none focus:border-kiln focus:ring-2 focus:ring-kiln/20"
              />
              {preorderError && <p className="text-xs text-bad font-medium">{preorderError}</p>}
            </div>
          )}

          <Collapsible title="Lưu ý sử dụng & bảo quản" defaultOpen={false}>
            <p>{displayProduct.careNote}</p>
            <p className="mt-2">
              Gốm nung tay có thể xê dịch nhẹ 2–4mm về đường kính và sắc độ men so với ảnh chụp.
            </p>
          </Collapsible>
        </div>
      </div>
    </OverlaySurface>
  );
}
