import { BookOpen, Check, Lock, RotateCcw } from 'lucide-react';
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
  privacyLocked: boolean;
  onUnlockPrivacy: () => void;
}

const RING_RADIUS = 36;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TodayTab({
  night,
  habits,
  habitMap,
  onToggleHabit,
  onResetHabits,
  journalText,
  onOpenJournal,
  privacyLocked,
  onUnlockPrivacy,
}: TodayTabProps) {
  const doneCount = habits.filter((h) => habitMap[h.id]).length;
  const ringRatio = privacyLocked ? 0.25 : Math.max(0.05, Math.min(1, night.readinessScore / 100));
  const dashOffset = RING_CIRCUMFERENCE * (1 - ringRatio);
  const ringStroke =
    night.readinessTone === 'sage'
      ? '#58B894'
      : night.readinessTone === 'danger'
        ? '#E26D6D'
        : '#D9A45B';

  const hrvSign = night.hrvDeltaMs >= 0 ? '+' : '';
  const rhrSign = night.rhrDeltaBpm >= 0 ? '+' : '';

  return (
    <div className="space-y-3.5">
      {/* Calm Biometric Readiness Strip (Sculpted Single Instrument Card, zero 4-KPI box wall) */}
      <section
        aria-label="Tổng quan phục hồi"
        className="rounded-2xl bg-elevated border border-line specular-top p-4"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
          <div className="min-w-0">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-ink-3 leading-[1.4]">
              Điểm phục hồi
            </p>
            <p className="text-[12.5px] text-ink-2 leading-[1.4] mt-0.5 truncate">
              {night.dateFull}
            </p>
          </div>
          {privacyLocked ? (
            <Button variant="ghost" compact icon={<Lock className="h-3.5 w-3.5" strokeWidth={1.45} />} onClick={onUnlockPrivacy}>
              Mở khóa
            </Button>
          ) : (
            <StatusBadge tone={night.readinessTone} label={night.readinessStatus} dot />
          )}
        </div>

        <div className="mt-3.5 flex items-center gap-4">
          {/* Calibrated SVG Aperture Ring */}
          <div className="relative h-[88px] w-[88px] shrink-0 flex items-center justify-center">
            <svg width="88" height="88" viewBox="0 0 88 88" className="-rotate-90" aria-hidden="true">
              <circle
                cx="44"
                cy="44"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="6"
              />
              <circle
                cx="44"
                cy="44"
                r={RING_RADIUS}
                fill="none"
                stroke={privacyLocked ? '#9CA6B5' : ringStroke}
                strokeOpacity={privacyLocked ? 0.35 : 1}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.02em] tabular-nums text-ink">
                {privacyLocked ? '••' : night.readinessScore}
              </span>
              <span className="font-mono text-[11px] text-ink-3 leading-[1.3]">/100</span>
            </div>
          </div>

          {/* Compact Right-Aligned Tabular Biometric Strip */}
          <dl className="flex-1 divide-y divide-white/[0.06] min-w-0">
            <div className="flex items-baseline justify-between gap-2 pb-2">
              <dt className="text-[12.5px] text-ink-3">Ngủ thực</dt>
              <dd className="font-mono text-[13.5px] font-medium tabular-nums text-ink text-right">
                {privacyLocked ? '••g ••p' : formatDuration(night.sleepDurationMin)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 py-2">
              <dt className="text-[12.5px] text-ink-3">HRV đêm</dt>
              <dd className="flex items-baseline gap-1.5 font-mono text-[13.5px] tabular-nums text-right">
                <span className="font-medium text-ink">
                  {privacyLocked ? '•• ms' : `${night.hrvMs} ms`}
                </span>
                {!privacyLocked && (
                  <span className={`text-[11.5px] ${night.hrvDeltaMs >= 0 ? 'text-sage' : 'text-danger'}`}>
                    {hrvSign}
                    {night.hrvDeltaMs}
                  </span>
                )}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 pt-2">
              <dt className="text-[12.5px] text-ink-3">Nhịp nghỉ</dt>
              <dd className="flex items-baseline gap-1.5 font-mono text-[13.5px] tabular-nums text-right">
                <span className="font-medium text-ink">
                  {privacyLocked ? '•• bpm' : `${night.rhrBpm} bpm`}
                </span>
                {!privacyLocked && (
                  <span className={`text-[11.5px] ${night.rhrDeltaBpm <= 0 ? 'text-sage' : 'text-danger'}`}>
                    {rhrSign}
                    {night.rhrDeltaBpm}
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Interactive HiDPI Canvas Sleep Hypnogram */}
      <section
        aria-label="Biểu đồ giai đoạn giấc ngủ"
        className="rounded-2xl bg-surface border border-line specular-top p-4"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-display text-[15px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink">
            Giản đồ giấc ngủ
          </h2>
          <span className="font-mono text-[11.5px] tabular-nums text-ink-3">
            Hiệu suất {privacyLocked ? '••%' : `${night.efficiencyPct}%`}
          </span>
        </div>

        <HypnogramCanvas night={night} privacyLocked={privacyLocked} />
      </section>

      {/* Daily Recovery Habit Check-in & Journal Sheet Trigger */}
      <section
        aria-label="Thói quen phục hồi trong ngày"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
              Thói quen phục hồi
            </h2>
            <span className="font-mono text-[12px] tabular-nums text-accent">
              {doneCount}/{habits.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onResetHabits}
            disabled={doneCount === 0}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-[12.5px] font-medium leading-[1.4] text-ink-3 hover:text-ink disabled:opacity-40 transition-colors touch-manipulation"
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
            Ghi nhật ký đêm qua
          </Button>
        </div>
      </section>
    </div>
  );
}
