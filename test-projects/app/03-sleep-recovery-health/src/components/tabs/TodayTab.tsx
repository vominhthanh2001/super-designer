import { BookOpen, Check, ChevronRight, Lock, RotateCcw } from 'lucide-react';
import {
  formatDuration,
  type HabitItem,
  type NightRecord,
} from '../../data/biometrics';
import { HypnogramCanvas } from '../charts/HypnogramCanvas';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';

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
  const markerLeft = privacyLocked ? 50 : Math.max(8, Math.min(92, night.baselinePositionPct));
  const markerColor = night.readinessTone === 'sage' ? '#58B894' : '#D9A45B';

  return (
    <div className="space-y-3.5">
      {/* Verdict-First Morning Check-in Hero with Soft Personal Range Band */}
      <section
        aria-label="Tình trạng cơ thể hôm nay"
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
              Hiện lại
            </Button>
          ) : (
            <StatusBadge tone={night.readinessTone} label={night.readinessBadge} dot />
          )}
        </div>

        {/* 2-Second Human Verdict + Everyday Daily Guidance */}
        <div className="space-y-1.5">
          <h1 className="font-display text-[22px] font-semibold leading-[1.24] tracking-[-0.02em] text-ink">
            {privacyLocked ? 'Số liệu sức khỏe đang ẩn' : night.verdictHeadline}
          </h1>
          <p className="text-[13.5px] leading-[1.52] text-ink-2">
            {privacyLocked
              ? 'Chạm nút Hiện lại để xem nhận xét phục hồi sáng nay.'
              : night.dailyGuidance}
          </p>
        </div>

        {/* Personal Baseline Range Band (Calm Oura / Gentler Streak Reference) */}
        <div className="pt-1 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-2 leading-[1.4]">
              So với mức ổn định của bạn
            </span>
            <span className="font-mono text-[12px] tabular-nums text-ink-3">
              {privacyLocked ? '••/100' : `${night.readinessScore}/100`}
            </span>
          </div>

          <div
            className="relative h-3 w-full rounded-full bg-canvas border border-line"
            role="img"
            aria-label={
              privacyLocked
                ? 'Vùng ổn định cá nhân đang ẩn'
                : `Mức phục hồi hôm nay: ${night.baselineCaption}`
            }
          >
            {/* Shaded personal stability range band (44% to 78%) */}
            <div
              className="absolute top-0 bottom-0 rounded-full bg-sage/20 border-x border-sage-line"
              style={{ left: '44%', width: '34%' }}
              aria-hidden="true"
            />
            {/* Today's position marker */}
            {!privacyLocked && (
              <span
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full border-2 border-elevated"
                style={{ left: `${markerLeft}%`, backgroundColor: markerColor }}
                aria-hidden="true"
              />
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] leading-[1.4] text-ink-3">
            <span>Cần nghỉ</span>
            <span className="text-ink-2">Vùng ổn định</span>
            <span>Sung sức</span>
          </div>
        </div>

        {/* 3-Cue Everyday Summary Strip (Clean hairline dividers, zero nested boxes) */}
        <div className="grid grid-cols-3 divide-x divide-white/[0.08] border-y border-line py-2.5">
          <div className="pr-2 min-w-0">
            <p className="text-[11px] text-ink-3 leading-[1.4]">Ngủ đêm qua</p>
            <p className="mt-0.5 font-mono text-[13.5px] font-semibold tabular-nums text-ink leading-[1.35]">
              {privacyLocked ? '••g ••p' : formatDuration(night.sleepDurationMin)}
            </p>
          </div>
          <div className="px-2.5 min-w-0">
            <p className="text-[11px] text-ink-3 leading-[1.4]">Tim khi ngủ</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink leading-[1.35] whitespace-nowrap">
              {privacyLocked ? 'Đang ẩn' : night.heartCalmLabel}
            </p>
          </div>
          <div className="pl-2.5 min-w-0">
            <p className="text-[11px] text-ink-3 leading-[1.4]">Độ thư giãn</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink leading-[1.35] whitespace-nowrap">
              {privacyLocked ? 'Đang ẩn' : night.relaxLevelLabel}
            </p>
          </div>
        </div>

        {/* 1-Tap Progressive Disclosure for Exact Numbers + Plain Explanations */}
        <button
          type="button"
          onClick={onOpenMetricsExplainer}
          className="flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl px-1 py-1 text-left hover:text-ink active:scale-[0.99] transition-[transform,color] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
        >
          <span className="text-[13px] font-medium leading-[1.4] text-accent">
            Xem chỉ số chi tiết &amp; giải thích dễ hiểu
          </span>
          <ChevronRight
            className="h-4 w-4 text-accent shrink-0"
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </button>
      </section>

      {/* Story-First Last Night's Sleep Card */}
      <section
        aria-label="Diễn biến giấc ngủ đêm qua"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-display text-[15.5px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink">
              {privacyLocked ? 'Diễn biến giấc ngủ' : night.sleepTakeaway}
            </h2>
            <p className="mt-0.5 text-[12px] text-ink-3 leading-[1.4]">
              {night.bedtimeLabel} → {night.waketimeLabel} · {night.sleepDurationVerdict}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToSleepTab}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg px-2 text-[12.5px] font-medium leading-[1.4] text-accent hover:text-accent-bright transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
          >
            <span>7 ngày</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <HypnogramCanvas night={night} privacyLocked={privacyLocked} />
      </section>

      {/* Everyday Recovery Habits & Morning Note */}
      <section
        aria-label="Thói quen dễ ngủ hôm nay"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
              Thói quen dễ ngủ tối nay
            </h2>
            <span className="font-mono text-[12px] tabular-nums text-accent">
              {doneCount}/{habits.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onResetHabits}
            disabled={doneCount === 0}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-[12.5px] font-medium leading-[1.4] text-ink-3 hover:text-ink disabled:opacity-40 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.45} aria-hidden="true" />
            <span>Đặt lại</span>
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
                Ghi chú đêm {night.shortDate}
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
            Ghi chú sáng nay
          </Button>
        </div>
      </section>
    </div>
  );
}
