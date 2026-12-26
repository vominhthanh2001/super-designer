import { Lock } from 'lucide-react';
import {
  formatDeltaHuman,
  formatDuration,
  SEVEN_DAY_SLEEP,
  STAGE_META,
  type NightRecord,
} from '../../data/biometrics';
import { SleepDebtCanvas } from '../charts/SleepDebtCanvas';
import { Button } from '../ui/Button';
import { Collapsible } from '../ui/Collapsible';
import { useRollingNumber } from '../ui/useRollingNumber';

interface SleepTabProps {
  night: NightRecord;
  privacyLocked: boolean;
  onUnlockPrivacy: () => void;
}

export function SleepTab({ night, privacyLocked, onUnlockPrivacy }: SleepTabProps) {
  const rollingSleepMin = useRollingNumber(night.sleepDurationMin, 340);
  const netSevenDayDelta = SEVEN_DAY_SLEEP.reduce((acc, p) => acc + p.debtDeltaMin, 0);
  const weekHeadline =
    netSevenDayDelta >= 0
      ? 'You met your sleep goal this week'
      : 'Close to goal across the last 7 nights';

  return (
    <div className="space-y-3.5">
      {/* Story-First Sleep Quality Breakdown */}
      <section
        aria-label="Sleep stage breakdown"
        className="rounded-2xl bg-elevated border border-line specular-top p-4 space-y-3.5"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <h1 className="font-display text-[17px] font-semibold leading-[1.3] tracking-[-0.015em] text-ink [text-wrap:balance]">
              {privacyLocked ? 'Sleep stages' : night.sleepQualityHeadline}
            </h1>
            <p className="text-[12px] text-ink-3 leading-[1.4] mt-0.5 tabular-nums">
              {night.bedtimeLabel} → {night.waketimeLabel} · {night.dateFull}
            </p>
          </div>
          <span className="font-mono text-[15px] font-semibold tabular-nums text-ink shrink-0">
            {privacyLocked ? '••h ••m' : formatDuration(rollingSleepMin)}
          </span>
        </div>

        {/* Horizontal 4-Stage Visual Proportion Bar */}
        <div
          className="flex h-3 w-full overflow-hidden rounded-full bg-canvas gap-0.5 p-0.5 border border-line"
          role="img"
          aria-label="Sleep stage proportions bar"
        >
          {night.stages.map((s) => (
            <div
              key={s.stage}
              style={{
                width: `${s.percent}%`,
                backgroundColor: STAGE_META[s.stage].color,
              }}
              className="h-full rounded-full first:rounded-l-full last:rounded-r-full"
            />
          ))}
        </div>

        {/* Structurally Indented Plain-English Stage Rows */}
        <div className="ml-1.5 pl-3 border-l border-line-strong space-y-2.5">
          {night.stages.map((s) => (
            <div key={s.stage} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: STAGE_META[s.stage].color }}
                  aria-hidden="true"
                />
                <span className="text-[13px] font-medium text-ink leading-[1.4] shrink-0">
                  {s.label}
                </span>
                <span className="text-[11.5px] text-ink-3 leading-[1.4] truncate">
                  {s.roleHint}
                </span>
              </div>
              <div className="flex items-baseline gap-2 font-mono text-[12.5px] tabular-nums shrink-0 text-right">
                <span className="text-ink font-medium">
                  {privacyLocked ? '••' : formatDuration(s.minutes)}
                </span>
                <span className="text-ink-3 w-8 text-right">
                  {privacyLocked ? '••%' : `${s.percent}%`}
                </span>
              </div>
            </div>
          ))}
        </div>

        {privacyLocked && (
          <div className="pt-2 flex items-center justify-between gap-2 border-t border-line">
            <span className="text-[12px] text-ink-3">Numbers hidden in privacy mode</span>
            <Button
              variant="ghost"
              compact
              icon={<Lock className="h-3.5 w-3.5" strokeWidth={1.45} />}
              onClick={onUnlockPrivacy}
            >
              Show
            </Button>
          </div>
        )}
      </section>

      {/* Story-First 7-Day Sleep Rhythm Chart (1 Clear Goal Line) */}
      <section
        aria-label="Seven-day sleep rhythm"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-display text-[15.5px] font-semibold leading-[1.35] text-ink [text-wrap:balance]">
              {weekHeadline}
            </h2>
            <p className="text-[12px] text-ink-3 leading-[1.4] mt-0.5">
              Dashed line marks your 7h 30m nightly goal
            </p>
          </div>
          <span
            className={`font-mono text-[12px] font-semibold tabular-nums shrink-0 pt-0.5 ${
              netSevenDayDelta >= 0 ? 'text-sage' : 'text-accent'
            }`}
          >
            {privacyLocked ? '••' : formatDeltaHuman(netSevenDayDelta)}
          </span>
        </div>

        <SleepDebtCanvas
          points={SEVEN_DAY_SLEEP}
          selectedNightId="2026-12-24"
          privacyLocked={privacyLocked}
        />
      </section>

      {/* Plain-Language Sleep Observations */}
      <section
        aria-label="Sleep factors"
        className="rounded-2xl bg-surface border border-line specular-top px-4 pt-3.5 pb-1"
      >
        <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink mb-1">
          What shaped your sleep?
        </h2>
        <div>
          {night.insights.map((item, idx) => (
            <Collapsible
              key={item.id}
              title={item.title}
              trailing={privacyLocked ? 'Hidden' : item.metric}
              defaultOpen={idx === 0}
              indent
            >
              <p>{item.summary}</p>
              <p className="mt-1.5 text-ink-3">{item.guidance}</p>
            </Collapsible>
          ))}
        </div>
      </section>
    </div>
  );
}
