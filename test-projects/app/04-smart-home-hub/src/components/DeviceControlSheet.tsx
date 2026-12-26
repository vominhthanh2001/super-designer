import React from 'react';
import { Clock, Lock, Minus, Plus, X } from 'lucide-react';
import {
  BLENDED_RATE_USD,
  formatApproxHourlyUsd,
  formatUsd,
  formatWatts,
  getDeviceHumanStatus,
  getDevicePresets,
  getDeviceWatts,
  ROOM_LABELS,
  TIMER_OPTIONS,
} from '../data/smartHomeData';
import type { SmartDevice, TimerPreset } from '../types';
import { DeviceIcon } from './DeviceIcon';
import { MaterialSwitch } from './MaterialSwitch';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

interface DeviceControlSheetProps {
  device: SmartDevice | null;
  guestLocked: boolean;
  isOffline: boolean;
  onClose: () => void;
  onTogglePower: (deviceId: string, triggerEl?: HTMLElement) => void;
  onChangeValue: (deviceId: string, nextValue: number) => void;
  onChangeTimer: (deviceId: string, timer: TimerPreset) => void;
  onJumpToUnlock: () => void;
}

function getControlHeading(kind: SmartDevice['kind']): string {
  switch (kind) {
    case 'ac':
      return 'Target temperature';
    case 'light':
      return 'Brightness';
    case 'purifier':
      return 'Fan speed';
    case 'curtain':
      return 'Shade position';
    case 'heater':
      return 'Water temperature';
    case 'outlet':
      return 'Burner power';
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
  const humanStatus = getDeviceHumanStatus(displayDevice);
  const presets = getDevicePresets(displayDevice.kind);
  const controlsDisabled = isLocked || !displayDevice.isOn;
  const todayCostUsd = displayDevice.todayKwh * BLENDED_RATE_USD;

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
      ariaLabel={`Controls for ${displayDevice.name}`}
      placement="bottom-sheet"
      contained
    >
      <div className="space-y-4 px-4 pb-4 pt-2">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5 pt-1">
            <DeviceIcon
              kind={displayDevice.kind}
              className={`h-5 w-5 shrink-0 ${
                displayDevice.isOn ? 'text-accent' : 'text-ink-2'
              }`}
            />
            <div className="min-w-0">
              <h2 className="truncate text-[17px] font-semibold leading-[1.35] text-ink">
                {displayDevice.name}
              </h2>
              <p className="t-meta text-[13px] leading-[1.4] text-ink-2">
                {ROOM_LABELS[displayDevice.room]} · {humanStatus}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close device controls"
            className="-mr-2 inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl text-ink-2 hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Child / Elder Safety Lock Banner */}
        {isLocked && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-status-warn-dot/30 bg-status-warn-bg p-3">
            <div className="flex min-w-0 items-start gap-2">
              <Lock
                strokeWidth={1.5}
                className="mt-0.5 h-4 w-4 shrink-0 text-status-warn-ink"
                aria-hidden="true"
              />
              <p className="text-[13px] font-medium leading-[1.4] text-status-warn-ink">
                Safety lock is on to prevent accidental changes.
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
              Unlock
            </Button>
          </div>
        )}

        {/* Primary Power + Plain Money Cost Row */}
        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface/75 px-3.5 py-2.5">
          <div>
            <p className="text-[12.5px] font-medium leading-[1.4] text-ink-2">
              {displayDevice.isOn ? 'Device is on' : 'Device is off'}
            </p>
            <p className="mt-0.5 text-[15px] font-semibold leading-[1.35] tabular-nums text-ink">
              {displayDevice.kind === 'curtain'
                ? humanStatus
                : formatApproxHourlyUsd(watts)}
            </p>
          </div>
          <MaterialSwitch
            checked={displayDevice.isOn}
            locked={isLocked}
            onChange={(triggerEl) => onTogglePower(displayDevice.id, triggerEl)}
            ariaLabel={`Toggle ${displayDevice.name}`}
          />
        </div>

        {/* 1-Tap Comfort Presets */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <label
              htmlFor="device-control-slider"
              className="text-[13.5px] font-semibold leading-[1.4] text-ink"
            >
              {getControlHeading(displayDevice.kind)}
            </label>
            <span className="font-mono text-[17px] font-semibold leading-[1.35] tabular-nums text-accent">
              {displayDevice.value}
              {displayDevice.unit}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {presets.map((preset) => {
              const isSelected =
                displayDevice.isOn && displayDevice.value === preset.value;
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={controlsDisabled}
                  onClick={() => onChangeValue(displayDevice.id, preset.value)}
                  className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98] ${
                    isSelected
                      ? 'border-accent/45 bg-accent-soft text-accent-ink shadow-card-active'
                      : 'border-line bg-elevated text-ink shadow-pill hover:border-line-strong hover:bg-surface/60'
                  }`}
                >
                  <span className="text-[12.5px] font-semibold leading-[1.38]">
                    {preset.label}
                  </span>
                  {preset.sublabel && (
                    <span className="font-mono text-[11.5px] leading-[1.35] tabular-nums text-ink-2">
                      {preset.sublabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Large - / Slider / + Fine Adjustment */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={stepDown}
              disabled={controlsDisabled || displayDevice.value <= displayDevice.min}
              aria-label="Decrease"
              className="inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-high disabled:opacity-45 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Minus strokeWidth={1.7} className="h-4 w-4" aria-hidden="true" />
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
              className="m3-slider flex-1 text-base"
            />

            <button
              type="button"
              onClick={stepUp}
              disabled={controlsDisabled || displayDevice.value >= displayDevice.max}
              aria-label="Increase"
              className="inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-high disabled:opacity-45 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Plus strokeWidth={1.7} className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Auto-Off Timer Presets */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[13.5px] font-semibold leading-[1.4] text-ink">
            <Clock strokeWidth={1.5} className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Auto-off timer</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {TIMER_OPTIONS.map((preset) => {
              const selected = displayDevice.timer === preset.id;
              return (
                <Button
                  key={preset.id}
                  variant="secondary"
                  size="xs"
                  active={selected}
                  disabled={isLocked || isOffline}
                  onClick={() => onChangeTimer(displayDevice.id, preset.id)}
                >
                  {preset.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Progressive Disclosure: Technical & Electrical Details */}
        <div className="border-t border-line pt-1">
          <Collapsible
            defaultOpen={false}
            indent
            title="Energy & device details"
            trailing={formatUsd(todayCostUsd)}
          >
            <div className="divide-y divide-line text-[13px]">
              <div className="flex items-center justify-between py-2">
                <span className="text-ink-2">Today&apos;s spend</span>
                <span className="font-mono font-semibold tabular-nums text-ink">
                  {formatUsd(todayCostUsd)} ({displayDevice.todayKwh.toFixed(1)} kWh)
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-ink-2">Current draw</span>
                <span className="font-mono font-medium tabular-nums text-ink">
                  {formatWatts(watts)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-ink-2">Device ID</span>
                <CopyableValue value={displayDevice.matterId} label="Device ID" />
              </div>
            </div>
          </Collapsible>
        </div>
      </div>
    </OverlaySurface>
  );
};
