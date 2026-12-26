import { useState } from 'react';
import { CarFront, CreditCard, Fingerprint, Lock, ShieldCheck } from 'lucide-react';
import { PAYMENT_METHODS, VEHICLE_PROFILE } from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { Combobox } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { StatusBadge } from './ui/StatusBadge';

interface VehicleTabProps {
  faceIdLockEnabled: boolean;
  onToggleFaceIdLock: () => void;
  guestMode: boolean;
  onChangeGuestMode: (isGuest: boolean) => void;
  paymentMethod: string;
  onChangePaymentMethod: (method: string) => void;
}

const ROLE_OPTIONS: { value: 'owner' | 'guest'; label: string }[] = [
  { value: 'owner', label: 'Owner' },
  { value: 'guest', label: 'Guest driver' },
];

export function VehicleTab({
  faceIdLockEnabled,
  onToggleFaceIdLock,
  guestMode,
  onChangeGuestMode,
  paymentMethod,
  onChangePaymentMethod,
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
              Active vehicle
            </div>
            <h2 className="text-[17.5px] font-semibold tracking-[-0.015em] text-ink leading-[1.35] mt-0.5">
              {VEHICLE_PROFILE.model}
            </h2>
            <p className="text-[13px] text-ink-muted leading-[1.4] mt-0.5 tabular-nums">
              ~{VEHICLE_PROFILE.fullRangeMi} mi range · {VEHICLE_PROFILE.batteryHealthPct}% battery
              health
            </p>
          </div>
          <StatusBadge
            tone={isRoleLocked ? 'warn' : 'ok'}
            label={isRoleLocked ? 'Locked' : 'Ready'}
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
          <span className="text-[13px] text-ink-muted">License plate</span>
          <CopyableValue value={VEHICLE_PROFILE.plate} label="license plate" />
        </div>
      </div>

      {/* Lending & Connector Security */}
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Fingerprint
              className="w-4 h-4 text-accent shrink-0 mt-1"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink leading-[1.4]">
                Lock charging for guest drivers
              </div>
              <div className="text-[12.5px] text-ink-muted leading-[1.4]">
                Require Face ID or PIN to charge
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={faceIdLockEnabled}
            aria-label="Toggle guest charging lock"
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
            Who is driving right now?
          </div>
          <SegmentedTabs
            value={guestMode ? 'guest' : 'owner'}
            options={ROLE_OPTIONS}
            onChange={(role) => onChangeGuestMode(role === 'guest')}
            ariaLabel="Current driver mode"
          />
        </div>

        {isRoleLocked && (
          <div className="rounded-xl border border-status-warn/30 bg-status-warn-bg p-3 space-y-2.5">
            <div className="flex items-start gap-2">
              <Lock
                className="w-4 h-4 shrink-0 text-status-warn mt-0.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <div className="text-[12.5px] leading-[1.45]">
                <div className="font-semibold text-status-warn">
                  Charging & wallet changes paused
                </div>
                <p className="text-ink-muted mt-0.5">
                  Guest drivers can still browse nearby chargers on the map.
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
              Unlock with Face ID / PIN
            </Button>
          </div>
        )}
      </div>

      {/* Default Payment & Progressive Technical Specs */}
      <div className="rounded-2xl border border-line bg-surface px-4 py-2 space-y-1">
        <div className="py-2.5 border-b border-line space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <CreditCard
                className="w-4 h-4 text-ink-subtle shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold text-ink leading-[1.4]">
                  Default payment
                </div>
                <div className="text-[12px] text-ink-muted leading-[1.4]">
                  {isRoleLocked ? 'Payment changes locked' : 'Auto-pay after unplugging'}
                </div>
              </div>
            </div>
            <StatusBadge
              tone={isRoleLocked ? 'neutral' : 'ok'}
              label={isRoleLocked ? 'Locked' : 'Active'}
            />
          </div>
          <Combobox
            value={paymentMethod}
            options={PAYMENT_METHODS}
            onChange={onChangePaymentMethod}
            disabled={isRoleLocked}
            ariaLabel="Default payment method"
          />
        </div>

        <Collapsible
          indent
          trigger={
            <span className="text-[13.5px] font-semibold text-ink leading-[1.4]">
              Vehicle specifications
            </span>
          }
        >
          <div className="space-y-1.5 text-[12.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">VIN</span>
              <CopyableValue value={VEHICLE_PROFILE.vin} label="VIN" />
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Owner</span>
              <span className="font-medium text-ink">{VEHICLE_PROFILE.ownerName}</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Battery & max DC</span>
              <span className="font-mono tabular-nums text-ink">
                {VEHICLE_PROFILE.batteryKwh} kWh · {VEHICLE_PROFILE.maxDcKw} kW
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Connectors</span>
              <span className="text-ink text-right">{VEHICLE_PROFILE.connectorStandard}</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Odometer</span>
              <span className="font-mono tabular-nums text-ink">
                {VEHICLE_PROFILE.odometerMi.toLocaleString('en-US')} mi
              </span>
            </div>
          </div>
        </Collapsible>
      </div>
    </div>
  );
}
