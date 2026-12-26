import { BookOpen, Check, ChevronRight, Lock, RotateCcw } from 'lucide-react';
import {
  formatDuration,
  type HabitItem,
  type NightRecord,
} from '../../data/biometrics';
import { HypnogramCanvas } from '../charts/HypnogramCanvas';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';
import { useRollingNumber } from '../ui/useRollingNumber';

interface TodayTabProps {
  night: NightRecord;
  habits: HabitItem[];
  habitMap: Record<string, boolean>;
  onToggleHabit: (id: string) => void;
  onResetHabits: () => void;
  journalText: string;
  onOpenJournal: () => void;
  onOpenMetricsExplainer: () => void;
  onGoToSleepTab: () => void;
  privacyLocked: boolean;
  onUnlockPrivacy: () => void;
}

export function TodayTab({
  night,
  habits,
  habitMap,
  onToggleHabit,
  onResetHabits,
  journalText,
  onOpenJournal,
  onOpenMetricsExplainer,
  onGoToSleepTab,
  privacyLocked,
  onUnlockPrivacy,
}: TodayTabProps) {
  const doneCount = habits.filter((h) => habitMap[h.id]).length;
  const rollingScore = useRollingNumber(night.readinessScore, 340);
  const rollingSleepMin = useRollingNumber(night.sleepDurationMin, 340);
  const markerLeft = privacyLocked ? 50 : Math.max(8, Math.min(92, night.baselinePositionPct));
  const markerColor = night.readinessTone === 'sage' ? '#5CC49E' : '#D9A45B';

  return (
    <div className="space-y-3.5">
      {/* Verdict-First Morning Check-in Hero with Calm Personal Baseline Range */}
      <section
        aria-label="Today recovery readiness"
        className="rounded-2xl bg-elevated border border-line specular-top p-4 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12.5px] font-medium text-ink-3 leading-[1.4]">
            {night.dateFull}
          </p>
          {privacyLocked ? (
            <Button
              variant="ghost"
              compact
              icon={<Lock className="h-3.5 w-3.5" strokeWidth={1.45} />}
              onClick={onUnlockPrivacy}
            >
              Show
            </Button>
          ) : (
            <StatusBadge tone={night.readinessTone} label={night.readinessBadge} dot />
          )}
        </div>

        {/* 2-Second Human Verdict + Everyday Daily Guidance */}
        <div className="space-y-1.5">
          <h1 className="font-display text-[22px] font-semibold leading-[1.22] tracking-[-0.025em] text-ink [text-wrap:balance]">
            {privacyLocked ? 'Recovery numbers are hidden' : night.verdictHeadline}
          </h1>
          <p className="text-[13.5px] leading-[1.5] text-ink-2 [text-wrap:balance]">
            {privacyLocked
              ? 'Tap Show to reveal your morning readiness summary.'
              : night.dailyGuidance}
          </p>
        </div>

        {/* Personal Steady Range Band */}
        <div className="pt-0.5 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-2 leading-[1.4]">
              Your steady range
            </span>
            <span className="font-mono text-[12px] tabular-nums leading-[1.4]">
              {privacyLocked ? (
                <span className="text-ink-3">••/100</span>
              ) : (
                <>
                  <span className="font-semibold text-ink">{rollingScore}</span>
                  <span className="text-ink-3">/100</span>
                </>
              )}
            </span>
          </div>

          <div
            className="relative h-2.5 w-full rounded-full bg-canvas border border-line"
            style={{ containerType: 'inline-size' }}
            role="img"
            aria-label={
              privacyLocked
                ? 'Personal steady range hidden'
                : `Today recovery position: ${night.baselineCaption}`
            }
          >
            {/* Shaded personal steady range band (36% to 72%) */}
            <div
              className="absolute inset-y-0 rounded-full bg-sage/20 border-x border-sage-line"
              style={{ left: '36%', width: '36%' }}
              aria-hidden="true"
            />
            {/* GPU-composited sliding position bead (translate3d/scale, zero layout reflow) */}
            {!privacyLocked && (
              <span
                className="tactile-glide absolute left-0 top-1/2 flex h-4 w-4 items-center justify-center will-change-transform"
                style={{
                  transform: `translate3d(calc(${markerLeft}cqw - 50%), -50%, 0)`,
                }}
                aria-hidden="true"
              >
                <span
                  key={night.id}
                  className="tactile-beacon-pulse absolute inset-0 rounded-full"
                  style={{ border: `1.5px solid ${markerColor}` }}
                />
                <span
                  className="relative h-4 w-4 rounded-full border-[2.5px] border-elevated ring-1 ring-white/20"
                  style={{ backgroundColor: markerColor }}
                />
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] leading-[1.4] text-ink-3">
            <span>Rest</span>
            <span className="text-ink-2 font-medium">Steady zone</span>
            <span>Peak</span>
          </div>
        </div>

        {/* 3 Calm Summary Metrics (Clean hairline dividers, zero nested boxes) */}
        <div className="grid grid-cols-3 divide-x divide-white/[0.08] border-y border-line py-2.5">
          <div className="pr-2 min-w-0">
            <p className="text-[11px] text-ink-3 leading-[1.4]">{night.summaryDurationLabel}</p>
            <p className="mt-0.5 font-mono text-[13.5px] font-semibold tabular-nums text-ink leading-[1.35]">
              {privacyLocked ? '••h ••m' : formatDuration(rollingSleepMin)}
            </p>
          </div>
          <div className="px-2.5 min-w-0">
            <p className="text-[11px] text-ink-3 leading-[1.4]">Resting heart</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink leading-[1.35] whitespace-nowrap">
              {privacyLocked ? 'Hidden' : night.heartCalmLabel}
            </p>
          </div>
          <div className="pl-2.5 min-w-0">
            <p className="text-[11px] text-ink-3 leading-[1.4]">Stress</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink leading-[1.35] whitespace-nowrap">
              {privacyLocked ? 'Hidden' : night.relaxLevelLabel}
            </p>
          </div>
        </div>

        {/* 1-Tap Progressive Disclosure for Exact Biometrics + Plain Explanations */}
        <button
          type="button"
          onClick={onOpenMetricsExplainer}
          className="!mt-2 flex w-full min-h-[44px] -mb-1.5 items-center justify-between gap-2 rounded-xl px-1.5 py-1 text-left hover:bg-white/[0.03] active:scale-[0.99] transition-[transform,background-color,color] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
        >
          <span className="text-[13px] font-medium leading-[1.4] text-accent">
            View detailed biometrics &amp; plain guide
          </span>
          <ChevronRight
            className="h-4 w-4 text-accent shrink-0"
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </button>
      </section>

      {/* Story-First Nocturnal Sleep Stages Card (Full-width single-line heading, zero orphan wrap) */}
      <section
        aria-label="Nocturnal sleep stages"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3"
      >
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-medium text-ink-3 leading-[1.4] tabular-nums">
              {night.bedtimeLabel} → {night.waketimeLabel} · {night.sleepDurationVerdict}
            </p>
            <button
              type="button"
              onClick={onGoToSleepTab}
              className="inline-flex min-h-[44px] min-w-[44px] -my-2 -mr-2 shrink-0 items-center gap-0.5 rounded-lg px-2 text-[12px] font-medium leading-[1.4] text-accent hover:text-accent-bright transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
            >
              <span>7 Days</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
          <h2 className="font-display text-[15px] sm:text-[15.5px] font-semibold leading-[1.3] tracking-[-0.02em] text-ink [text-wrap:balance]">
            {privacyLocked ? 'Nocturnal sleep stages' : night.sleepTakeaway}
          </h2>
        </div>

        <HypnogramCanvas night={night} privacyLocked={privacyLocked} />
      </section>

      {/* Everyday Recovery Habits & Morning Note */}
      <section
        aria-label="Evening wind-down habits"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
              Evening wind-down habits
            </h2>
            <span className="font-mono text-[12px] tabular-nums text-accent">
              {doneCount}/{habits.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onResetHabits}
            disabled={doneCount === 0}
            className="inline-flex min-h-[44px] min-w-[44px] -my-1.5 -mr-1.5 items-center gap-1.5 rounded-lg px-2 text-[12.5px] font-medium leading-[1.4] text-ink-3 hover:text-ink disabled:opacity-40 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.45} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="space-y-2">
          {habits.map((habit) => {
            const checked = Boolean(habitMap[habit.id]);
            return (
              <button
                key={habit.id}
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onToggleHabit(habit.id)}
                className={[
                  'flex w-full min-h-[54px] items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left',
                  'border transition-[background-color,border-color,transform] duration-150 active:scale-[0.99] touch-manipulation',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
                  checked
                    ? 'bg-elevated border-sage-line specular-top-subtle'
                    : 'bg-canvas border-line hover:bg-elevated/60',
                ].join(' ')}
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-medium leading-[1.4] text-ink">
                    {habit.label}
                  </p>
                  <p className="text-[12px] leading-[1.4] text-ink-3 mt-0.5 truncate">
                    {habit.detail}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className={[
                    'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
                    checked
                      ? 'bg-sage border-sage text-accent-ink'
                      : 'bg-transparent border-line-strong text-transparent',
                  ].join(' ')}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-1 space-y-2.5">
          {journalText.trim() && (
            <div className="ml-2 pl-3 border-l border-line-strong">
              <p className="text-[11.5px] font-medium text-ink-3 leading-[1.4]">
                Note · {night.shortDate}
              </p>
              <p className="mt-0.5 text-[12.5px] leading-[1.5] text-ink-2 line-clamp-2">
                {journalText}
              </p>
            </div>
          )}

          <Button
            variant="secondary"
            fullWidth
            icon={<BookOpen className="h-4 w-4 text-accent" strokeWidth={1.45} />}
            onClick={onOpenJournal}
          >
            Morning note
          </Button>
        </div>
      </section>
    </div>
  );
}
