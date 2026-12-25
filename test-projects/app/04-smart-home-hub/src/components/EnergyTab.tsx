import React, { useMemo } from 'react';
import { CheckCircle2, ChevronRight, Leaf, TrendingDown } from 'lucide-react';
import {
  BLENDED_RATE_VND,
  EVN_TIER_META,
  formatApproxHourlyVnd,
  formatVnd,
  ROOM_LABELS,
} from '../data/smartHomeData';
import type { HourlyEnergyPoint, SmartDevice } from '../types';
import { DeviceIcon } from './DeviceIcon';
import { EnergyChartCanvas } from './EnergyChartCanvas';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';

interface EnergyTabProps {
  devices: SmartDevice[];
  hourlyEnergy: HourlyEnergyPoint[];
  totalWatts: number;
  todayKwh: number;
  yesterdayKwh: number;
  estimatedVnd: number;
  dailyBudgetVnd: number;
  onOpenDevice: (deviceId: string) => void;
  onQuickApplySaving: (deviceId: string, kind: 'ac-eco' | 'heater-off') => void;
}

export const EnergyTab: React.FC<EnergyTabProps> = ({
  devices,
  hourlyEnergy,
  totalWatts,
  todayKwh,
  yesterdayKwh,
  estimatedVnd,
  dailyBudgetVnd,
  onOpenDevice,
  onQuickApplySaving,
}) => {
  const yesterdayVnd = yesterdayKwh * BLENDED_RATE_VND;
  const savedPct =
    yesterdayKwh > 0
      ? Math.round(((yesterdayKwh - todayKwh) / yesterdayKwh) * 100)
      : 0;
  const savedVnd = Math.max(0, yesterdayVnd - estimatedVnd);
  const monthlyEstimateVnd = estimatedVnd * 30;
  const budgetRatio = Math.max(0.06, Math.min(1, estimatedVnd / dailyBudgetVnd));
  const liveKw = Number((totalWatts / 1000).toFixed(2));

  const rankedDevices = useMemo(() => {
    const items = devices.map((device) => {
      const kwh = device.todayKwh;
      const costVnd = kwh * BLENDED_RATE_VND;
      return { device, kwh, costVnd };
    });
    items.sort((a, b) => b.costVnd - a.costVnd);
    return items;
  }, [devices]);

  const maxCostVnd = Math.max(1000, ...rankedDevices.map((item) => item.costVnd));

  // Actionable, live-aware saving suggestion
  const coolAc = devices.find(
    (d) => d.kind === 'ac' && d.isOn && d.value <= 25
  );
  const activeHeater = devices.find((d) => d.kind === 'heater' && d.isOn);

  return (
    <div className="space-y-4 px-3 py-3">
      {/* Verdict-First Family Electricity Summary */}
      <section
        aria-label="Tổng quan tiền điện gia đình"
        className="rounded-2xl border border-line bg-elevated p-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="t-verdict text-[17px] font-semibold leading-[1.36] tracking-[-0.015em] text-ink">
              {savedPct > 0
                ? `Hôm nay tiết kiệm hơn hôm qua ${savedPct}%`
                : 'Tiền điện hôm nay đang ổn định'}
            </h1>
            <p className="t-meta mt-0.5 text-[13px] leading-[1.4] text-ink-2">
              {formatApproxHourlyVnd(totalWatts)}
            </p>
          </div>
          {savedPct > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-status-ok-bg px-2.5 py-1.5 text-[12px] font-semibold leading-[1.4] text-status-ok-ink tabular-nums">
              <TrendingDown strokeWidth={1.7} className="h-3.5 w-3.5" aria-hidden="true" />
              -{formatVnd(savedVnd)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-line pt-3">
          <div>
            <p className="t-meta text-[12px] font-medium leading-[1.4] text-ink-2">
              Hôm nay tính đến giờ
            </p>
            <p className="t-kpi mt-0.5 font-mono text-[22px] font-semibold leading-[1.25] tabular-nums text-ink">
              {formatVnd(estimatedVnd)}
            </p>
          </div>
          <div className="border-l border-line pl-3">
            <p className="t-meta text-[12px] font-medium leading-[1.4] text-ink-2">
              Ước tính cả tháng
            </p>
            <p className="mt-0.5 font-mono text-[19px] font-semibold leading-[1.3] tabular-nums text-accent">
              ~{formatVnd(monthlyEstimateVnd)}
            </p>
          </div>
        </div>

        {/* Single Daily Target Band */}
        <div className="space-y-1">
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-surface"
            aria-hidden="true"
          >
            <div
              className="h-full w-full origin-left rounded-full bg-accent transition-transform duration-200"
              style={{ transform: `scaleX(${budgetRatio})` }}
            />
          </div>
          <p className="t-meta text-[12px] leading-[1.4] text-ink-3 tabular-nums">
            Đang ở mức nhẹ so với hạn mức gia đình đặt ({formatVnd(dailyBudgetVnd)}/ngày)
          </p>
        </div>
      </section>

      {/* Practical 1-Tap Money-Saving Tip (updates immediately to calm confirmation when optimal) */}
      {coolAc ? (
        <section
          aria-label="Gợi ý giảm tiền điện"
          className="flex items-center justify-between gap-3 rounded-2xl border border-accent/30 bg-accent-soft/55 p-3.5"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <Leaf
              strokeWidth={1.6}
              className="mt-0.5 h-5 w-5 shrink-0 text-accent"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="t-card-title text-[14px] font-semibold leading-[1.38] text-ink">
                Tăng điều hòa lên 26°C
              </p>
              <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
                Giảm khoảng 3.000 ₫ mỗi tối mà vẫn mát dễ chịu.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onQuickApplySaving(coolAc.id, 'ac-eco')}
            className="shrink-0"
          >
            Chỉnh 26°C
          </Button>
        </section>
      ) : activeHeater ? (
        <section
          aria-label="Gợi ý giảm tiền điện"
          className="flex items-center justify-between gap-3 rounded-2xl border border-status-warn-dot/35 bg-status-warn-bg/75 p-3.5"
        >
          <div className="min-w-0">
            <p className="t-card-title text-[14px] font-semibold leading-[1.38] text-ink">
              Bình nóng lạnh đang bật
            </p>
            <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
              Tắt sau khi tắm xong giúp tiết kiệm tiền điện rõ rệt.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onQuickApplySaving(activeHeater.id, 'heater-off')}
            className="shrink-0"
          >
            Tắt bình
          </Button>
        </section>
      ) : (
        <section
          aria-label="Trạng thái tiết kiệm điện"
          className="flex items-center gap-2.5 rounded-2xl border border-status-ok-dot/25 bg-status-ok-bg/65 px-3.5 py-3"
        >
          <CheckCircle2
            strokeWidth={1.65}
            className="h-5 w-5 shrink-0 text-status-ok-dot"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="t-card-title text-[14px] font-semibold leading-[1.38] text-status-ok-ink">
              Cả nhà đang dùng điện ở mức tiết kiệm
            </p>
            <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
              Điều hòa và các thiết bị lớn đều đang ở mức hợp lý.
            </p>
          </div>
        </section>
      )}

      {/* Story-First 24h Spending Chart */}
      <EnergyChartCanvas data={hourlyEnergy} liveKw={liveKw} />

      {/* Appliance Spending Breakdown — Strictly 3 Human Cues per Card */}
      <section aria-label="Thiết bị tốn điện hôm nay" className="space-y-2">
        <h2 className="px-0.5 text-[13.5px] font-semibold leading-[1.4] text-ink-2">
          Món nào tốn điện nhất hôm nay?
        </h2>

        <div className="space-y-2">
          {rankedDevices.map(({ device, kwh, costVnd }) => {
            const shareRatio = Math.max(0.03, Math.min(1, costVnd / maxCostVnd));
            const sharePct =
              todayKwh > 0 ? Math.round((kwh / todayKwh) * 100) : 0;

            return (
              <button
                key={device.id}
                type="button"
                onClick={() => onOpenDevice(device.id)}
                className="group w-full rounded-2xl border border-line bg-elevated p-3.5 text-left transition-colors duration-150 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <DeviceIcon
                      kind={device.kind}
                      className={`h-[18px] w-[18px] shrink-0 ${
                        device.isOn ? 'text-accent' : 'text-ink-2'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="t-card-title truncate text-[14px] font-semibold leading-[1.38] text-ink group-hover:text-accent">
                        {device.name}
                      </p>
                      <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
                        {ROOM_LABELS[device.room]} · Chiếm {sharePct}% hôm nay
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono text-[14px] font-semibold leading-[1.4] tabular-nums text-ink">
                      {costVnd < 100 ? 'Không đáng kể' : formatVnd(costVnd)}
                    </span>
                    <ChevronRight
                      strokeWidth={1.6}
                      className="h-4 w-4 text-ink-3 group-hover:text-accent"
                      aria-hidden="true"
                    />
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

      {/* Progressive Disclosure: Electrical Units & EVN Tariff Breakdown */}
      <div className="rounded-2xl border border-line bg-elevated px-2 py-1">
        <Collapsible
          defaultOpen={false}
          indent
          title="Xem chi tiết số điện (kWh) & giá điện"
          trailing={`${todayKwh.toFixed(1)} kWh`}
        >
          <div className="divide-y divide-line text-[13px]">
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Công suất đang chạy</span>
              <span className="font-mono font-semibold tabular-nums text-ink">
                {liveKw.toFixed(2)} kW
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Tổng số điện hôm nay</span>
              <span className="font-mono font-semibold tabular-nums text-ink">
                {todayKwh.toFixed(1)} kWh
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Giờ điện rẻ (22h–4h)</span>
              <span className="font-mono tabular-nums text-ink">
                {EVN_TIER_META.offpeak.rateVnd.toLocaleString('vi-VN')} ₫/kWh
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Giờ bình thường</span>
              <span className="font-mono tabular-nums text-ink">
                {EVN_TIER_META.normal.rateVnd.toLocaleString('vi-VN')} ₫/kWh
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Giờ điện đắt (9h–11h, 17h–20h)</span>
              <span className="font-mono font-semibold tabular-nums text-status-warn-ink">
                {EVN_TIER_META.peak.rateVnd.toLocaleString('vi-VN')} ₫/kWh
              </span>
            </div>
          </div>
        </Collapsible>
      </div>
    </div>
  );
};
