import React, { useMemo, useState } from 'react';
import { ChevronRight, Lock, Search, ShieldCheck, X } from 'lucide-react';
import {
  getDeviceHumanStatus,
  getRoomComfortSummary,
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
  onToggleDevice: (deviceId: string, triggerEl?: HTMLElement) => void;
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
        ROOM_LABELS[d.room].toLowerCase().includes(q)
    );
  }, [devices, query]);

  const groupedRooms = useMemo(() => {
    return ROOM_ORDER.map((roomId) => {
      const items = filtered.filter((d) => d.room === roomId);
      const summary = getRoomComfortSummary(roomId, items);
      return { roomId, items, summary };
    }).filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div className="space-y-3.5 px-3 py-3">
      {/* Everyday Search Input (16px text-base prevents iOS Safari auto-zoom) */}
      <div className="relative flex items-center">
        <Search
          strokeWidth={1.55}
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-2"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search AC, lights, shades..."
          aria-label="Search home devices"
          className="min-h-[48px] w-full rounded-2xl border border-line bg-elevated pl-10 pr-12 text-base leading-[1.4] text-ink shadow-pill placeholder:text-ink-3 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-0 inline-flex h-[48px] w-[48px] items-center justify-center rounded-xl text-ink-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X strokeWidth={1.55} className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Family Child & Safety Lock Control */}
      <section
        aria-label="Child safety lock"
        className={`flex items-center justify-between gap-3 rounded-[18px] border p-3.5 shadow-card transition-colors duration-150 ${
          guestLocked
            ? 'border-status-warn-dot/40 bg-status-warn-bg/75'
            : 'border-line bg-elevated'
        }`}
      >
        <div className="flex min-w-0 items-start gap-2.5">
          {guestLocked ? (
            <Lock
              strokeWidth={1.6}
              className="mt-0.5 h-5 w-5 shrink-0 text-status-warn-ink"
              aria-hidden="true"
            />
          ) : (
            <ShieldCheck
              strokeWidth={1.6}
              className="mt-0.5 h-5 w-5 shrink-0 text-accent"
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <p className="t-card-title text-[14.5px] font-semibold leading-[1.35] text-ink">
              Child safety lock
            </p>
            <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
              Locks water heater &amp; kitchen range
            </p>
          </div>
        </div>
        <MaterialSwitch
          checked={guestLocked}
          onChange={onToggleGuestLock}
          ariaLabel="Toggle child safety lock"
        />
      </section>

      {/* Room-by-Room Grouped Directory with Structural Indentation */}
      {groupedRooms.length === 0 ? (
        <div className="space-y-3 rounded-[18px] border border-line bg-elevated p-5 text-center shadow-card">
          <p className="text-[15px] font-semibold leading-[1.4] text-ink">
            No matches for &ldquo;{query}&rdquo;
          </p>
          <p className="text-[13px] leading-[1.45] text-ink-2">
            Try searching for AC, light, purifier, shades, or water heater.
          </p>
          <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
            Show all devices
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {groupedRooms.map(({ roomId, items, summary }) => (
            <Collapsible
              key={roomId}
              defaultOpen
              indent
              title={ROOM_LABELS[roomId]}
              trailing={summary}
            >
              <div className="space-y-1.5">
                {items.map((device) => {
                  const isLocked = Boolean(guestLocked && device.guestLockable);
                  const humanStatus = getDeviceHumanStatus(device);
                  const timerHint =
                    device.timer !== 'off' && device.isOn
                      ? ` · ${device.timer} timer`
                      : '';

                  return (
                    <div
                      key={device.id}
                      className={`flex items-center justify-between gap-2 rounded-[14px] border px-3 py-1.5 transition-colors duration-150 ${
                        device.isOn
                          ? 'border-accent/30 bg-elevated shadow-card-active'
                          : 'border-line bg-surface/80'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenDevice(device.id)}
                        className="group flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <DeviceIcon
                          kind={device.kind}
                          className={`h-[19px] w-[19px] shrink-0 ${
                            device.isOn ? 'text-accent' : 'text-ink-3'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="t-card-title truncate whitespace-nowrap text-[14px] font-semibold leading-[1.35] text-ink group-hover:text-accent">
                            {device.name}
                          </p>
                          <p
                            className={`t-meta text-[12.5px] leading-[1.4] tabular-nums ${
                              isLocked
                                ? 'text-status-warn-ink'
                                : device.isOn
                                  ? 'text-accent-ink'
                                  : 'text-ink-2'
                            }`}
                          >
                            {isLocked
                              ? 'Safety locked'
                              : `${humanStatus}${timerHint}`}
                          </p>
                        </div>
                        <ChevronRight
                          strokeWidth={1.6}
                          className="h-4 w-4 shrink-0 text-ink-3 group-hover:text-accent"
                          aria-hidden="true"
                        />
                      </button>

                      <MaterialSwitch
                        checked={device.isOn}
                        locked={isLocked}
                        stopPropagation
                        onChange={(triggerEl) => onToggleDevice(device.id, triggerEl)}
                        ariaLabel={`Toggle ${device.name}`}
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
