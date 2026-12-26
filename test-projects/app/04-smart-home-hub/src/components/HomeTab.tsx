import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  formatLiveHourlyUsd,
  formatSignedHourlyDelta,
  formatUsd,
  getClimateComfortWord,
  getDeviceHumanStatus,
  getHourlyCostUsd,
  getRoomComfortSummary,
  LIVE_COMFORT_CAP_USD_PER_HR,
  ROOM_LABELS,
} from '../data/smartHomeData';
import type {
  EnergyFeedbackEvent,
  RoomFilter,
  SceneId,
  SmartDevice,
} from '../types';
import { DeviceIcon } from './DeviceIcon';
import { MaterialSwitch } from './MaterialSwitch';
import { Button, type ButtonActionState } from './ui/Button';
import { SegmentedTabs, type TabOption } from './ui/SegmentedTabs';
import { SpatialEnergyFlight } from './ui/SpatialEnergyFlight';
import { useRollingNumber } from './ui/useRollingNumber';

interface HomeTabProps {
  hubId: string;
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
  energyFeedback: EnergyFeedbackEvent | null;
  scrollContainerRef: React.RefObject<HTMLElement | null>;
  onTriggerScene: (scene: SceneId, triggerEl?: HTMLElement) => void;
  onToggleDevice: (deviceId: string, triggerEl?: HTMLElement) => void;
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
  hubId,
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
  energyFeedback,
  scrollContainerRef,
  onTriggerScene,
  onToggleDevice,
  onOpenDevice,
  onGoToEnergy,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const spendMeterRef = useRef<HTMLDivElement>(null);
  const stickyStripRef = useRef<HTMLDivElement>(null);
  const [heroScrolledOut, setHeroScrolledOut] = useState(false);

  // Keep live energy receiver visibly reachable when scrolled down past the hero card
  useEffect(() => {
    const heroEl = heroRef.current;
    const rootEl = scrollContainerRef.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setHeroScrolledOut(!entry.isIntersecting);
        }
      },
      { root: rootEl, threshold: 0.15 }
    );
    observer.observe(heroEl);
    return () => observer.disconnect();
  }, [scrollContainerRef]);

  const getFlightTargetRect = useCallback(() => {
    if (heroScrolledOut && stickyStripRef.current) {
      return stickyStripRef.current.getBoundingClientRect();
    }
    return spendMeterRef.current?.getBoundingClientRect() ?? null;
  }, [heroScrolledOut]);

  const activeCount = devices.filter((d) => d.isOn).length;
  const filteredDevices =
    roomFilter === 'all'
      ? devices
      : devices.filter((d) => d.room === roomFilter);
  const isHighLoad = totalWatts >= 3400;
  const liveHourlyUsd = getHourlyCostUsd(totalWatts);
  const rollingHourlyUsd = useRollingNumber(liveHourlyUsd, 340, hubId);

  const liveMeterRatio =
    totalWatts <= 0
      ? 0
      : Math.max(0.04, Math.min(1, liveHourlyUsd / LIVE_COMFORT_CAP_USD_PER_HR));
  const comfortWord = getClimateComfortWord(ambientTempF, humidityPct);

  const hasDeltaCost =
    Boolean(energyFeedback) &&
    Math.abs(energyFeedback?.deltaHourlyUsd ?? 0) >= 0.005;
  const hasDeltaActive =
    Boolean(energyFeedback) && (energyFeedback?.deltaActive ?? 0) !== 0;
  const deltaBadgeText = hasDeltaCost
    ? formatSignedHourlyDelta(energyFeedback!.deltaHourlyUsd)
    : hasDeltaActive
      ? `${energyFeedback!.deltaActive > 0 ? '+' : ''}${energyFeedback!.deltaActive} active`
      : null;
  const deltaIsSaving = hasDeltaCost && (energyFeedback?.deltaHourlyUsd ?? 0) < 0;
  const deltaIsRising = hasDeltaCost && (energyFeedback?.deltaHourlyUsd ?? 0) > 0;

  const verdictHeadline =
    activeCount === 0
      ? 'Everything is off, ready to head out'
      : isHighLoad
        ? 'Several high-draw appliances running'
        : ambientTempF <= 66
          ? 'Home is cozy, power spend is low'
          : 'Home is cool, power spend is low';

  return (
    <div className="relative space-y-3 px-3 py-2.5">
      <SpatialEnergyFlight
        feedback={energyFeedback}
        getTargetRect={getFlightTargetRect}
      />

      {/* Reachable compact live receiver strip only when hero card scrolls off-screen */}
      {heroScrolledOut && (
        <div
          ref={stickyStripRef}
          role="status"
          aria-live="polite"
          className="sticky top-1.5 z-20 -mt-1 flex items-center justify-between gap-2 rounded-full border border-line-strong bg-elevated px-3 py-1.5 shadow-card"
        >
          <div className="flex min-w-0 items-center gap-1.5 font-mono text-[12px] font-semibold tabular-nums text-ink">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                isHighLoad ? 'bg-status-warn-dot' : 'bg-accent'
              }`}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">
              {totalWatts <= 0 ? '$0.00/hr · Standby' : formatLiveHourlyUsd(rollingHourlyUsd)}
            </span>
            {deltaBadgeText && energyFeedback && (
              <span
                key={`sticky-delta-${energyFeedback.seq}`}
                className={`delta-badge-pop whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-[1.2] ${
                  deltaIsSaving
                    ? 'bg-status-ok-bg text-status-ok-ink'
                    : deltaIsRising
                      ? 'bg-status-warn-bg text-status-warn-ink'
                      : 'bg-accent-soft text-accent-ink'
                }`}
              >
                {deltaBadgeText}
              </span>
            )}
          </div>
          <span
            key={`sticky-active-${energyFeedback?.seq ?? 0}`}
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold leading-[1.3] tabular-nums ${
              energyFeedback ? 'receiver-spring' : ''
            } ${
              isHighLoad
                ? 'border-status-warn-dot/25 bg-status-warn-bg text-status-warn-ink'
                : 'border-accent/20 bg-accent-soft text-accent-ink'
            }`}
          >
            {activeCount} active
          </span>
        </div>
      )}

      {/* Verdict-First Home Comfort & Live Energy Spend Card */}
      <section
        ref={heroRef}
        aria-label="Home comfort and live energy spend"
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
            key={`active-pill-${energyFeedback?.seq ?? 0}`}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold leading-[1.4] ${
              energyFeedback ? 'receiver-spring' : ''
            } ${
              isHighLoad
                ? 'border-status-warn-dot/25 bg-status-warn-bg text-status-warn-ink'
                : 'border-accent/20 bg-accent-soft text-accent-ink'
            }`}
          >
            <Sun strokeWidth={1.65} className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{activeCount} active</span>
          </span>
        </div>

        {/* Live Energy Spend Bar with Rolling Meter & Transient Delta Badge */}
        <div ref={spendMeterRef} className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="t-meta text-[12.5px] font-medium leading-[1.4] text-ink-2">
              Live energy spend
            </span>
            <div className="flex items-center gap-1.5 font-mono tabular-nums">
              {deltaBadgeText && energyFeedback && (
                <span
                  key={`delta-${energyFeedback.seq}`}
                  aria-live="polite"
                  className={`delta-badge-pop whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold leading-[1.25] ${
                    deltaIsSaving
                      ? 'bg-status-ok-bg text-status-ok-ink'
                      : deltaIsRising
                        ? 'bg-status-warn-bg text-status-warn-ink'
                        : 'bg-accent-soft text-accent-ink'
                  }`}
                >
                  {deltaBadgeText}
                </span>
              )}
              <span className="whitespace-nowrap text-[15.5px] font-semibold leading-[1.3] text-ink">
                {totalWatts <= 0
                  ? '$0.00/hr'
                  : formatLiveHourlyUsd(rollingHourlyUsd)}
              </span>
            </div>
          </div>

          <div
            className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-high/90 p-[1.5px] ring-1 ring-inset ring-ink/[0.06]"
            aria-hidden="true"
          >
            <div
              className={`meter-scale-fill h-full w-full rounded-full ${
                isHighLoad ? 'bg-status-warn-dot' : 'bg-accent'
              }`}
              style={{
                transform: `scaleX(${liveMeterRatio.toFixed(4)})`,
              }}
            />
            {energyFeedback && (
              <div
                key={`meter-pulse-${energyFeedback.seq}`}
                className={`meter-pulse-sweep pointer-events-none absolute inset-[1.5px] rounded-full ${
                  deltaIsRising ? 'bg-status-warn-dot' : 'bg-status-ok-dot'
                }`}
              />
            )}
          </div>
        </div>

        {/* Accrued Today Spend & Quick Jump to Energy Tab */}
        <div className="mt-2.5 -mb-1 border-t border-line pt-1">
          <button
            type="button"
            onClick={onGoToEnergy}
            className="group flex min-h-[46px] w-full items-center justify-between gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="t-meta text-[12.5px] font-medium leading-[1.4] text-ink-2 tabular-nums">
              Today{' '}
              <span className="font-mono font-semibold text-ink">
                {formatUsd(estimatedUsd)}
              </span>{' '}
              / {formatUsd(dailyBudgetUsd)} cap
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 text-[12.5px] font-semibold leading-[1.4] text-accent">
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
              onClick={(e) => onTriggerScene(id, e.currentTarget)}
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
            const wasJustUpdated = Boolean(
              energyFeedback?.affectedDeviceIds.includes(device.id)
            );

            return (
              <div
                key={device.id}
                className={`relative flex flex-col justify-between overflow-hidden rounded-[18px] border p-3 transition-colors duration-150 ${
                  device.isOn
                    ? 'border-accent/30 bg-elevated shadow-card-active'
                    : 'border-line bg-surface/90'
                }`}
              >
                {wasJustUpdated && energyFeedback && (
                  <span
                    key={`card-pulse-${energyFeedback.seq}`}
                    aria-hidden="true"
                    className={`card-sync-flash pointer-events-none absolute inset-0 rounded-[18px] ring-2 ring-inset ${
                      device.isOn ? 'ring-accent/45 bg-accent-soft/25' : 'ring-ink/20 bg-surface-high/35'
                    }`}
                  />
                )}

                {/* Cue 1 & 3: Icon + 48px Muscle-Memory Switch */}
                <div className="relative z-10 -mr-1 -mt-1 flex items-center justify-between gap-1">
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
                    onChange={(triggerEl) => onToggleDevice(device.id, triggerEl)}
                    ariaLabel={`Toggle ${device.name}`}
                  />
                </div>

                {/* Cue 1 & 2: Single-Line Device Name + Plain Human Comfort Status */}
                <button
                  type="button"
                  onClick={() => onOpenDevice(device.id)}
                  className="group relative z-10 mt-1.5 flex min-h-[48px] w-full flex-col justify-between rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
