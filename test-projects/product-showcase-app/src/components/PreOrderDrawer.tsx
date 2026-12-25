import React, { useState } from 'react';
import { CheckCircle2, WifiOff } from 'lucide-react';
import {
  AccessoryOption,
  EditionOption,
  FinishOption,
  SHOWROOMS,
  formatVnd,
  getConfigSku,
} from '../data/kineta';
import { OverlaySurface } from './ui/OverlaySurface';
import { Field, Input, Textarea } from './ui/FormControls';
import { Combobox } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { Button } from './ui/Button';
import { useRetainedValue } from './ui/useRetainedValue';

export interface OrderDraft {
  fullName: string;
  email: string;
  phone: string;
  studio: string;
  showroomId: string;
  note: string;
}

export interface ConfirmedOrder {
  code: string;
  fullName: string;
  totalPrice: number;
  deposit: number;
  etaRange: string;
}

interface PreOrderDrawerProps {
  open: boolean;
  onClose: () => void;
  finish: FinishOption;
  edition: EditionOption;
  accessories: AccessoryOption[];
  totalPrice: number;
  etaRange: string;
  draft: OrderDraft;
  onDraftChange: (patch: Partial<OrderDraft>) => void;
  onConfirmOrder: (order: ConfirmedOrder) => void;
  confirmedOrder: ConfirmedOrder | null;
  onUndoOrder: () => void;
}

type FieldErrors = Partial<Record<keyof OrderDraft, string>>;

const SHOWROOM_OPTIONS = SHOWROOMS.map((s) => ({
  value: s.id,
  label: s.label,
  meta: s.extraDays < 0 ? `Nhanh hơn ${Math.abs(s.extraDays)} ngày` : s.extraDays > 0 ? `+${s.extraDays} ngày vận chuyển` : 'Miễn phí bảo hiểm',
}));

export function PreOrderDrawer({
  open,
  onClose,
  finish,
  edition,
  accessories,
  totalPrice,
  etaRange,
  draft,
  onDraftChange,
  onConfirmOrder,
  confirmedOrder,
  onUndoOrder,
}: PreOrderDrawerProps) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [simulateOffline, setSimulateOffline] = useState(false);

  const deposit = Math.round(totalPrice * 0.2);
  const balance = totalPrice - deposit;
  const sku = getConfigSku(edition.id, finish.id, accessories.map((a) => a.id));
  const retainedOrder = useRetainedValue(confirmedOrder);
  const showConfirmed = Boolean(confirmedOrder);

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (draft.fullName.trim().length < 2) {
      next.fullName = 'Nhập họ và tên người nhận (tối thiểu 2 ký tự).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      next.email = 'Địa chỉ email chưa đúng định dạng.';
    }
    const cleanPhone = draft.phone.replace(/[\s.-]/g, '');
    if (!/^(0|\+84)[35789]\d{8}$/.test(cleanPhone)) {
      next.phone = 'Số điện thoại Việt Nam gồm 10 chữ số (VD: 0901234567).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setNetworkError(null);
    if (!validate()) return;

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      if (simulateOffline) {
        setNetworkError('Mất kết nối máy chủ đặt hàng. Thông tin đã được giữ lại, thử gửi lại.');
        return;
      }
      const seq = String(Math.floor(1000 + Math.random() * 8999));
      onConfirmOrder({
        code: `KNT-A1-${seq}`,
        fullName: draft.fullName.trim(),
        totalPrice,
        deposit,
        etaRange,
      });
    }, 420);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      widthClass="sm:max-w-[560px]"
      title={showConfirmed && retainedOrder ? 'Đã giữ suất lô sản xuất 04' : 'Đặt trước KINETA A1'}
      subtitle={showConfirmed && retainedOrder ? `Mã phiếu ${retainedOrder.code}` : `${edition.name} · ${finish.name}`}
      footer={
        showConfirmed && retainedOrder ? (
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button variant="secondary" className="w-full sm:w-auto" onClick={onUndoOrder}>
              Hoàn tác giữ suất
            </Button>
            <Button variant="obsidian" className="w-full sm:flex-1" onClick={onClose}>
              Hoàn tất
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-ink-secondary">Đặt cọc hôm nay (20%)</span>
              <span className="font-mono text-base font-semibold text-ink tabular-nums whitespace-nowrap">{formatVnd(deposit)}</span>
            </div>
            <Button
              type="submit"
              form="kineta-preorder-form"
              variant="primary"
              size="lg"
              loading={submitting}
              className="w-full"
            >
              {submitting ? 'Đang tạo phiếu…' : 'Xác nhận giữ suất'}
            </Button>
          </div>
        )
      }
    >
      {showConfirmed && retainedOrder ? (
        <div className="space-y-5">
          <div className="rounded-card border border-[#D8D4C9] bg-[#EFECE5] p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-signal shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink">
                Giữ chỗ thành công cho {retainedOrder.fullName}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary tabular-nums">
                Kỹ thuật viên sẽ gọi xác nhận lịch hiệu chuẩn phòng trong 2 giờ làm việc.
              </p>
            </div>
          </div>

          <dl className="divide-y divide-line rounded-card border border-line bg-surface px-4 text-sm">
            <div className="flex items-center justify-between py-2.5 gap-3">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Mã phiếu</dt>
              <dd>
                <CopyableValue value={retainedOrder.code} className="font-semibold text-ink" compact />
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5 gap-3">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Mã SKU</dt>
              <dd className="font-mono text-xs font-medium text-ink tabular-nums">{sku}</dd>
            </div>
            <div className="flex items-baseline justify-between py-3 gap-3">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Cấu hình</dt>
              <dd className="font-medium text-ink text-right">{edition.name} · {finish.name}</dd>
            </div>
            <div className="flex items-baseline justify-between py-3 gap-3">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Tổng giá trị</dt>
              <dd className="font-mono font-medium text-ink tabular-nums whitespace-nowrap">{formatVnd(retainedOrder.totalPrice)}</dd>
            </div>
            <div className="flex items-baseline justify-between py-3 gap-3">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Cọc giữ suất</dt>
              <dd className="font-mono font-semibold text-signal-text tabular-nums whitespace-nowrap">
                {formatVnd(retainedOrder.deposit)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between py-3 gap-3">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Giao dự kiến</dt>
              <dd className="font-mono font-medium text-ink tabular-nums whitespace-nowrap">{retainedOrder.etaRange}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <form id="kineta-preorder-form" onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Compact order recap */}
          <dl className="rounded-card border border-line bg-surface px-4 divide-y divide-line text-sm">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Mã SKU</dt>
              <dd className="font-mono text-xs font-medium text-ink tabular-nums">{sku}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 py-2.5">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Cấu hình</dt>
              <dd className="font-medium text-ink text-right">{edition.name} · {finish.name}</dd>
            </div>
            {accessories.length > 0 && (
              <div className="flex items-baseline justify-between gap-3 py-2.5">
                <dt className="text-ink-secondary whitespace-nowrap shrink-0">Phụ kiện</dt>
                <dd className="text-ink text-right">{accessories.map((a) => a.name).join(', ')}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-3 py-2.5">
              <dt className="text-ink-secondary whitespace-nowrap shrink-0">Tổng giá trị</dt>
              <dd className="font-mono font-semibold text-ink tabular-nums whitespace-nowrap">
                {formatVnd(totalPrice)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 py-2.5 text-xs">
              <dt className="text-ink-secondary min-w-0">Thanh toán khi nhận hàng (80%)</dt>
              <dd className="font-mono text-ink-secondary tabular-nums whitespace-nowrap shrink-0">{formatVnd(balance)}</dd>
            </div>
          </dl>

          {networkError && (
            <div role="alert" className="rounded-card border border-[#FECACA] bg-[#FEF2F2] p-3.5 flex items-start gap-2.5">
              <WifiOff className="h-4 w-4 text-[#991B1B] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-[#7F1D1D]">{networkError}</div>
            </div>
          )}

          <div className="space-y-4">
            <Field id="po-name" label="Họ và tên" required error={errors.fullName}>
              <Input
                id="po-name"
                value={draft.fullName}
                hasError={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'po-name-error' : undefined}
                placeholder="VD: Nguyễn Minh Quang"
                onChange={(e) => {
                  onDraftChange({ fullName: e.target.value });
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                }}
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="po-phone" label="Số điện thoại" required error={errors.phone}>
                <Input
                  id="po-phone"
                  type="tel"
                  inputMode="tel"
                  value={draft.phone}
                  hasError={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'po-phone-error' : undefined}
                  placeholder="0901234567"
                  onChange={(e) => {
                    onDraftChange({ phone: e.target.value });
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                />
              </Field>

              <Field id="po-email" label="Email" required error={errors.email}>
                <Input
                  id="po-email"
                  type="email"
                  inputMode="email"
                  value={draft.email}
                  hasError={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'po-email-error' : undefined}
                  placeholder="ten@phongthu.vn"
                  onChange={(e) => {
                    onDraftChange({ email: e.target.value });
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                />
              </Field>
            </div>

            <Field id="po-studio" label="Phòng thu / Đơn vị" hint="Tùy chọn">
              <Input
                id="po-studio"
                value={draft.studio}
                placeholder="VD: Phòng thu Hòa Âm Nam Bộ"
                onChange={(e) => onDraftChange({ studio: e.target.value })}
              />
            </Field>

            <Field id="po-showroom" label="Hình thức nhận hàng">
              <Combobox
                id="po-showroom"
                options={SHOWROOM_OPTIONS}
                value={draft.showroomId}
                onChange={(val) => onDraftChange({ showroomId: val })}
                ariaLabel="Chọn hình thức nhận hàng"
              />
            </Field>

            <Field id="po-note" label="Ghi chú kỹ thuật" hint="Tối đa 240 ký tự">
              <Textarea
                id="po-note"
                maxLength={240}
                value={draft.note}
                placeholder="Diện tích phòng nghe, loại giao tiếp audio đang dùng..."
                onChange={(e) => onDraftChange({ note: e.target.value })}
              />
            </Field>
          </div>

          <label className="min-h-[44px] flex items-center gap-3 text-xs text-ink-secondary cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateOffline}
              onChange={(e) => {
                setSimulateOffline(e.target.checked);
                setNetworkError(null);
              }}
              className="h-5 w-5 shrink-0 accent-[#C24115]"
            />
            <span>Giả lập lỗi mạng khi gửi (kiểm thử giữ bản nháp)</span>
          </label>
        </form>
      )}
    </OverlaySurface>
  );
}
