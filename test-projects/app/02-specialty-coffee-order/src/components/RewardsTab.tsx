import React, { useEffect, useRef, useState } from 'react';
import { Award, Check, Gift, Lock } from 'lucide-react';
import {
  HARVEST_STORIES,
  MEMBER_REWARDS,
  WEEKLY_HABIT_DATA,
  formatUsd,
} from '../data/coffeeData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';

interface RewardsTabProps {
  beanBalance: number;
  redeemedIds: string[];
  usedVoucherIds: string[];
  onRedeemReward: (rewardId: string, cost: number) => void;
}

const STAMP_GOAL = 8;
const WEEKLY_TARGET_CUPS = 2;

const StampBeanGlyph: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <ellipse cx="10" cy="10" rx="4.4" ry="6" stroke="#7C3F28" strokeWidth={1.45} />
    <path
      d="M10 4.3c-1.3 2.4-1.3 9 0 11.4"
      stroke="#7C3F28"
      strokeWidth={1.45}
      strokeLinecap="round"
    />
  </svg>
);

export const RewardsTab: React.FC<RewardsTabProps> = ({
  beanBalance,
  redeemedIds,
  usedVoucherIds,
  onRedeemReward,
}) => {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionMap, setActionMap] = useState<Record<string, ButtonActionState>>({});
  const [selectedWeekIdx, setSelectedWeekIdx] = useState<number>(WEEKLY_HABIT_DATA.length - 1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const filledStamps = Math.max(0, Math.min(STAMP_GOAL, beanBalance));
  const remainingToFreeCup = Math.max(0, STAMP_GOAL - filledStamps);
  const readyVoucherCount = redeemedIds.filter((id) => !usedVoucherIds.includes(id)).length;

  const monthlySavedUsd = WEEKLY_HABIT_DATA.reduce((sum, w) => sum + w.savedUsd, 0);
  const monthlyCups = WEEKLY_HABIT_DATA.reduce((sum, w) => sum + w.cups, 0);
  const maxWeekCups = Math.max(3, ...WEEKLY_HABIT_DATA.map((w) => w.cups));
  const selectedWeek = WEEKLY_HABIT_DATA[selectedWeekIdx] ?? WEEKLY_HABIT_DATA[0];

  const handleRedeem = (rewardId: string, cost: number) => {
    if (pendingId || beanBalance < cost || redeemedIds.includes(rewardId)) return;
    setPendingId(rewardId);
    setActionMap((prev) => ({ ...prev, [rewardId]: 'loading' }));

    const commitTimer = window.setTimeout(() => {
      onRedeemReward(rewardId, cost);
      setActionMap((prev) => ({ ...prev, [rewardId]: 'success' }));
      const settleTimer = window.setTimeout(() => {
        setActionMap((prev) => {
          const next = { ...prev };
          delete next[rewardId];
          return next;
        });
        setPendingId(null);
      }, 900);
      timersRef.current.push(settleTimer);
    }, 320);
    timersRef.current.push(commitTimer);
  };

  return (
    <div className="space-y-6">
      {/* Verdict-First 8-Stamp Loyalty Card */}
      <section
        aria-label="Roast bean stamp card"
        className="rounded-card bg-surface-elevated border border-line-strong p-4 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h1 className="font-display-editorial text-[21px] font-medium text-ink">
              {remainingToFreeCup > 0
                ? `${remainingToFreeCup} more ${remainingToFreeCup === 1 ? 'cup' : 'cups'} to a free drink`
                : '8 beans collected — enjoy a free drink'}
            </h1>
            <p className="text-[13px] text-ink-secondary leading-[1.45]">
              Every mobile pickup earns 1 bean toward milk upgrades, beans, or a free bar drink.
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-accent-soft border border-accent-border px-2.5 py-1 font-mono text-[12px] font-semibold text-accent tabular-nums leading-[1.45]">
            <Award className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            <span>
              {beanBalance} {beanBalance === 1 ? 'bean' : 'beans'}
            </span>
          </span>
        </div>

        <div
          className="grid grid-cols-4 gap-2.5 py-3 border-y border-line"
          aria-label={`Collected ${filledStamps} of ${STAMP_GOAL} beans`}
        >
          {Array.from({ length: STAMP_GOAL }).map((_, idx) => {
            const isFilled = idx < filledStamps;
            const isGiftSlot = idx === STAMP_GOAL - 1;
            return (
              <div
                key={idx}
                className={[
                  'aspect-square rounded-full flex flex-col items-center justify-center transition-colors duration-200',
                  isFilled
                    ? 'bg-accent-soft border border-accent-border'
                    : 'bg-canvas border border-dashed border-line-strong',
                ].join(' ')}
              >
                {isFilled ? (
                  <StampBeanGlyph />
                ) : (
                  <span className="font-mono text-[11px] text-ink-tertiary tabular-nums leading-[1.35] text-center">
                    {isGiftSlot ? 'Free' : `0${idx + 1}`}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-[12.5px] text-ink-secondary leading-[1.45]">
          {readyVoucherCount > 0
            ? `You have ${readyVoucherCount} saved ${readyVoucherCount === 1 ? 'reward' : 'rewards'} ready to apply in your bag.`
            : 'Redeem your beans now for a complimentary oat milk upgrade or $4.00 off below.'}
        </p>
      </section>

      {/* Story-First Consumer Chart: 1 Takeaway Headline + 1 Reference Line + Tap Readout */}
      <section
        aria-label="Monthly order-ahead savings"
        className="rounded-card bg-surface-elevated border border-line p-4 space-y-3.5"
      >
        <div className="space-y-1">
          <h2 className="font-display-editorial text-[17px] font-medium text-ink">
            You saved {formatUsd(monthlySavedUsd)} ordering ahead this month
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="text-[12.5px] text-ink-secondary leading-[1.45] tabular-nums">
              {monthlyCups} {monthlyCups === 1 ? 'cup' : 'cups'} total · Tap a week for details
            </p>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-accent leading-[1.4] shrink-0">
              <span
                className="inline-block w-3.5 border-t border-dashed border-accent"
                aria-hidden="true"
              />
              <span>Usual · 2 cups</span>
            </span>
          </div>
        </div>

        <div className="relative pt-1 pb-1">
          {/* Single reference target line aligned cleanly to 2 cups */}
          <div
            className="pointer-events-none absolute left-1 right-1 border-t border-dashed border-accent/45 z-10"
            style={{
              bottom: `${Math.round((WEEKLY_TARGET_CUPS / maxWeekCups) * 76) + 34}px`,
            }}
            aria-hidden="true"
          />

          <div className="grid grid-cols-4 gap-2 items-end">
            {WEEKLY_HABIT_DATA.map((week, idx) => {
              const isSelected = idx === selectedWeekIdx;
              const barPx = week.cups === 0 ? 6 : Math.round((week.cups / maxWeekCups) * 76);

              return (
                <button
                  key={week.weekLabel}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedWeekIdx(idx)}
                  className={[
                    'h-[116px] px-1.5 py-2 rounded-xl border flex flex-col items-center justify-end gap-1.5 transition-colors duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                    isSelected
                      ? 'bg-accent-soft border-accent-border'
                      : 'bg-canvas/70 border-transparent hover:bg-surface-muted',
                  ].join(' ')}
                >
                  <div className="w-full h-[76px] flex items-end justify-center">
                    <div
                      className={[
                        'w-7 rounded-t-md transition-colors duration-150',
                        week.cups === 0
                          ? 'bg-line-strong'
                          : isSelected
                            ? 'bg-accent'
                            : 'bg-clay',
                      ].join(' ')}
                      style={{ height: `${barPx}px` }}
                    />
                  </div>
                  <span
                    className={[
                      'text-[11.5px] leading-[1.4] whitespace-nowrap',
                      isSelected ? 'font-semibold text-accent' : 'text-ink-secondary',
                    ].join(' ')}
                  >
                    {week.weekLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-surface-muted px-3 py-2 flex items-center justify-between gap-2 text-[12.5px]">
          <span className="text-ink font-medium leading-[1.45]">
            {selectedWeek.weekLabel}: {selectedWeek.note}
          </span>
          <span className="font-mono text-ink-secondary tabular-nums shrink-0">
            {formatUsd(selectedWeek.spentUsd)}
          </span>
        </div>
      </section>

      {/* Reward Redemption Section (3-Cue Cards) */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h2 className="font-display-editorial text-[18px] font-medium text-ink">Redeem beans</h2>
          <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
            {beanBalance} available
          </span>
        </div>

        <div className="space-y-2.5">
          {MEMBER_REWARDS.map((reward) => {
            const isRedeemed = redeemedIds.includes(reward.id);
            const isUsed = usedVoucherIds.includes(reward.id);
            const missingBeans = Math.max(0, reward.costBeans - beanBalance);
            const isLocked = !isRedeemed && missingBeans > 0;
            const state = actionMap[reward.id] ?? 'idle';
            const showSavedState = isRedeemed && state !== 'success';

            return (
              <article
                key={reward.id}
                className="rounded-card bg-surface-elevated border border-line p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-[15px] font-semibold text-ink leading-[1.4]">
                      {reward.title}
                    </h3>
                    <p className="text-[13px] text-ink-secondary leading-[1.45]">
                      {reward.benefitSummary}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface-muted border border-line px-2.5 py-1 font-mono text-[12px] font-medium text-ink tabular-nums leading-[1.45]">
                    {reward.costBeans} beans
                  </span>
                </div>

                <div className="pt-2.5 border-t border-line flex items-center justify-between gap-3">
                  <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
                    {reward.expiry}
                  </span>

                  {showSavedState ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-accent-soft border border-accent-border px-3 py-1.5 text-[12.5px] font-medium text-accent leading-[1.45]">
                      <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>{isUsed ? 'Used' : 'Saved · Apply in bag'}</span>
                    </span>
                  ) : isLocked ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled
                      leadingIcon={<Lock className="h-3.5 w-3.5" strokeWidth={1.5} />}
                    >
                      Need {missingBeans} more
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      actionState={state}
                      leadingIcon={<Gift className="h-3.5 w-3.5" strokeWidth={1.55} />}
                      onClick={() => handleRedeem(reward.id, reward.costBeans)}
                    >
                      Redeem
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Optional Progressive Disclosure: Single-Origin Roastery Lots (collapsed by default) */}
      <div className="rounded-card bg-surface-elevated border border-line px-3.5 py-1.5">
        <Collapsible
          title="Fresh lots roasted this week"
          meta="Small-batch NYC roastery · Explore 3 single-origin lots"
          indent
        >
          <div className="space-y-3 divide-y divide-line">
            {HARVEST_STORIES.map((story, idx) => (
              <div key={story.id} className={idx > 0 ? 'pt-3 space-y-1' : 'space-y-1'}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[13.5px] font-semibold text-ink leading-[1.4]">
                    {story.regionName}
                  </p>
                  <span className="font-mono text-[11px] text-ink-secondary tabular-nums shrink-0">
                    {story.roastWindow}
                  </span>
                </div>
                <p className="text-[13px] text-ink leading-[1.45]">{story.tasteSummary}</p>
                <p className="text-[12px] text-ink-secondary leading-[1.45]">
                  {story.bestFor} · {story.originDetail}
                </p>
              </div>
            ))}
          </div>
        </Collapsible>
      </div>
    </div>
  );
};
