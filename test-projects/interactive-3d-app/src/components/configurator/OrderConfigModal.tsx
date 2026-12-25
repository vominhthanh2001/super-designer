import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Inbox, Trash2 } from 'lucide-react';
import {
  AppViewState,
  BASE_MASS_GRAMS,
  BASE_PRICE_VND,
  LightingId,
  MaterialId,
  SavedConfiguration,
  formatVnd,
  getLighting,
  getMaterial,
} from '../../data/vortexConfig';
import {
  Button,
  Combobox,
  CopyableValue,
  Field,
  Input,
  OverlaySurface,
  PageTransition,
  SegmentedTabs,
  StatePanel,
} from '../ui';

export interface OrderConfigModalProps {
  open: boolean;
  onClose: () => void;
  isMobile: boolean;
  materialId: MaterialId;
  lightingId: LightingId;
  explodePct: number;
  wireframe: boolean;
  savedConfigs: SavedConfiguration[];
  onSaveConfig: (cfg: Omit<SavedConfiguration, 'id' | 'updatedAt'>) => Promise<void>;
  onDeleteConfig: (id: string) => void;
  onApplyConfig: (cfg: SavedConfiguration) => void;
  viewState: AppViewState;
  onChangeViewState: (state: AppViewState) => void;
}

type ModalTab = 'order' | 'saved';

const UNIT_OPTIONS = [
  { value: 'studio', label: 'Sở hữu trực tiếp', meta: 'Bảo hành 36 tháng' },
  { value: 'rental', label: 'Gói sản xuất 12 tháng', meta: 'Bảo dưỡng tận phim trường' },
  { value: 'lab', label: 'Cấu hình phòng kiểm thử', meta: 'Kèm hiệu chuẩn màu D65' },
];

const DELIVERY_OPTIONS = [
  { value: 'hcm', label: 'Xưởng Quận 7 · TP.HCM', meta: 'Nhận trong 2 ngày' },
  { value: 'hn', label: 'Kho Cầu Giấy · Hà Nội', meta: 'Nhận trong 4 ngày' },
  { value: 'dn', label: 'Điểm giao Hải Châu · Đà Nẵng', meta: 'Nhận trong 5 ngày' },
];

export function OrderConfigModal({
  open,
  onClose,
  isMobile,
  materialId,
  lightingId,
  explodePct,
  wireframe,
  savedConfigs,
  onSaveConfig,
  onDeleteConfig,
  onApplyConfig,
  viewState,
  onChangeViewState,
}: OrderConfigModalProps) {
  const [tab, setTab] = useState<ModalTab>('order');
  const [owner, setOwner] = useState('Nguyễn Hoàng Bảo Trâm');
  const [label, setLabel] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitMode, setUnitMode] = useState('studio');
  const [deliveryHub, setDeliveryHub] = useState('hcm');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ owner?: string; label?: string; qty?: string }>({});

  const mat = getMaterial(materialId);
  const light = getLighting(lightingId);
  const unitPrice = BASE_PRICE_VND + mat.priceDelta;
  const totalPrice = unitPrice * Math.max(1, quantity);
  const totalMass = BASE_MASS_GRAMS + mat.massDeltaGrams;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (owner.trim().length < 2) nextErrors.owner = 'Nhập tên người phụ trách.';
    if (label.trim().length < 3) nextErrors.label = 'Đặt tên cấu hình tối thiểu 3 ký tự.';
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 50) {
      nextErrors.qty = 'Số lượng hợp lệ từ 1 đến 50.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSaveConfig({
        label: label.trim(),
        owner: owner.trim(),
        materialId,
        lightingId,
        explodePct,
        wireframe,
        quantity,
      });
      setLabel('');
      setTab('saved');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement={isMobile ? 'bottom-sheet' : 'modal-center'}
      maxWidthClass="max-w-[580px]"
      title="Đặt cấu hình & Danh sách đã lưu"
      subtitle={`${mat.name} · ${light.name} · ${totalMass.toLocaleString('vi-VN')} g`}
      footer={
        tab === 'order' ? (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-ink-muted">Tổng tạm tính ({quantity} bộ)</p>
              <p className="font-mono text-base font-semibold text-ink-primary tabular-nums">
                {formatVnd(totalPrice)}
              </p>
            </div>
            <Button
              type="submit"
              form="vortex-order-form"
              variant="primary"
              loading={submitting}
              disabled={viewState === 'locked'}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Đang lưu…' : 'Lưu cấu hình'}</span>
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-ink-secondary tabular-nums">
              {savedConfigs.length} cấu hình lưu cục bộ
            </span>
            <Button variant="primary" size="sm" onClick={() => setTab('order')}>
              Tạo cấu hình mới
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-4">
        <SegmentedTabs
          ariaLabel="Mục đặt cấu hình"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'order', label: 'Đặt cấu hình' },
            { value: 'saved', label: `Đã lưu (${savedConfigs.length})` },
          ]}
          className="w-full"
        />

        <PageTransition transitionKey={tab}>
          {tab === 'order' ? (
            viewState === 'locked' ? (
              <StatePanel
                icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
                title="Quyền chỉnh sửa bị khóa"
                description="Tài khoản chỉ được xem cấu hình. Liên hệ quản trị xưởng để cấp quyền lưu."
                tone="warn"
                actionLabel="Chuyển về chế độ đầy đủ"
                onAction={() => onChangeViewState('populated')}
                className="mx-auto"
              />
            ) : (
              <form id="vortex-order-form" onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                <Field id="cfg-label" label="Tên cấu hình dự án" error={errors.label}>
                  <Input
                    id="cfg-label"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="VD: Quay tư liệu Cầu Long Biên"
                    invalid={Boolean(errors.label)}
                  />
                </Field>

                <Field id="cfg-owner" label="Người phụ trách" error={errors.owner}>
                  <Input
                    id="cfg-owner"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    placeholder="Họ và tên đầy đủ"
                    invalid={Boolean(errors.owner)}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field id="cfg-qty" label="Số lượng bộ" error={errors.qty}>
                    <Input
                      id="cfg-qty"
                      type="number"
                      min={1}
                      max={50}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      invalid={Boolean(errors.qty)}
                      className="tabular-nums"
                    />
                  </Field>
                  <Field id="cfg-unit" label="Hình thức trang bị">
                    <Combobox
                      id="cfg-unit"
                      value={unitMode}
                      onChange={setUnitMode}
                      options={UNIT_OPTIONS}
                      ariaLabel="Hình thức trang bị"
                    />
                  </Field>
                </div>

                <Field id="cfg-hub" label="Điểm bàn giao thiết bị">
                  <Combobox
                    id="cfg-hub"
                    value={deliveryHub}
                    onChange={setDeliveryHub}
                    options={DELIVERY_OPTIONS}
                    searchable
                    searchPlaceholder="Tìm thành phố hoặc xưởng…"
                    ariaLabel="Điểm bàn giao thiết bị"
                  />
                </Field>
              </form>
            )
          ) : savedConfigs.length === 0 ? (
            <StatePanel
              icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
              title="Chưa có cấu hình nào"
              description="Lưu thông số hiện tại để so sánh hoặc gửi báo giá nhanh."
              actionLabel="Tạo cấu hình"
              onAction={() => setTab('order')}
              className="mx-auto"
            />
          ) : (
            <ul className="divide-y divide-studio-border border-y border-studio-border">
              {savedConfigs.map((cfg) => {
                const cfgMat = getMaterial(cfg.materialId);
                return (
                  <li key={cfg.id} className="flex items-start justify-between gap-2 py-3">
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onApplyConfig(cfg)}
                        className="block w-full text-left text-xs font-medium leading-[1.4] text-ink-primary transition-colors duration-150 ease-micro hover:text-accent"
                      >
                        {cfg.label}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-muted tabular-nums">
                        <CopyableValue variant="chip" value={cfg.id} />
                        <span>
                          {cfg.owner} · {cfgMat.name} · ×{cfg.quantity} · {cfg.updatedAt}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteConfig(cfg.id)}
                      aria-label={`Xóa ${cfg.label}`}
                      className="shrink-0 text-ink-muted hover:text-[#FCA5A5]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </PageTransition>
      </div>
    </OverlaySurface>
  );
}
