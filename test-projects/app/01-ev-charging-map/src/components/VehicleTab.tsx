import { useState } from 'react';
import { CarFront, CreditCard, Fingerprint, Lock, ShieldCheck } from 'lucide-react';
import { VEHICLE_PROFILE } from '../data/evData';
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
}

const ROLE_OPTIONS: { value: 'owner' | 'guest'; label: string }[] = [
  { value: 'owner', label: 'Chủ xe (Mở khóa)' },
  { value: 'guest', label: 'Khách mượn xe' },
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
      }, 480);
    }, 520);
  };

  return (
    <div className="px-3.5 py-3 space-y-3">
      {/* Saved EV vehicle card */}
      <div className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[12px] font-medium text-accent leading-[1.4]">
              <CarFront className="w-4 h-4" strokeWidth={1.5} />
              Xe mặc định
            </div>
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink leading-[1.35] mt-0.5">
              {VEHICLE_PROFILE.model}
            </h2>
            <p className="text-[12.5px] text-ink-muted leading-[1.4]">
              {VEHICLE_PROFILE.trim}
            </p>
          </div>
          <StatusBadge
            tone={isRoleLocked ? 'warn' : 'ok'}
            label={isRoleLocked ? 'Đang khóa trụ' : 'Sẵn sàng sạc'}
          />
        </div>

        {/* Copyable vehicle identifiers (plate + VIN) */}
        <div className="ml-1 pl-3 border-l-2 border-accent-line space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] text-ink-muted">Biển kiểm soát</span>
            <CopyableValue value={VEHICLE_PROFILE.plate} label="biển số xe" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-line">
            <span className="text-[12.5px] text-ink-muted">Số khung VIN</span>
            <CopyableValue value={VEHICLE_PROFILE.vin} label="số khung VIN" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-line">
          <div>
            <div className="text-[11.5px] text-ink-subtle leading-[1.35]">Dung lượng</div>
            <div className="text-[14px] font-mono font-semibold text-ink tabular-nums leading-[1.4]">
              {VEHICLE_PROFILE.batteryKwh} kWh
            </div>
          </div>
          <div className="pl-2.5 border-l border-line">
            <div className="text-[11.5px] text-ink-subtle leading-[1.35]">DC tối đa</div>
            <div className="text-[14px] font-mono font-semibold text-ink tabular-nums leading-[1.4]">
              {VEHICLE_PROFILE.maxDcKw} kW
            </div>
          </div>
          <div className="pl-2.5 border-l border-line">
            <div className="text-[11.5px] text-ink-subtle leading-[1.35]">Độ bền pin</div>
            <div className="text-[14px] font-mono font-semibold text-accent tabular-nums leading-[1.4]">
              {VEHICLE_PROFILE.batteryHealthPct}%
            </div>
          </div>
        </div>
      </div>

      {/* Connector Security & Role/Permission Lock */}
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Fingerprint className="w-4 h-4 text-accent shrink-0 mt-1" strokeWidth={1.5} />
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink leading-[1.4]">
                Khóa trụ bằng Face ID / Mã PIN
              </div>
              <div className="text-[12.5px] text-ink-muted leading-[1.4]">
                Chặn cấp dòng khi giao xe cho khách
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={faceIdLockEnabled}
            aria-label="Bật khóa trụ bằng Face ID hoặc mã PIN"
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
          <div className="text-[12px] font-semibold uppercase tracking-[0.04em] text-ink-subtle leading-[1.4]">
            Quyền điều khiển phiên sạc
          </div>
          <SegmentedTabs
            value={guestMode ? 'guest' : 'owner'}
            options={ROLE_OPTIONS}
            onChange={(role) => onChangeGuestMode(role === 'guest')}
            ariaLabel="Chế độ quyền sử dụng xe"
          />
        </div>

        {isRoleLocked && (
          <div className="rounded-xl border border-status-warn/30 bg-status-warn-bg p-3 space-y-2.5">
            <div className="flex items-start gap-2">
              <Lock className="w-4 h-4 shrink-0 text-status-warn mt-0.5" strokeWidth={1.6} />
              <div className="text-[12.5px] leading-[1.45]">
                <div className="font-semibold text-status-warn">
                  Quyền thanh toán & mở trụ đang bị khóa
                </div>
                <p className="text-ink-muted mt-0.5">
                  Tài khoản khách chỉ xem được bản đồ và lịch sử công khai.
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
              Xác thực Face ID / PIN chủ xe
            </Button>
          </div>
        )}
      </div>

      {/* Payment wallet & collapsible technical profile */}
      <div className="rounded-2xl border border-line bg-surface px-4 py-2 space-y-1">
        <div className="flex items-center justify-between gap-2 py-2 border-b border-line">
          <div className="flex items-center gap-2 min-w-0">
            <CreditCard className="w-4 h-4 text-ink-subtle shrink-0" strokeWidth={1.5} />
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-ink leading-[1.4]">
                {VEHICLE_PROFILE.defaultPayment}
              </div>
              <div className="text-[12px] text-ink-muted leading-[1.4]">
                {isRoleLocked ? 'Bị khóa thay đổi bởi chủ xe' : 'Tự động trừ sau khi ngắt súng'}
              </div>
            </div>
          </div>
          <StatusBadge
            tone={isRoleLocked ? 'neutral' : 'ok'}
            label={isRoleLocked ? 'Khóa sửa' : 'Đã liên kết'}
          />
        </div>

        <Collapsible
          indent
          trigger={
            <span className="text-[13.5px] font-semibold text-ink leading-[1.4]">
              Thông số sạc & hồ sơ chủ xe
            </span>
          }
        >
          <div className="space-y-1.5 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Chủ phương tiện</span>
              <span className="font-medium text-ink">{VEHICLE_PROFILE.ownerName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Chuẩn đầu nối</span>
              <span className="font-mono text-ink">{VEHICLE_PROFILE.connectorStandard}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Odometer đồng bộ</span>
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
