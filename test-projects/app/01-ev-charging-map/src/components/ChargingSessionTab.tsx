import { useEffect, useState } from 'react';
import { BatteryCharging, MapPin, Square } from 'lucide-react';
import {
  formatForgivingEta,
  formatUsd,
  rangeMiFromPercent,
  VEHICLE_PROFILE,
  type ActiveChargeSession,
} from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { StatusBadge } from './ui/StatusBadge';

interface ChargingSessionTabProps {
  session: ActiveChargeSession | null;
  arrivalTick?: number;
  lastStoppedSummary: { stationName: string; addedMi: number; totalUsd: number } | null;
  onChangeTarget: (target: 80 | 90 | 100) => void;
  onStopSession: () => void;
  onOpenMap: () => void;
}

const TARGET_OPTIONS: { value: '80' | '90' | '100'; label: string }[] = [
  { value: '80', label: '80% Daily' },
  { value: '90', label: '90%' },
  { value: '100', label: '100% Trip' },
];

export function ChargingSessionTab({
  session,
  arrivalTick = 0,
  lastStoppedSummary,
  onChangeTarget,
  onStopSession,
  onOpenMap,
}: ChargingSessionTabProps) {
  const [stopState, setStopState] = useState<ButtonActionState>('idle');

  useEffect(() => {
    setStopState('idle');
  }, [session?.sessionCode]);

  if (!session) {
    return (
      <div className="px-4 py-5 space-y-3.5">
        <div className="rounded-2xl border border-line-strong bg-surface p-5 text-center space-y-3.5 shadow-card">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-surface-sub text-accent mx-auto">
            <BatteryCharging className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-[16px] font-semibold text-ink leading-[1.35]">Not plugged in</h2>
            <p className="text-[13px] text-ink-muted leading-[1.45]">
              Pick an open charger on the map to start a fast session.
            </p>
          </div>
          <Button
            variant="primary"
            fullWidth
            icon={<MapPin className="w-4 h-4" strokeWidth={1.5} />}
            onClick={onOpenMap}
          >
            Find nearest charger
          </Button>
        </div>

        {lastStoppedSummary && (
          <div className="rounded-2xl border border-line bg-surface p-4 space-y-1.5">
            <div className="text-[12px] font-medium text-ink-subtle leading-[1.4]">Last session</div>
            <div className="text-[14.5px] font-semibold text-ink leading-[1.4]">
              {lastStoppedSummary.stationName}
            </div>
            <div className="flex items-center justify-between text-[13px] tabular-nums text-ink-muted pt-1 border-t border-line">
              <span>Added ~{lastStoppedSummary.addedMi} mi</span>
              <span className="font-mono font-semibold text-ink">
                {formatUsd(lastStoppedSummary.totalUsd)}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  const estimatedCost = Number((session.kwhDelivered * session.pricePerKwh).toFixed(2));
  const remainingPct = Math.max(0, session.targetPercent - session.currentPercent);
  const remainingMin =
    remainingPct === 0
      ? 0
      : Math.max(
          1,
          Math.round(
            (remainingPct * (VEHICLE_PROFILE.batteryKwh / 100)) / (session.powerKw / 60),
          ),
        );
  const currentRangeMi = rangeMiFromPercent(session.currentPercent);
  const addedRangeMi = Math.max(
    3,
    rangeMiFromPercent(session.currentPercent) - rangeMiFromPercent(session.startPercent),
  );
  const progressRatio = Math.min(1, Math.max(0.02, session.currentPercent / 100));
  const targetMarkerLeft = `${session.targetPercent}%`;
  const isDone = remainingPct === 0;

  const handleStopClick = () => {
    if (stopState !== 'idle') return;
    setStopState('loading');
    window.setTimeout(() => {
      setStopState('success');
      window.setTimeout(() => {
        onStopSession();
      }, 360);
    }, 420);
  };

  return (
    <div className="px-4 py-3.5 space-y-3.5">
      {/* Verdict-First Live Charging Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-surface p-4 shadow-card space-y-4">
        {arrivalTick > 0 && (
          <span
            key={`session-arrival-${session.sessionCode}-${arrivalTick}`}
            aria-hidden="true"
            className="arrival-highlight-overlay pointer-events-none absolute inset-0 rounded-2xl bg-accent/15"
          />
        )}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[12.5px] font-medium text-ink-muted leading-[1.4]">
              {session.stationName} · {session.bayName}
            </div>
            <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-ink leading-[1.35] mt-0.5">
              {formatForgivingEta(remainingMin, session.targetPercent)}
            </h2>
          </div>
          <StatusBadge
            tone="ok"
            label={isDone ? 'Complete' : session.humanSpeedLabel}
            livePulse={!isDone}
          />
        </div>

        {/* Big Human Battery % + Driving Range (mi) */}
        <div className="space-y-2.5">
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="text-[42px] font-bold tracking-[-0.03em] text-ink leading-[1.16] font-mono tabular-nums">
                {session.currentPercent}%
              </span>
              <span className="text-[13px] font-medium text-ink-muted leading-[1.4]">battery</span>
            </div>

            <div className="text-right">
              <div className="text-[18px] font-semibold text-accent font-mono tabular-nums leading-[1.28]">
                ~{currentRangeMi} mi
              </div>
              <div className="text-[12px] text-ink-subtle leading-[1.4]">estimated range</div>
            </div>
          </div>

          <div className="relative h-3.5 rounded-full bg-surface-sub overflow-hidden border border-line">
            <div
              className="h-full w-full origin-left rounded-full bg-accent transition-transform duration-500"
              style={{ transform: `scaleX(${progressRatio})` }}
            />
            <span
              className="absolute top-0 bottom-0 w-0.5 bg-ink/45"
              style={{ left: targetMarkerLeft }}
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center justify-between text-[12px] font-mono tabular-nums text-ink-subtle leading-[1.4]">
            <span>Plugged in {session.startPercent}%</span>
            <span>Auto-stop {session.targetPercent}%</span>
          </div>
        </div>

        {/* 2 everyday human outcomes: estimated cost + range added */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-line">
          <div className="pl-3 border-l-2 border-accent-line">
            <div className="text-[12px] text-ink-subtle leading-[1.4]">Estimated cost</div>
            <div className="text-[16px] font-mono font-semibold text-ink tabular-nums leading-[1.4] mt-0.5">
              {formatUsd(estimatedCost)}
            </div>
          </div>
          <div className="pl-3 border-l border-line">
            <div className="text-[12px] text-ink-subtle leading-[1.4]">Range added</div>
            <div className="text-[16px] font-mono font-semibold text-ink tabular-nums leading-[1.4] mt-0.5">
              +{addedRangeMi} mi
            </div>
          </div>
        </div>
      </div>

      {/* Target limit picker */}
      <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13.5px] font-semibold text-ink leading-[1.4]">Charge limit</span>
          <span className="text-[12px] text-ink-subtle leading-[1.4]">Auto-stops at target</span>
        </div>
        <SegmentedTabs
          value={String(session.targetPercent) as '80' | '90' | '100'}
          options={TARGET_OPTIONS}
          onChange={(v) => onChangeTarget(Number(v) as 80 | 90 | 100)}
          ariaLabel="Charging stop limit"
        />
      </div>

      {/* Progressive disclosure for raw metrics & session code */}
      <div className="rounded-2xl border border-line bg-surface px-3.5 py-1.5">
        <Collapsible
          indent
          trigger={
            <span className="text-[13.5px] font-semibold text-ink leading-[1.4]">
              Session details & code
            </span>
          }
        >
          <div className="space-y-1.5 text-[12.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">Session ID</span>
              <CopyableValue value={session.sessionCode} label="session ID" />
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Energy delivered</span>
              <span className="font-mono tabular-nums text-ink">
                {session.kwhDelivered.toFixed(1)} kWh
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Live power</span>
              <span className="font-mono tabular-nums text-ink">
                {Math.round(session.powerKw)} kW ({session.techSpec})
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Started</span>
              <span className="font-mono tabular-nums text-ink">
                {session.startedAt} ({session.elapsedMinutes} min)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink-muted">Payment</span>
              <span className="text-ink font-medium">{session.paymentMethod}</span>
            </div>
          </div>
        </Collapsible>
      </div>

      {/* Stop charging CTA */}
      <Button
        variant="danger"
        fullWidth
        actionState={stopState}
        icon={<Square className="w-4 h-4 fill-current" strokeWidth={1.5} />}
        onClick={handleStopClick}
      >
        {isDone ? 'Finish & pay' : 'Stop charging & pay'}
      </Button>
    </div>
  );
}
