import React, { useMemo } from 'react';
import {
  formatVnd,
  getDeviceWatts,
  ROOM_LABELS,
} from '../data/smartHomeData';
import type { HourlyEnergyPoint, SmartDevice } from '../types';
import { DeviceIcon } from './DeviceIcon';
import { EnergyChartCanvas } from './EnergyChartCanvas';

interface EnergyTabProps {
  devices: SmartDevice[];
  hourlyEnergy: HourlyEnergyPoint[];
  liveKw: number;
  todayKwh: number;
  estimatedVnd: number;
  onOpenDevice: (deviceId: string) => void;
}

const BLENDED_RATE_VND = 2895;

export const EnergyTab: React.FC<EnergyTabProps> = ({
  devices,
  hourlyEnergy,
  liveKw,
  todayKwh,
  estimatedVnd,
  onOpenDevice,
}) => {
  const rankedDevices = useMemo(() => {
    const items = devices.map((device) => {
      const liveW = getDeviceWatts(device);
      const kwh = Number((device.todayKwh + (liveW > 0 ? 0.0 : 0)).toFixed(2));
      const costVnd = kwh * BLENDED_RATE_VND;
      return { device, liveW, kwh, costVnd };
    });
    items.sort((a, b) => b.kwh - a.kwh);
    return items;
  }, [devices]);

  const maxDeviceKwh = Math.max(0.5, ...rankedDevices.map((item) => item.kwh));

  return (
    <div className="space-y-3.5 px-3 py-3">
      {/* Compact Daily Summary Bar */}
      <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-line bg-elevated p-3">
            <p className="text-[11.5px] font-medium leading-[1.4] text-ink-2">
              Sản lượng hôm nay
            </p>
            <p className="mt-0.5 font-mono text-[19px] font-semibold leading-[1.3] tabular-nums text-ink">
              {todayKwh.toFixed(1)}{' '}
              <span className="text-[12px] font-medium text-ink-2">kWh</span>
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-elevated p-3">
            <p className="text-[11.5px] font-medium leading-[1.4] text-ink-2">
              Chi phí dự kiến
            </p>
            <p className="mt-0.5 font-mono text-[19px] font-semibold leading-[1.3] tabular-nums text-accent">
              {formatVnd(estimatedVnd)}
            </p>
          </div>
        </div>

      {/* Interactive HiDPI Canvas 24h Chart */}
      <EnergyChartCanvas data={hourlyEnergy} liveKw={liveKw} />

      {/* Stacked Mobile Appliance Cost Breakdown (zero squished desktop tables) */}
      <section aria-label="Phân bổ chi phí điện theo thiết bị" className="space-y-2">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="text-[13px] font-semibold leading-[1.4] text-ink-2">
            Phân bổ theo thiết bị
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-ink-3">
            Bình quân 2.895 ₫/kWh
          </span>
        </div>

        <div className="space-y-2">
          {rankedDevices.map(({ device, liveW, kwh, costVnd }) => {
            const shareRatio = Math.max(0.03, Math.min(1, kwh / maxDeviceKwh));
            const sharePct = todayKwh > 0 ? Math.round((kwh / todayKwh) * 100) : 0;

            return (
              <button
                key={device.id}
                type="button"
                onClick={() => onOpenDevice(device.id)}
                className="w-full rounded-2xl border border-line bg-elevated p-3 text-left transition-colors duration-150 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <DeviceIcon
                        kind={device.kind}
                        className={`h-4 w-4 shrink-0 ${
                          device.isOn ? 'text-accent' : 'text-ink-2'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold leading-[1.4] text-ink">
                          {device.name}
                        </p>
                        <p className="text-[11.5px] leading-[1.4] text-ink-3">
                          {ROOM_LABELS[device.room]} ·{' '}
                          <span className="font-mono tabular-nums">{liveW} W</span>
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <p className="text-[13px] font-semibold leading-[1.4] text-ink">
                        {formatVnd(costVnd)}
                      </p>
                      <p className="text-[11.5px] leading-[1.4] text-ink-2">
                        {kwh.toFixed(1)} kWh ({sharePct}%)
                      </p>
                    </div>
                  </div>

                  {/* GPU-only scaleX proportion track */}
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full w-full origin-left rounded-full bg-accent transition-transform duration-200"
                      style={{ transform: `scaleX(${shareRatio})` }}
                    />
                  </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
