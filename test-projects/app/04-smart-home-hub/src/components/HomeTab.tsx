import React from 'react';
import {
  ChevronRight,
  DoorOpen,
  Leaf,
  Lock,
  LogOut,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import {
  formatApproxHourlyUsd,
  formatUsd,
  getClimateComfortWord,
  getDeviceHumanStatus,
  getRoomComfortSummary,
  ROOM_LABELS,
} from '../data/smartHomeData';
import type { RoomFilter, SceneId, SmartDevice } from '../types';
import { DeviceIcon } from './DeviceIcon';
import { MaterialSwitch } from './MaterialSwitch';
import { Button, type ButtonActionState } from './ui/Button';
import { SegmentedTabs, type TabOption } from './ui/SegmentedTabs';

interface HomeTabProps {
  devices: SmartDevice[];
  roomFilter: RoomFilter;
  onRoomFilterChange: (room: RoomFilter) => void;
  totalWatts: number;
  estimatedUsd: number;
  dailyBudgetUsd: number;
  ambientTempF: number;
  humidityPct: number;
  guestLocked: boolean;
  activeScene: SceneId | null;
  sceneStates: Record<SceneId, ButtonActionState>;
  onTriggerScene: (scene: SceneId) => void;
  onToggleDevice: (deviceId: string) => void;
  onOpenDevice: (deviceId: string) => void;
  onGoToEnergy: () => void;
}

const SCENE_ITEMS: {
  id: SceneId;
  label: string;
  Icon: LucideIcon;
}[] = [
  { id: 'leave', label: 'Leave Home', Icon: LogOut },
  { id: 'arrive', label: 'Arrive Home', Icon: DoorOpen },
  { id: 'sleep', label: 'Goodnight', Icon: Moon },
  { id: 'eco', label: 'Eco Save', Icon: Leaf },
];

const ROOM_TABS: TabOption<RoomFilter>[] = [
  { id: 'all', label: 'All' },
  { id: 'living', label: 'Living Room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'kitchen', label: 'Kitchen' },
];

export const HomeTab: React.FC<HomeTabProps> = ({
  devices,
  roomFilter,
  onRoomFilterChange,
  totalWatts,
  estimatedUsd,
  dailyBudgetUsd,
  ambientTempF,
  humidityPct,
  guestLocked,
  activeScene,
  sceneStates,
  onTriggerScene,
  onToggleDevice,
  onOpenDevice,
  onGoToEnergy,
}) => {
  const activeCount = devices.filter((d) => d.isOn).length;
  const filteredDevices =
    roomFilter === 'all'
      ? devices
      : devices.filter((d) => d.room === roomFilter);
  const isHighLoad = totalWatts >= 3400;
  const budgetRatio = Math.max(0.06, Math.min(1, estimatedUsd / dailyBudgetUsd));
  const meterClipRight = `${(100 - budgetRatio * 100).toFixed(1)}%`;
  const comfortWord = getClimateComfortWord(ambientTempF, humidityPct);

  const verdictHeadline =
    activeCount === 0
      ? 'Everything is off, ready to head out'
      : isHighLoad
        ? 'Several high-draw appliances running'
        : ambientTempF <= 66
          ? 'Home is cozy, power spend is low'
          : 'Home is cool, power spend is low';

  return (
    <div className="space-y-3 px-3 py-2.5">
      {/* Verdict-First Home Comfort & Daily Energy Card */}
      <section
        aria-label="Home comfort and daily spend"
        className="rounded-[20px] border border-line bg-elevated p-3.5 shadow-card"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <h1 className="t-verdict [text-wrap:balance] text-[16.5px] font-semibold leading-[1.3] tracking-[-0.018em] text-ink">
              {verdictHeadline}
            </h1>
            <p className="t-meta mt-0.5 text-[12.5px] leading-[1.4] text-ink-2">
              {comfortWord} ·{' '}
              <span className="font-mono font-medium tabular-nums text-ink">
                {ambientTempF}°F
              </span>
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold leading-[1.4] ${
              isHighLoad
                ? 'border-status-warn-dot/25 bg-status-warn-bg text-status-warn-ink'
                : 'border-accent/20 bg-accent-soft text-accent-ink'
            }`}
          >
            <Sun strokeWidth={1.65} className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{activeCount} active</span>
          </span>
        </div>

        {/* Single Reference Daily Spend Band */}
        <div className="mt-3 space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="t-meta text-[12.5px] font-medium leading-[1.4] text-ink-2">
              Today&apos;s spend
            </span>
            <div className="flex items-baseline gap-1 font-mono tabular-nums">
              <span className="text-[15.5px] font-semibold leading-[1.3] text-ink">
                {formatUsd(estimatedUsd)}
              </span>
              <span className="text-[12px] text-ink-3">
                / {formatUsd(dailyBudgetUsd)}
              </span>
            </div>
          </div>

          <div
            className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-high/90 ring-1 ring-inset ring-ink/[0.06] p-[1.5px]"
            aria-hidden="true"
          >
            <div
              className={`meter-fill h-full w-full rounded-full ${
                isHighLoad ? 'bg-status-warn-dot' : 'bg-accent'
              }`}
              style={{
                clipPath: `inset(0 ${meterClipRight} 0 0 round 9999px)`,
              }}
            />
          </div>
        </div>

        {/* Live Hourly Spend & Quick Jump to Energy Tab */}
        <div className="mt-2.5 -mb-1 border-t border-line pt-1">
          <button
            type="button"
            onClick={onGoToEnergy}
            className="group flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="t-meta text-[12.5px] font-medium leading-[1.4] text-ink-2 tabular-nums">
              {formatApproxHourlyUsd(totalWatts)}
            </span>
            <span className="inline-flex items-center gap-0.5 text-[12.5px] font-semibold leading-[1.4] text-accent">
              <span>View usage</span>
              <ChevronRight
                strokeWidth={1.75}
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </section>

      {/* One-Tap Family Scenes */}
      <section aria-label="One-tap scenes" className="space-y-1.5">
        <h2 className="px-0.5 text-[12.5px] font-semibold leading-[1.35] text-ink-2">
          One-tap scenes
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {SCENE_ITEMS.map(({ id, label, Icon }) => (
            <Button
              key={id}
              variant="secondary"
              size="md"
              active={activeScene === id}
              actionState={sceneStates[id]}
              icon={
                <Icon
                  strokeWidth={1.65}
                  className={`h-[17px] w-[17px] ${
                    activeScene === id ? 'text-accent-ink' : 'text-accent'
                  }`}
                />
              }
              onClick={() => onTriggerScene(id)}
              className="min-h-[48px] justify-start rounded-[14px] px-3 text-[13.5px] font-semibold"
            >
              {label}
            </Button>
          ))}
        </div>
      </section>

      {/* Physical Room Filter */}
      <section aria-label="Filter devices by room" className="space-y-2.5">
        <SegmentedTabs
          options={ROOM_TABS}
          value={roomFilter}
          onChange={onRoomFilterChange}
          ariaLabel="Filter devices by room"
        />

        {roomFilter !== 'all' && (
          <p className="t-meta px-1 text-[12.5px] font-medium leading-[1.4] text-ink-2">
            {ROOM_LABELS[roomFilter]} ·{' '}
            {getRoomComfortSummary(roomFilter, devices)}
          </p>
        )}

        {/* 2-Column Tactile Device Grid — Crisp Single-Line Titles */}
        <div key={roomFilter} className="page-fade grid grid-cols-2 gap-2.5">
          {filteredDevices.map((device) => {
            const humanStatus = getDeviceHumanStatus(device);
            const isLocked = Boolean(guestLocked && device.guestLockable);

            return (
              <div
                key={device.id}
                className={`relative flex flex-col justify-between rounded-[18px] border p-3 transition-colors duration-150 ${
                  device.isOn
                    ? 'border-accent/30 bg-elevated shadow-card-active'
                    : 'border-line bg-surface/90'
                }`}
              >
                {/* Cue 1 & 3: Icon + 48px Muscle-Memory Switch */}
                <div className="-mr-1 -mt-1 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 pl-0.5">
                    <DeviceIcon
                      kind={device.kind}
                      className={`h-[19px] w-[19px] ${
                        device.isOn ? 'text-accent' : 'text-ink-3'
                      }`}
                    />
                    {isLocked && (
                      <Lock
                        strokeWidth={1.65}
                        className="h-3.5 w-3.5 text-status-warn-dot"
                        aria-label="Safety locked"
                      />
                    )}
                  </div>
                  <MaterialSwitch
                    checked={device.isOn}
                    locked={isLocked}
                    stopPropagation
                    onChange={() => onToggleDevice(device.id)}
                    ariaLabel={`Toggle ${device.name}`}
                  />
                </div>

                {/* Cue 1 & 2: Single-Line Device Name + Plain Human Comfort Status */}
                <button
                  type="button"
                  onClick={() => onOpenDevice(device.id)}
                  className="group mt-1.5 flex min-h-[48px] w-full flex-col justify-between rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <p className="t-card-title truncate whitespace-nowrap text-[14px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink group-hover:text-accent">
                    {device.name}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-1 border-t border-ink/[0.07] pt-1.5">
                    <span
                      className={`t-meta truncate text-[12px] font-medium leading-[1.35] tabular-nums ${
                        isLocked
                          ? 'text-status-warn-ink'
                          : device.isOn
                            ? 'text-accent-ink'
                            : 'text-ink-2'
                      }`}
                    >
                      {isLocked ? 'Safety locked' : humanStatus}
                    </span>
                    <ChevronRight
                      strokeWidth={1.65}
                      className="h-3.5 w-3.5 shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
