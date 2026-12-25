import React from 'react';
import {
  ChevronRight,
  DoorOpen,
  Leaf,
  Lock,
  LogOut,
  Moon,
  Thermometer,
  type LucideIcon,
} from 'lucide-react';
import {
  formatVnd,
  formatWatts,
  getDeviceStateSummary,
  getDeviceWatts,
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
  currentKw: number;
  todayKwh: number;
  estimatedVnd: number;
  ambientTempC: number;
  humidityPct: number;
  guestLocked: boolean;
  activeScene: SceneId | null;
  sceneStates: Record<SceneId, ButtonActionState>;
  onTriggerScene: (scene: SceneId) => void;
  onToggleDevice: (deviceId: string) => void;
  onOpenDevice: (deviceId: string) => void;
}

const SCENE_ITEMS: {
  id: SceneId;
  label: string;
  Icon: LucideIcon;
}[] = [
  { id: 'leave', label: 'Rời nhà', Icon: LogOut },
  { id: 'arrive', label: 'Về nhà', Icon: DoorOpen },
  { id: 'sleep', label: 'Ngủ đêm', Icon: Moon },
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
  currentKw,
  todayKwh,
  estimatedVnd,
  ambientTempC,
  humidityPct,
  guestLocked,
  activeScene,
  sceneStates,
  onTriggerScene,
  onToggleDevice,
  onOpenDevice,
}) => {
  const activeCount = devices.filter((d) => d.isOn).length;
  const filteredDevices =
    roomFilter === 'all'
      ? devices
      : devices.filter((d) => d.room === roomFilter);
  const isHighLoad = currentKw >= 3.5;

  return (
    <div className="space-y-3.5 px-3 py-3">
      {/* Compact Live Energy Telemetry Strip */}
      <section
        aria-label="Giám sát điện năng tức thời"
        className="rounded-2xl border border-line bg-elevated p-3.5"
      >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-medium leading-[1.4] text-ink-2">
                Công suất hiện tại
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-mono text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] tabular-nums text-ink">
                  {currentKw.toFixed(2)}
                </span>
                <span className="font-mono text-[13px] font-medium text-ink-2">kW</span>
                {isHighLoad && (
                  <span className="inline-flex items-center rounded-full bg-status-bad-bg px-2 py-1 text-[11px] font-semibold leading-[1.4] text-status-bad-ink">
                    Quá tải
                  </span>
                )}
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl bg-surface px-2.5 py-1.5 text-[12px] font-medium leading-[1.4] text-ink-2">
              <Thermometer strokeWidth={1.5} className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span className="font-mono tabular-nums text-ink">{ambientTempC}°C</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{humidityPct}% ẩm</span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 divide-x divide-line border-t border-line pt-2.5">
            <div className="pr-2">
              <p className="text-[11px] leading-[1.4] text-ink-3">Hôm nay</p>
              <p className="font-mono text-[13px] font-semibold leading-[1.35] tabular-nums text-ink">
                {todayKwh.toFixed(1)} kWh
              </p>
            </div>
            <div className="px-2">
              <p className="text-[11px] leading-[1.4] text-ink-3">Ước tính</p>
              <p className="font-mono text-[13px] font-semibold leading-[1.35] tabular-nums text-ink">
                {formatVnd(estimatedVnd)}
              </p>
            </div>
            <div className="pl-2 text-right">
              <p className="text-[11px] leading-[1.4] text-ink-3">Đang bật</p>
              <p className="font-mono text-[13px] font-semibold leading-[1.35] tabular-nums text-accent">
                {activeCount}/{devices.length}
              </p>
            </div>
          </div>
        </section>

      {/* One-Tap Material 3 Scene Chips */}
      <section aria-label="Ngữ cảnh nhanh" className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[13px] font-semibold leading-[1.4] text-ink-2">
              Ngữ cảnh một chạm
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SCENE_ITEMS.map(({ id, label, Icon }) => (
              <Button
                key={id}
                variant="secondary"
                size="sm"
                active={activeScene === id}
                actionState={sceneStates[id]}
                icon={<Icon strokeWidth={1.5} className="h-4 w-4" />}
                onClick={() => onTriggerScene(id)}
                className="justify-start px-3"
              >
                {label}
              </Button>
            ))}
          </div>
        </section>

      {/* Room SegmentedTabs */}
      <SegmentedTabs
        options={ROOM_TABS}
        value={roomFilter}
        onChange={onRoomFilterChange}
        ariaLabel="Lọc thiết bị theo phòng"
      />

      {/* 2-Column Tactile Device Control Grid */}
      <section aria-label="Danh sách thiết bị điều khiển">
        <div
          key={roomFilter}
          className="page-fade grid grid-cols-2 gap-2.5"
        >
          {filteredDevices.map((device) => {
            const watts = getDeviceWatts(device);
            const summary = getDeviceStateSummary(device);
            const isLocked = Boolean(guestLocked && device.guestLockable);

            return (
              <div
                key={device.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-3 transition-colors duration-150 ${
                  device.isOn
                    ? 'border-accent/35 bg-elevated'
                    : 'border-line bg-surface/85'
                }`}
              >
                  {/* Top row: open icon + 48dp power toggle */}
                  <div className="flex items-center justify-between gap-1 -mt-1 -mr-1">
                    <div className="flex items-center gap-1.5">
                      <DeviceIcon
                        kind={device.kind}
                        className={`h-5 w-5 ${
                          device.isOn ? 'text-accent' : 'text-ink-2'
                        }`}
                      />
                      {isLocked && (
                        <Lock
                          strokeWidth={1.5}
                          className="h-3.5 w-3.5 text-status-warn-dot"
                          aria-label="Đã khóa"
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

                  {/* Tactile card body trigger -> opens Device Control Bottom Sheet */}
                  <button
                    type="button"
                    onClick={() => onOpenDevice(device.id)}
                    className="group mt-2 flex min-h-[60px] w-full flex-col justify-between rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <p className="line-clamp-2 text-[13.5px] font-semibold leading-[1.4] text-ink group-hover:text-accent">
                      {device.name}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-1 border-t border-line/80 pt-1.5">
                      <span className="truncate font-mono text-[11.5px] font-medium leading-[1.4] tabular-nums text-ink-2">
                        {isLocked
                          ? 'Đã khóa'
                          : device.isOn
                            ? `${summary} · ${formatWatts(watts)}`
                            : `${summary} · 0 W`}
                      </span>
                      <ChevronRight
                        strokeWidth={1.5}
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
