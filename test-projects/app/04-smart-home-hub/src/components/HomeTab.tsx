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
  formatApproxHourlyVnd,
  formatVnd,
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
  estimatedVnd: number;
  dailyBudgetVnd: number;
  ambientTempC: number;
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
  { id: 'leave', label: 'Ra khỏi nhà', Icon: LogOut },
  { id: 'arrive', label: 'Về tới nhà', Icon: DoorOpen },
  { id: 'sleep', label: 'Đi ngủ', Icon: Moon },
  { id: 'eco', label: 'Tiết kiệm điện', Icon: Leaf },
];

const ROOM_TABS: TabOption<RoomFilter>[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'living', label: 'Phòng khách' },
  { id: 'bedroom', label: 'Phòng ngủ' },
  { id: 'kitchen', label: 'Bếp' },
];

export const HomeTab: React.FC<HomeTabProps> = ({
  devices,
  roomFilter,
  onRoomFilterChange,
  totalWatts,
  estimatedVnd,
  dailyBudgetVnd,
  ambientTempC,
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
  const budgetRatio = Math.max(0.06, Math.min(1, estimatedVnd / dailyBudgetVnd));
  const comfortWord = getClimateComfortWord(ambientTempC, humidityPct);

  const verdictHeadline =
    activeCount === 0
      ? 'Cả nhà đã tắt thiết bị, yên tâm ra ngoài'
      : isHighLoad
        ? 'Đang bật nhiều thiết bị tốn điện cùng lúc'
        : ambientTempC <= 21
          ? 'Nhà đang ấm cúng, tiền điện ở mức nhẹ'
          : 'Nhà đang mát mẻ, tiền điện ở mức nhẹ';

  return (
    <div className="space-y-4 px-3 py-3">
      {/* Verdict-First Home Comfort & Family Electricity Card */}
      <section
        aria-label="Tình hình ngôi nhà hôm nay"
        className="rounded-2xl border border-line bg-elevated p-4"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <h1 className="t-verdict text-[17px] font-semibold leading-[1.36] tracking-[-0.015em] text-ink">
              {verdictHeadline}
            </h1>
            <p className="t-meta mt-1 text-[13px] leading-[1.4] text-ink-2">
              {comfortWord} ·{' '}
              <span className="font-mono font-medium tabular-nums text-ink">
                {ambientTempC}°C
              </span>
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-semibold leading-[1.4] ${
              isHighLoad
                ? 'bg-status-warn-bg text-status-warn-ink'
                : 'bg-accent-soft text-accent-ink'
            }`}
          >
            <Sun strokeWidth={1.6} className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{activeCount} đang bật</span>
          </span>
        </div>

        {/* Single Reference Budget Band (VND — zero raw kWh/kW clutter) */}
        <div className="mt-3.5 space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="t-meta text-[12.5px] font-medium leading-[1.4] text-ink-2">
              Tiền điện hôm nay
            </span>
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-[16px] font-semibold leading-[1.3] text-ink">
                {formatVnd(estimatedVnd)}
              </span>
              <span className="text-[12px] text-ink-3">
                / {formatVnd(dailyBudgetVnd)}
              </span>
            </div>
          </div>

          <div
            className="h-2 w-full overflow-hidden rounded-full bg-surface"
            aria-hidden="true"
          >
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-200 ${
                isHighLoad ? 'bg-status-warn-dot' : 'bg-accent'
              }`}
              style={{ transform: `scaleX(${budgetRatio})` }}
            />
          </div>
        </div>

        {/* Live Hourly Money Cost & Quick Jump to Electricity Tab */}
        <button
          type="button"
          onClick={onGoToEnergy}
          className="group mt-3 flex min-h-[44px] w-full items-center justify-between gap-2 border-t border-line pt-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
        >
          <span className="t-meta text-[13px] font-medium leading-[1.4] text-ink-2">
            {formatApproxHourlyVnd(totalWatts)}
          </span>
          <span className="inline-flex items-center gap-1 text-[13px] font-semibold leading-[1.4] text-accent">
            <span>Xem tiền điện</span>
            <ChevronRight
              strokeWidth={1.7}
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </button>
      </section>

      {/* One-Tap Family Routines */}
      <section aria-label="Bấm một chạm cho cả nhà" className="space-y-2">
        <h2 className="px-0.5 text-[13.5px] font-semibold leading-[1.4] text-ink-2">
          Bấm một chạm cho cả nhà
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {SCENE_ITEMS.map(({ id, label, Icon }) => (
            <Button
              key={id}
              variant="secondary"
              size="md"
              active={activeScene === id}
              actionState={sceneStates[id]}
              icon={<Icon strokeWidth={1.55} className="h-[18px] w-[18px]" />}
              onClick={() => onTriggerScene(id)}
              className="min-h-[52px] justify-start px-3.5 text-[14px]"
            >
              {label}
            </Button>
          ))}
        </div>
      </section>

      {/* Physical Room Filter */}
      <section aria-label="Chọn theo từng phòng" className="space-y-2.5">
        <SegmentedTabs
          options={ROOM_TABS}
          value={roomFilter}
          onChange={onRoomFilterChange}
          ariaLabel="Lọc thiết bị theo phòng"
        />

        {roomFilter !== 'all' && (
          <p className="t-meta px-1 text-[13px] font-medium leading-[1.4] text-ink-2">
            {ROOM_LABELS[roomFilter]} ·{' '}
            {getRoomComfortSummary(roomFilter, devices)}
          </p>
        )}

        {/* 2-Column Tactile Device Grid — Strictly 3 Human Cues per Card */}
        <div key={roomFilter} className="page-fade grid grid-cols-2 gap-2.5">
          {filteredDevices.map((device) => {
            const humanStatus = getDeviceHumanStatus(device);
            const isLocked = Boolean(guestLocked && device.guestLockable);

            return (
              <div
                key={device.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-3 transition-colors duration-150 ${
                  device.isOn
                    ? 'border-accent/40 bg-elevated'
                    : 'border-line bg-surface/85'
                }`}
              >
                {/* Cue 1 & 3: Icon + 48px Muscle-Memory Switch */}
                <div className="-mr-1 -mt-1 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <DeviceIcon
                      kind={device.kind}
                      className={`h-5 w-5 ${
                        device.isOn ? 'text-accent' : 'text-ink-2'
                      }`}
                    />
                    {isLocked && (
                      <Lock
                        strokeWidth={1.6}
                        className="h-3.5 w-3.5 text-status-warn-dot"
                        aria-label="Đã khóa an toàn"
                      />
                    )}
                  </div>
                  <MaterialSwitch
                    checked={device.isOn}
                    locked={isLocked}
                    stopPropagation
                    onChange={() => onToggleDevice(device.id)}
                    ariaLabel={`Bật hoặc tắt ${device.name}`}
                  />
                </div>

                {/* Cue 1 & 2: Clear Device Name + Plain Human Comfort Status */}
                <button
                  type="button"
                  onClick={() => onOpenDevice(device.id)}
                  className="group mt-2 flex min-h-[64px] w-full flex-col justify-between rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <p className="t-card-title line-clamp-2 text-[14px] font-semibold leading-[1.38] text-ink group-hover:text-accent">
                    {device.name}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-1 border-t border-line/80 pt-1.5">
                    <span
                      className={`t-meta truncate text-[12.5px] font-medium leading-[1.4] tabular-nums ${
                        isLocked
                          ? 'text-status-warn-ink'
                          : device.isOn
                            ? 'text-accent-ink'
                            : 'text-ink-2'
                      }`}
                    >
                      {isLocked ? 'Đã khóa an toàn' : humanStatus}
                    </span>
                    <ChevronRight
                      strokeWidth={1.6}
                      className="h-4 w-4 shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent"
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
