import React from 'react';
import { Clock, Lock, Minus, Plus, X } from 'lucide-react';
import {
  getDeviceStateSummary,
  getDeviceWatts,
  ROOM_LABELS,
  TIMER_OPTIONS,
  formatWatts,
} from '../data/smartHomeData';
import type { SmartDevice, TimerPreset } from '../types';
import { DeviceIcon } from './DeviceIcon';
import { MaterialSwitch } from './MaterialSwitch';
import { Button } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

interface DeviceControlSheetProps {
  device: SmartDevice | null;
  guestLocked: boolean;
  isOffline: boolean;
  onClose: () => void;
  onTogglePower: (deviceId: string) => void;
  onChangeValue: (deviceId: string, nextValue: number) => void;
  onChangeTimer: (deviceId: string, timer: TimerPreset) => void;
  onJumpToUnlock: () => void;
}

function getSliderTitle(kind: SmartDevice['kind']): string {
  switch (kind) {
    case 'ac':
      return 'Nhiệt độ mục tiêu';
    case 'light':
      return 'Độ sáng đèn';
    case 'purifier':
      return 'Tốc độ quạt lọc';
    case 'curtain':
      return 'Độ mở rèm';
    case 'heater':
      return 'Nhiệt độ nước nóng';
    case 'outlet':
      return 'Mức công suất giới hạn';
  }
}

export const DeviceControlSheet: React.FC<DeviceControlSheetProps> = ({
  device,
  guestLocked,
  isOffline,
  onClose,
  onTogglePower,
  onChangeValue,
  onChangeTimer,
  onJumpToUnlock,
}) => {
  const displayDevice = useRetainedValue(device);
  const isOpen = Boolean(device);

  if (!displayDevice) return null;

  const isLocked = Boolean(guestLocked && displayDevice.guestLockable);
  const watts = getDeviceWatts(displayDevice);
  const summary = getDeviceStateSummary(displayDevice);
  const controlsDisabled = isLocked || !displayDevice.isOn;

  const stepDown = () => {
    if (controlsDisabled) return;
    const next = Math.max(displayDevice.min, displayDevice.value - displayDevice.step);
    onChangeValue(displayDevice.id, next);
  };

  const stepUp = () => {
    if (controlsDisabled) return;
    const next = Math.min(displayDevice.max, displayDevice.value + displayDevice.step);
    onChangeValue(displayDevice.id, next);
  };

  return (
    <OverlaySurface
      open={isOpen}
      onClose={onClose}
      ariaLabel={`Điều khiển ${displayDevice.name}`}
      placement="bottom-sheet"
      contained
    >
      <div className="px-4 pt-2 pb-4 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5 pt-1">
            <DeviceIcon
              kind={displayDevice.kind}
              className={`h-5 w-5 shrink-0 ${displayDevice.isOn ? 'text-accent' : 'text-ink-2'}`}
            />
            <div className="min-w-0">
              <h2 className="text-[16px] font-semibold leading-[1.4] text-ink truncate">
                {displayDevice.name}
              </h2>
              <p className="text-[12px] leading-[1.4] text-ink-2">
                {ROOM_LABELS[displayDevice.room]} ·{' '}
                <span className="font-mono tabular-nums">{summary}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng điều khiển"
            className="inline-flex h-[48px] w-[48px] -mr-2 shrink-0 items-center justify-center rounded-xl text-ink-2 hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Permission / Role-Locked State Banner */}
        {isLocked && (
          <div className="rounded-2xl border border-status-warn-dot/30 bg-status-warn-bg p-3 flex items-center justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <Lock
                strokeWidth={1.5}
                className="h-4 w-4 mt-0.5 shrink-0 text-status-warn-ink"
                aria-hidden="true"
              />
              <p className="text-[12.5px] font-medium leading-[1.4] text-status-warn-ink">
                Đang khóa trẻ em / Khách cho thiết bị công suất lớn.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onClose();
                onJumpToUnlock();
              }}
              className="shrink-0"
            >
              Mở khóa
            </Button>
          </div>
        )}

        {/* Primary Power + Live Telemetry Row */}
        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface/70 px-3.5 py-2">
          <div>
            <p className="text-[12px] font-medium leading-[1.4] text-ink-2">
              Nguồn &amp; công suất tức thời
            </p>
            <p className="font-mono text-[18px] font-semibold leading-[1.3] tabular-nums text-ink">
              {formatWatts(watts)}
              <span className="ml-2 font-sans text-[12px] font-medium text-ink-2">
                {displayDevice.isOn ? 'Đang hoạt động' : 'Đang tắt'}
              </span>
            </p>
          </div>
          <MaterialSwitch
            checked={displayDevice.isOn}
            locked={isLocked}
            onChange={() => onTogglePower(displayDevice.id)}
            ariaLabel={`Bật hoặc tắt ${displayDevice.name}`}
          />
        </div>

        {/* Tactile Value Control Slider + Precision Step Buttons */}
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <label
              htmlFor="device-control-slider"
              className="text-[13px] font-medium leading-[1.4] text-ink-2"
            >
              {getSliderTitle(displayDevice.kind)}
            </label>
            <span className="font-mono text-[16px] font-semibold leading-[1.35] tabular-nums text-accent">
              {displayDevice.value}
              {displayDevice.unit}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={stepDown}
              disabled={controlsDisabled || displayDevice.value <= displayDevice.min}
              aria-label="Giảm giá trị"
              className="inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-high disabled:opacity-45 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Minus strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            </button>

            <input
              id="device-control-slider"
              type="range"
              min={displayDevice.min}
              max={displayDevice.max}
              step={displayDevice.step}
              value={displayDevice.value}
              disabled={controlsDisabled}
              onChange={(e) => onChangeValue(displayDevice.id, Number(e.target.value))}
              className="m3-slider flex-1"
            />

            <button
              type="button"
              onClick={stepUp}
              disabled={controlsDisabled || displayDevice.value >= displayDevice.max}
              aria-label="Tăng giá trị"
              className="inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-high disabled:opacity-45 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Plus strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex justify-between px-14 font-mono text-[11px] tabular-nums text-ink-3">
            <span>
              {displayDevice.min}
              {displayDevice.unit}
            </span>
            <span>
              {displayDevice.max}
              {displayDevice.unit}
            </span>
          </div>
        </div>

        {/* Timer Presets */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[13px] font-medium leading-[1.4] text-ink-2">
            <Clock strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            <span>Hẹn giờ tự tắt</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {TIMER_OPTIONS.map((preset) => {
              const selected = displayDevice.timer === preset.id;
              return (
                <Button
                  key={preset.id}
                  variant="secondary"
                  size="sm"
                  active={selected}
                  disabled={isLocked || isOffline}
                  onClick={() => onChangeTimer(displayDevice.id, preset.id)}
                  className="px-1.5 text-[12px]"
                >
                  {preset.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Matter Device ID Metadata Row */}
        <div className="flex items-center justify-between border-t border-line pt-2.5">
          <div>
            <p className="text-[12px] font-medium leading-[1.4] text-ink-2">Mã thiết bị Matter</p>
            <p className="font-mono text-[11px] tabular-nums text-ink-3">
              Hôm nay: {displayDevice.todayKwh.toFixed(1)} kWh
            </p>
          </div>
          <CopyableValue value={displayDevice.matterId} label="Mã thiết bị Matter" />
        </div>
      </div>
    </OverlaySurface>
  );
};
