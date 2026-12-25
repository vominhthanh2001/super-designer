import { useState } from 'react';
import { CarFront, CreditCard, Fingerprint, Lock, ShieldCheck } from 'lucide-react';
import { VEHICLE_PROFILE, type PreviewMode } from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { StatusBadge } from './ui/StatusBadge';

interface VehicleTabProps {
  faceIdLockEnabled: boolean;
  onToggleFaceIdLock: () => void;
  guestMode: boolean;
  onChangeGuestMode: (isGuest: boolean) => void;
  previewMode: PreviewMode;
  onChangePreviewMode: (mode: PreviewMode) => void;
}

const ROLE_OPTIONS: { value: 'owner' | 'guest'; label: string }[] = [
  { value: 'owner', label: 'Chủ xe' },
  { value: 'guest', label: 'Người mượn xe' },
];

export function VehicleTab({
  faceIdLockEnabled,
  onToggleFaceIdLock,
  guestMode,
  onChangeGuestMode,
}: VehicleTabProps) {
  const [unlockState, setUnlockState] = useState<ButtonActionState>('idle');

  const isRoleLocked = guestMode && faceIdLockEnabled;

  const handleFaceIdUnlock = () => {
    if (unlockState !== 'idle') return;
    setUnlockState('loading');
    window.setTimeout(() => {
      setUnlockState('success');
      window.setTimeout(() => {
        onChangeGuestMode(false);
        setUnlockState('idle');
      }, 460);
    }, 500);
  };

  return (
    <div className="px-4 py-3.5 space-y-3.5">
      {/* Everyday Vehicle Summary Card (Verdict-First, human outcomes upfront) */}
      <div className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[12px] font-medium text-accent leading-[1.4]">
              <CarFront className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              Xe đang dùng
            </div>
            <h2 className="text-[17.5px] font-semibold tracking-[-0.01em] text-ink leading-[1.35] mt-0.5">
              {VEHICLE_PROFILE.model}
            </h2>
            <p className="text-[13px] text-ink-muted leading-[1.4] mt-0.5 tabular-nums">
              Sạc đầy đi khoảng {VEHICLE_PROFILE.fullRangeKm} km · Pin khỏe {VEHICLE_PROFILE.batteryHealthPct}%
            </p>
          </div>
          <StatusBadge
            tone={isRoleLocked ? 'warn' : 'ok'}
            label={isRoleLocked ? 'Đang khóa' : 'Sẵn sàng'}
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
          <span className="text-[13px] text-ink-muted">Biển số xe</span>
          <CopyableValue value={VEHICLE_PROFILE.plate} label="biển số xe" />
        </div>
      </div>

      {/* Lending & Connector Security */}
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Fingerprint className="w-4 h-4 text-accent shrink-0 mt-1" strokeWidth={1.5} aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink leading-[1.4]">
                Khóa sạc khi cho mượn xe
              </div>
              <div className="text-[12.5px] text-ink-muted leading-[1.4]">
                Cần Face ID hoặc mã PIN khi sạc
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={faceIdLockEnabled}
            aria-label="Bật khóa sạc khi cho mượn xe"
            onClick={onToggleFaceIdLock}
            className="min-w-[52px] min-h-[44px] inline-flex items-center justify-end shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-xl"
          >
            <span
              className={[
                'w-12 h-7 rounded-full p-0.5 inline-flex items-center transition-colors duration-200',
                faceIdLockEnabled ? 'bg-accent' : 'bg-line-strong',
              ].join(' ')}
            >
              <span
                className={[
                  'w-6 h-6 rounded-full bg-surface shadow-card transition-transform duration-200',
                  faceIdLockEnabled ? 'translate-x-5' : 'translate-x-0',
                ].join(' ')}
              />
            </span>
          </button>
        </div>

        <div className="pt-2.5 border-t border-line space-y-2">
          <div className="text-[12.5px] font-medium text-ink-muted leading-[1.4]">
            Ai đang lái xe lúc này?
          </div>
          <SegmentedTabs
            value={guestMode ? 'guest' : 'owner'}
            options={ROLE_OPTIONS}
            onChange={(role) => onChangeGuestMode(role === 'guest')}
            ariaLabel="Chế độ người đang lái xe"
          />
        </div>

        {isRoleLocked && (
          <div className="rounded-xl border border-status-warn/30 bg-status-warn-bg p-3 space-y-2.5">
            <div className="flex items-start gap-2">
              <Lock className="w-4 h-4 shrink-0 text-status-warn mt-0.5" strokeWidth={1.6} aria-hidden="true" />
              <div className="text-[12.5px] leading-[1.45]">
                <div className="font-semibold text-status-warn">
                  Đang chặn bắt đầu sạc & đổi ví
                </div>
                <p className="text-ink-muted mt-0.5">
                  Người mượn xe vẫn xem được bản đồ trạm sạc gần đây.
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              fullWidth
              actionState={unlockState}
              icon={<ShieldCheck className="w-4 h-4" strokeWidth={1.5} />}
              onClick={handleFaceIdUnlock}
            >
              Mở khóa bằng Face ID / PIN
            </Button>
          </div>
        )}
      </div>

      {/* Default Payment & Progressive Technical Specs */}
      <div className="rounded-2xl border border-line bg-surface px-4 py-2 space-y-1">
        <div className="flex items-center justify-between gap-2 py-2 border-b border-line">
          <div className="flex items-center gap-2.5 min-w-0">
            <CreditCard className="w-4 h-4 text-ink-subtle shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-ink leading-[1.4]">
                {VEHICLE_PROFILE.defaultPayment}
              </div>
              <div className="text-[12px] text-ink-muted leading-[1.4]">
                {isRoleLocked ? 'Đang khóa thay đổi' : 'Tự trả tiền sau khi rút dây sạc'}
              </div>
            </div>
          </div>
          <StatusBadge
            tone={isRoleLocked ? 'neutral' : 'ok'}
            label={isRoleLocked ? 'Đã khóa' : 'Đang dùng'}
          />
        </div>

        <Collapsible
          indent
          trigger={
            <span className="text-[13.5px] font-semibold text-ink leading-[1.4]">
              Thông số kỹ thuật xe
            </span>
          }
        >
          <div className="space-y-1.5 text-[12.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">Số khung (VIN)</span>
              <CopyableValue value={VEHICLE_PROFILE.vin} label="số khung VIN" />
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Chủ xe</span>
              <span className="font-medium text-ink">{VEHICLE_PROFILE.ownerName}</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Dung lượng & sạc nhanh</span>
              <span className="font-mono tabular-nums text-ink">
                {VEHICLE_PROFILE.batteryKwh} kWh · {VEHICLE_PROFILE.maxDcKw} kW
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Đầu cắm</span>
              <span className="text-ink text-right">{VEHICLE_PROFILE.connectorStandard}</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Tổng quãng đường</span>
              <span className="font-mono tabular-nums text-ink">
                {VEHICLE_PROFILE.odometerKm.toLocaleString('vi-VN')} km
              </span>
            </div>
          </div>
        </Collapsible>
      </div>
    </div>
  );
}
