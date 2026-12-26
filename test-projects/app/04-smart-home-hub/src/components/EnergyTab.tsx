import React, { useMemo } from 'react';
import { CheckCircle2, ChevronRight, Leaf, TrendingDown } from 'lucide-react';
import {
  BLENDED_RATE_USD,
  formatLiveHourlyUsd,
  formatSignedHourlyDelta,
  formatUsd,
  getHourlyCostUsd,
  ROOM_LABELS,
  UTILITY_TIER_META,
} from '../data/smartHomeData';
import type {
  EnergyFeedbackEvent,
  HourlyEnergyPoint,
  SmartDevice,
} from '../types';
import { DeviceIcon } from './DeviceIcon';
import { EnergyChartCanvas } from './EnergyChartCanvas';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { useRollingNumber } from './ui/useRollingNumber';

interface EnergyTabProps {
  hubId: string;
  devices: SmartDevice[];
  hourlyEnergy: HourlyEnergyPoint[];
  totalWatts: number;
  todayKwh: number;
  yesterdayKwh: number;
  estimatedUsd: number;
  dailyBudgetUsd: number;
  energyFeedback: EnergyFeedbackEvent | null;
  onOpenDevice: (deviceId: string) => void;
  onQuickApplySaving: (
    deviceId: string,
    kind: 'ac-eco' | 'heater-off',
    triggerEl?: HTMLElement
  ) => void;
}

export const EnergyTab: React.FC<EnergyTabProps> = ({
  hubId,
  devices,
  hourlyEnergy,
  totalWatts,
  todayKwh,
  yesterdayKwh,
  estimatedUsd,
  dailyBudgetUsd,
  energyFeedback,
  onOpenDevice,
  onQuickApplySaving,
}) => {
  const yesterdayUsd = yesterdayKwh * BLENDED_RATE_USD;
  const savedPct =
    yesterdayKwh > 0
      ? Math.round(((yesterdayKwh - todayKwh) / yesterdayKwh) * 100)
      : 0;
  const savedUsd = Math.max(0, yesterdayUsd - estimatedUsd);
  const monthlyEstimateUsd = estimatedUsd * 30;
  const budgetRatio = Math.max(0.06, Math.min(1, estimatedUsd / dailyBudgetUsd));
  const liveKw = Number((totalWatts / 1000).toFixed(2));
  const liveHourlyUsd = getHourlyCostUsd(totalWatts);
  const rollingHourlyUsd = useRollingNumber(liveHourlyUsd, 340, hubId);
  const hasDeltaCost =
    Boolean(energyFeedback) &&
    Math.abs(energyFeedback?.deltaHourlyUsd ?? 0) >= 0.005;

  const rankedDevices = useMemo(() => {
    const items = devices.map((device) => {
      const kwh = device.todayKwh;
      const costUsd = kwh * BLENDED_RATE_USD;
      return { device, kwh, costUsd };
    });
    items.sort((a, b) => b.costUsd - a.costUsd);
    return items;
  }, [devices]);

  const maxCostUsd = Math.max(0.2, ...rankedDevices.map((item) => item.costUsd));

  // Actionable, live-aware saving suggestion
  const coolAc = devices.find(
    (d) => d.kind === 'ac' && d.isOn && d.value <= 74
  );
  const activeHeater = devices.find((d) => d.kind === 'heater' && d.isOn);

  return (
    <div className="space-y-3.5 px-3 py-3">
      {/* Verdict-First Family Energy Summary */}
      <section
        aria-label="Daily energy spend overview"
        className="space-y-3 rounded-[20px] border border-line bg-elevated p-4 shadow-card"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="t-verdict text-[16.5px] font-semibold leading-[1.32] tracking-[-0.015em] text-ink">
              {savedPct > 0
                ? `${savedPct}% less spent than yesterday`
                : 'Daily energy spend is steady'}
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2 tabular-nums">
                {totalWatts <= 0
                  ? 'Minimal standby · $0.00/hr'
                  : `Live ${formatLiveHourlyUsd(rollingHourlyUsd)}`}
              </p>
              {hasDeltaCost && energyFeedback && (
                <span
                  key={`energy-delta-${energyFeedback.seq}`}
                  className={`delta-badge-pop whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold leading-[1.25] tabular-nums ${
                    energyFeedback.deltaHourlyUsd < 0
                      ? 'bg-status-ok-bg text-status-ok-ink'
                      : 'bg-status-warn-bg text-status-warn-ink'
                  }`}
                >
                  {formatSignedHourlyDelta(energyFeedback.deltaHourlyUsd)}
                </span>
              )}
            </div>
          </div>
          {savedPct > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-status-ok-bg px-2.5 py-1 text-[12px] font-semibold leading-[1.4] text-status-ok-ink tabular-nums">
              <TrendingDown strokeWidth={1.7} className="h-3.5 w-3.5" aria-hidden="true" />
              -{formatUsd(savedUsd)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-line pt-3">
          <div>
            <p className="t-meta text-[12px] font-medium leading-[1.4] text-ink-2">
              Today so far
            </p>
            <p className="t-kpi mt-0.5 font-mono text-[22px] font-semibold leading-[1.25] tabular-nums text-ink">
              {formatUsd(estimatedUsd)}
            </p>
          </div>
          <div className="border-l border-line pl-3">
            <p className="t-meta text-[12px] font-medium leading-[1.4] text-ink-2">
              Est. monthly
            </p>
            <p className="mt-0.5 font-mono text-[19px] font-semibold leading-[1.3] tabular-nums text-accent">
              ~{formatUsd(monthlyEstimateUsd)}
            </p>
          </div>
        </div>

        {/* Refined Daily Spend Cap Meter */}
        <div className="space-y-1.5">
          <div
            className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-high/90 ring-1 ring-inset ring-ink/[0.06] p-[1.5px]"
            aria-hidden="true"
          >
            <div
              className="meter-scale-fill h-full w-full rounded-full bg-accent"
              style={{
                transform: `scaleX(${budgetRatio.toFixed(4)})`,
              }}
            />
            {energyFeedback && (
              <div
                key={`energy-meter-pulse-${energyFeedback.seq}`}
                className={`meter-pulse-sweep pointer-events-none absolute inset-[1.5px] rounded-full ${
                  energyFeedback.deltaHourlyUsd > 0
                    ? 'bg-status-warn-dot'
                    : 'bg-status-ok-dot'
                }`}
              />
            )}
          </div>
          <p className="t-meta text-[12px] leading-[1.4] text-ink-3 tabular-nums">
            Well within your daily cap ({formatUsd(dailyBudgetUsd)}/day)
          </p>
        </div>
      </section>

      {/* Practical 1-Tap Money-Saving Tip */}
      {coolAc ? (
        <section
          aria-label="Energy saving tip"
          className="flex items-center justify-between gap-3 rounded-[18px] border border-accent/30 bg-accent-soft/60 p-3.5 shadow-card-active"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <Leaf
              strokeWidth={1.65}
              className="mt-0.5 h-5 w-5 shrink-0 text-accent"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="t-card-title text-[14px] font-semibold leading-[1.35] text-ink">
                Raise AC to 76°F
              </p>
              <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
                Saves about $0.35 tonight while staying comfortable.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={(e) => onQuickApplySaving(coolAc.id, 'ac-eco', e.currentTarget)}
            className="shrink-0"
          >
            Set 76°F
          </Button>
        </section>
      ) : activeHeater ? (
        <section
          aria-label="Energy saving tip"
          className="flex items-center justify-between gap-3 rounded-[18px] border border-status-warn-dot/35 bg-status-warn-bg/75 p-3.5"
        >
          <div className="min-w-0">
            <p className="t-card-title text-[14px] font-semibold leading-[1.35] text-ink">
              Water heater is running
            </p>
            <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
              Turning it off after showers trims peak evening spend.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => onQuickApplySaving(activeHeater.id, 'heater-off', e.currentTarget)}
            className="shrink-0"
          >
            Turn off
          </Button>
        </section>
      ) : (
        <section
          aria-label="Energy efficiency status"
          className="flex items-center gap-2.5 rounded-[18px] border border-status-ok-dot/25 bg-status-ok-bg/65 px-3.5 py-3"
        >
          <CheckCircle2
            strokeWidth={1.65}
            className="h-5 w-5 shrink-0 text-status-ok-dot"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="t-card-title text-[14px] font-semibold leading-[1.35] text-status-ok-ink">
              Home energy is running efficiently
            </p>
            <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
              Climate and major appliances are balanced for low spend.
            </p>
          </div>
        </section>
      )}

      {/* Story-First 24h Spending Chart with USD Daily Cap Reference Line */}
      <EnergyChartCanvas
        data={hourlyEnergy}
        liveKw={liveKw}
        dailyBudgetUsd={dailyBudgetUsd}
      />

      {/* Appliance Spending Breakdown */}
      <section aria-label="Top energy spenders today" className="space-y-2">
        <h2 className="px-0.5 text-[13px] font-semibold leading-[1.4] text-ink-2">
          Top spenders today
        </h2>

        <div className="space-y-2">
          {rankedDevices.map(({ device, kwh, costUsd }) => {
            const shareRatio = Math.max(0.04, Math.min(1, costUsd / maxCostUsd));
            const shareClipRight = `${(100 - shareRatio * 100).toFixed(1)}%`;
            const sharePct =
              todayKwh > 0 ? Math.round((kwh / todayKwh) * 100) : 0;

            return (
              <button
                key={device.id}
                type="button"
                onClick={() => onOpenDevice(device.id)}
                className="group w-full rounded-[18px] border border-line bg-elevated p-3.5 text-left shadow-card transition-colors duration-150 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <DeviceIcon
                      kind={device.kind}
                      className={`h-[18px] w-[18px] shrink-0 ${
                        device.isOn ? 'text-accent' : 'text-ink-3'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="t-card-title truncate whitespace-nowrap text-[14px] font-semibold leading-[1.35] text-ink group-hover:text-accent">
                        {device.name}
                      </p>
                      <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
                        {ROOM_LABELS[device.room]} · {sharePct}% of today
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono text-[14px] font-semibold leading-[1.4] tabular-nums text-ink">
                      {costUsd < 0.03 ? 'Under $0.03' : formatUsd(costUsd)}
                    </span>
                    <ChevronRight
                      strokeWidth={1.6}
                      className="h-4 w-4 text-ink-3 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Refined proportion bar */}
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface-high/85 ring-1 ring-inset ring-ink/[0.05] p-[1px]">
                  <div
                    className="meter-fill h-full w-full rounded-full bg-accent"
                    style={{
                      clipPath: `inset(0 ${shareClipRight} 0 0 round 9999px)`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Progressive Disclosure: Electrical Units & Time-of-Use Tariff */}
      <div className="rounded-[18px] border border-line bg-elevated px-2 py-1 shadow-card">
        <Collapsible
          defaultOpen={false}
          indent
          title="Usage details (kWh) & utility rates"
          trailing={`${todayKwh.toFixed(1)} kWh`}
        >
          <div className="divide-y divide-line text-[13px]">
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Current draw</span>
              <span className="font-mono font-semibold tabular-nums text-ink">
                {liveKw.toFixed(2)} kW
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Total today</span>
              <span className="font-mono font-semibold tabular-nums text-ink">
                {todayKwh.toFixed(1)} kWh
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Off-peak (10 PM–5 AM)</span>
              <span className="font-mono tabular-nums text-ink">
                {formatUsd(UTILITY_TIER_META.offpeak.rateUsd)}/kWh
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Standard hours</span>
              <span className="font-mono tabular-nums text-ink">
                {formatUsd(UTILITY_TIER_META.normal.rateUsd)}/kWh
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-ink-2">Peak hours (4 PM–9 PM)</span>
              <span className="font-mono font-semibold tabular-nums text-status-warn-ink">
                {formatUsd(UTILITY_TIER_META.peak.rateUsd)}/kWh
              </span>
            </div>
          </div>
        </Collapsible>
      </div>
    </div>
  );
};
