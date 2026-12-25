import React, { useMemo, useState } from 'react';
import { ChevronRight, Lock, Search, ShieldCheck, X } from 'lucide-react';
import {
  formatWatts,
  getDeviceStateSummary,
  getDeviceWatts,
  ROOM_LABELS,
  ROOM_ORDER,
} from '../data/smartHomeData';
import type { SmartDevice } from '../types';
import { DeviceIcon } from './DeviceIcon';
import { MaterialSwitch } from './MaterialSwitch';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';

interface DevicesTabProps {
  devices: SmartDevice[];
  guestLocked: boolean;
  onToggleGuestLock: () => void;
  onToggleDevice: (deviceId: string) => void;
  onOpenDevice: (deviceId: string) => void;
}

export const DevicesTab: React.FC<DevicesTabProps> = ({
  devices,
  guestLocked,
  onToggleGuestLock,
  onToggleDevice,
  onOpenDevice,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        ROOM_LABELS[d.room].toLowerCase().includes(q) ||
        d.matterId.toLowerCase().includes(q)
    );
  }, [devices, query]);

  const groupedRooms = useMemo(() => {
    return ROOM_ORDER.map((roomId) => {
      const items = filtered.filter((d) => d.room === roomId);
      const onCount = items.filter((d) => d.isOn).length;
      const roomWatts = items.reduce((sum, d) => sum + getDeviceWatts(d), 0);
      return { roomId, items, onCount, roomWatts };
    }).filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div className="space-y-3.5 px-3 py-3">
      {/* Search Input (>= 16px text-base prevents iOS Safari auto-zoom, min-h-[48px]) */}
      <div className="relative flex items-center">
          <Search
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm thiết bị, phòng hoặc mã Matter..."
            aria-label="Tìm kiếm thiết bị"
            className="min-h-[48px] w-full rounded-2xl border border-line bg-elevated pl-10 pr-12 text-base leading-[1.4] text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-0 inline-flex h-[48px] w-[48px] items-center justify-center rounded-xl text-ink-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

      {/* Role / Permission Guest & Child Lock Control */}
      <section
        aria-label="Chế độ khóa trẻ em và khách"
        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors duration-150 ${
          guestLocked
            ? 'border-status-warn-dot/40 bg-status-warn-bg/65'
            : 'border-line bg-elevated'
        }`}
      >
          <div className="flex min-w-0 items-start gap-2.5">
            {guestLocked ? (
              <Lock
                strokeWidth={1.5}
                className="mt-0.5 h-5 w-5 shrink-0 text-status-warn-ink"
                aria-hidden="true"
              />
            ) : (
              <ShieldCheck
                strokeWidth={1.5}
                className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0">
              <p className="text-[14px] font-semibold leading-[1.35] text-ink">
                Khóa trẻ em / Khách
              </p>
              <p className="text-[12px] leading-[1.4] text-ink-2">
                Khóa bình nóng lạnh &amp; ổ cắm bếp từ
              </p>
            </div>
          </div>
          <MaterialSwitch
            checked={guestLocked}
            onChange={onToggleGuestLock}
            ariaLabel="Bật hoặc tắt chế độ Khóa trẻ em và Khách"
          />
        </section>

      {/* Grouped Room Directory (Structural Indentation via Collapsible) */}
      {groupedRooms.length === 0 ? (
          <div className="rounded-2xl border border-line bg-elevated p-5 text-center space-y-3">
            <p className="text-[14px] font-semibold leading-[1.4] text-ink">
              Không tìm thấy “{query}”
            </p>
            <p className="text-[12.5px] leading-[1.45] text-ink-2">
              Thử tên phòng hoặc mã thiết bị khác.
            </p>
            <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
              Xóa bộ lọc tìm kiếm
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {groupedRooms.map(({ roomId, items, onCount, roomWatts }) => (
              <Collapsible
                key={roomId}
                defaultOpen
                indent
                title={ROOM_LABELS[roomId]}
                trailing={`${onCount}/${items.length} bật · ${formatWatts(roomWatts)}`}
              >
                <div className="space-y-1.5">
                  {items.map((device) => {
                    const watts = getDeviceWatts(device);
                    const isLocked = Boolean(guestLocked && device.guestLockable);

                    return (
                      <div
                        key={device.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 transition-colors duration-150 ${
                          device.isOn
                            ? 'border-accent/25 bg-elevated'
                            : 'border-line bg-surface/65'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenDevice(device.id)}
                          className="group flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
                        >
                          <DeviceIcon
                            kind={device.kind}
                            className={`h-[18px] w-[18px] shrink-0 ${
                              device.isOn ? 'text-accent' : 'text-ink-2'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-medium leading-[1.4] text-ink group-hover:text-accent">
                              {device.name}
                            </p>
                            <p className="font-mono text-[11.5px] leading-[1.4] tabular-nums text-ink-2">
                              {isLocked
                                ? 'Đã khóa an toàn'
                                : `${getDeviceStateSummary(device)} · ${formatWatts(watts)}`}
                            </p>
                          </div>
                          <ChevronRight
                            strokeWidth={1.5}
                            className="h-4 w-4 shrink-0 text-ink-3 group-hover:text-accent"
                            aria-hidden="true"
                          />
                        </button>

                        <MaterialSwitch
                          checked={device.isOn}
                          locked={isLocked}
                          stopPropagation
                          onChange={() => onToggleDevice(device.id)}
                          ariaLabel={`Bật hoặc tắt ${device.name}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </Collapsible>
            ))}
          </div>
        )}
    </div>
  );
};
