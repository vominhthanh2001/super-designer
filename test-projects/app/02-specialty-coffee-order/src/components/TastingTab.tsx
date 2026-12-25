import React, { useEffect, useRef, useState } from 'react';
import { Award, Check, Gift, Lock } from 'lucide-react';
import { MEMBER_REWARDS, ROAST_LEDGER_NOTES } from '../data/coffeeData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';

interface TastingTabProps {
  beanBalance: number;
  redeemedIds: string[];
  onRedeemReward: (rewardId: string, cost: number) => void;
}

export const TastingTab: React.FC<TastingTabProps> = ({
  beanBalance,
  redeemedIds,
  onRedeemReward,
}) => {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionMap, setActionMap] = useState<Record<string, ButtonActionState>>({});
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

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
    }, 340);
    timersRef.current.push(commitTimer);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display-vi text-[22px] font-medium text-ink">
          Nhật ký hạt &amp; Ưu đãi
        </h1>
        <p className="text-[13px] text-ink-secondary leading-[1.5]">
          Ghi chú mẻ rang tuần này và quyền lợi đổi bằng hạt tích lũy.
        </p>
      </div>

      {/* Calm Experience-mode Roast Batch Tasting Ledger (Tier 2 Reading zone: instant mount, ZERO admin chrome) */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display-vi text-[18px] font-medium text-ink">
            Lô hạt đang chiết xuất
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-secondary">
            Rang mộc tuần 52
          </span>
        </div>

        <div className="rounded-card bg-surface-elevated border border-line divide-y divide-line px-4">
          {ROAST_LEDGER_NOTES.map((lot, index) => (
            <div key={lot.batchCode} className="py-1.5">
              <Collapsible
                title={lot.lotName}
                meta={`${lot.batchCode} · Rang ${lot.roastDate} · ${lot.cupScore}đ · Còn ${lot.remainingKg}`}
                defaultOpen={index === 0}
                indent
              >
                <div className="space-y-1.5 text-[13px] leading-[1.5]">
                  <p className="text-ink">
                    <span className="text-ink-secondary">Hương vị: </span>
                    {lot.flavorProfile}
                  </p>
                  <div className="flex items-center justify-between gap-2 text-[12px] text-ink-secondary pt-0.5">
                    <span>{lot.process}</span>
                    <span className="font-mono tabular-nums text-right text-ink">
                      Cao độ {lot.altitude}
                    </span>
                  </div>
                </div>
              </Collapsible>
            </div>
          ))}
        </div>
      </div>

      {/* Reward Redemption Section (Tier 2 Functional zone: instant mount, inline icon morph only) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display-vi text-[18px] font-medium text-ink">Đổi hạt thành viên</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft border border-accent-border px-3 py-1 font-mono text-[12px] font-medium text-accent tabular-nums leading-[1.45]">
            <Award className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            <span>{beanBalance} hạt hiện có</span>
          </span>
        </div>

        <div className="space-y-3">
          {MEMBER_REWARDS.map((reward) => {
            const isRedeemed = redeemedIds.includes(reward.id);
            const missingBeans = Math.max(0, reward.costBeans - beanBalance);
            const isLocked = !isRedeemed && missingBeans > 0;
            const state = actionMap[reward.id] ?? 'idle';
            const showSavedBadge = isRedeemed && state !== 'success';

            return (
              <article key={reward.id} className="rounded-card bg-surface-elevated border border-line p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-[15px] font-semibold text-ink leading-[1.4]">
                      {reward.title}
                    </h3>
                    <p className="text-[13px] text-ink-secondary leading-[1.5]">
                      {reward.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface-muted border border-line px-2.5 py-1 font-mono text-[12px] font-medium text-ink tabular-nums leading-[1.45]">
                    {reward.costBeans} hạt
                  </span>
                </div>

                <div className="pt-2.5 border-t border-line flex items-center justify-between gap-3">
                  <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
                    {reward.expiry}
                  </span>

                  {showSavedBadge ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-accent-soft border border-accent-border px-3 py-1.5 text-[13px] font-medium text-accent leading-[1.4]">
                      <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>Đã lưu vào thẻ</span>
                    </span>
                  ) : isLocked ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled
                      leadingIcon={<Lock className="h-3.5 w-3.5" strokeWidth={1.5} />}
                    >
                      Thiếu {missingBeans} hạt
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      actionState={state}
                      leadingIcon={<Gift className="h-3.5 w-3.5" strokeWidth={1.5} />}
                      onClick={() => handleRedeem(reward.id, reward.costBeans)}
                    >
                      Đổi ưu đãi
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
