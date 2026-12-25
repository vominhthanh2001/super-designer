import React, { useState } from 'react';
import { Lock, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { AssetCategoryId, AssetGroup, RoleKey } from '../data/wealthData';
import { formatPct, formatUsd, formatUsdCompact } from '../lib/format';
import { Button, ButtonActionState } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';

export interface AllocationWorkbenchProps {
  groups: AssetGroup[];
  totalNetWorthUsd: number;
  role: RoleKey;
  onCommitTargets: (targets: Record<AssetCategoryId, number>) => void;
}

export const AllocationWorkbench: React.FC<AllocationWorkbenchProps> = ({
  groups,
  totalNetWorthUsd,
  role,
  onCommitTargets,
}) => {
  const isReadOnly = role === 'auditor';
  const [draftTargets, setDraftTargets] = useState<Record<AssetCategoryId, number>>(() => {
    const init = {} as Record<AssetCategoryId, number>;
    groups.forEach((g) => {
      init[g.id] = g.targetPct;
    });
    return init;
  });
  const [saveState, setSaveState] = useState<ButtonActionState>('idle');

  const totalTargetPct = Object.values(draftTargets).reduce((s, v) => s + v, 0);
  const isTargetBalanced = totalTargetPct === 100;
  const hasChanges = groups.some((g) => draftTargets[g.id] !== g.targetPct);

  const handleSaveTargets = () => {
    if (isReadOnly || !isTargetBalanced) return;
    setSaveState('loading');
    window.setTimeout(() => {
      onCommitTargets(draftTargets);
      setSaveState('success');
      window.setTimeout(() => setSaveState('idle'), 1200);
    }, 220);
  };

  const handleReset = () => {
    const next = {} as Record<AssetCategoryId, number>;
    groups.forEach((g) => {
      next[g.id] = g.targetPct;
    });
    setDraftTargets(next);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left 8 columns: Target Allocation & Rebalancing Planner */}
      <section className="lg:col-span-8 rounded-[10px] bg-surface border border-line specular-top p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 className="font-display text-sm sm:text-[15px] font-semibold leading-[1.35] text-ink-primary">
              Allocation Policy &amp; Rebalance Planner
            </h2>
            <p className="text-xs leading-[1.4] text-ink-muted mt-0.5 font-mono tabular-nums">
              Portfolio total {formatUsd(totalNetWorthUsd)} · Policy target 100%
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-11 sm:h-8 items-center font-mono text-xs tabular-nums px-2.5 rounded-[5px] border leading-[1.4] whitespace-nowrap ${
                isTargetBalanced
                  ? 'bg-status-ok-bg text-status-ok border-status-ok-border'
                  : 'bg-status-warn-bg text-status-warn border-status-warn-border'
              }`}
            >
              Total: {totalTargetPct}%
            </span>
            {hasChanges && (
              <Button
                variant="ghost"
                size="compact"
                icon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
                onClick={handleReset}
              >
                Reset
              </Button>
            )}
            <Button
              variant="primary"
              size="compact"
              actionState={saveState}
              disabled={isReadOnly || !isTargetBalanced || !hasChanges}
              title={
                isReadOnly
                  ? 'Read-only mode is active'
                  : !isTargetBalanced
                    ? 'Target weights must total exactly 100%'
                    : 'Save target weights'
              }
              icon={
                isReadOnly ? (
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                )
              }
              onClick={handleSaveTargets}
            >
              Save Targets
            </Button>
          </div>
        </div>

        <div className="divide-y divide-line">
          {groups.map((group) => {
            const subtotal = group.subAccounts.reduce((s, a) => s + a.balanceUsd, 0);
            const actualPct = totalNetWorthUsd > 0 ? (subtotal / totalNetWorthUsd) * 100 : 0;
            const targetPct = draftTargets[group.id] ?? group.targetPct;
            const targetUsd = (totalNetWorthUsd * targetPct) / 100;
            const rebalanceDelta = targetUsd - subtotal;
            const isBalanced = Math.abs(rebalanceDelta) < 15_000;

            return (
              <div key={group.id} className="py-4 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-[2px] shrink-0"
                        style={{ backgroundColor: group.barColor }}
                        aria-hidden="true"
                      />
                      <h3 className="text-sm font-semibold text-ink-primary leading-[1.35]">
                        {group.name}
                      </h3>
                      <span className="text-xs text-ink-muted">· {group.roleTag}</span>
                    </div>
                    <p className="mt-1.5 ml-1 pl-3 border-l border-line text-xs leading-[1.5] text-ink-muted">
                      {group.mandateNote}
                    </p>
                  </div>

                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="text-sm font-semibold text-ink-primary">
                      {formatUsd(subtotal)}
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      Actual {formatPct(actualPct)} · Target {targetPct}%
                    </div>
                  </div>
                </div>

                {/* Proportional Bar + Target Slider + Plain Rebalance Guidance */}
                <div className="mt-3.5 ml-1 pl-3 border-l border-line grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
                  <div className="sm:col-span-5 space-y-1.5">
                    <div className="h-2 w-full rounded-[3px] bg-canvas overflow-hidden relative">
                      <div
                        className="h-full rounded-[3px]"
                        style={{
                          width: `${Math.min(100, actualPct)}%`,
                          backgroundColor: group.barColor,
                        }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-[2px] bg-ink-primary"
                        style={{ left: `${Math.min(99, targetPct)}%` }}
                        title={`Target weight ${targetPct}%`}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-ink-muted">
                      <span>0%</span>
                      <span>Target {targetPct}%</span>
                      <span>60%</span>
                    </div>
                  </div>

                  <div className="sm:col-span-3 flex items-center gap-2.5">
                    <input
                      type="range"
                      min={5}
                      max={60}
                      step={1}
                      disabled={isReadOnly}
                      aria-label={`Target allocation for ${group.name}`}
                      value={targetPct}
                      onChange={(e) =>
                        setDraftTargets((prev) => ({
                          ...prev,
                          [group.id]: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#D4A359] cursor-pointer disabled:opacity-45"
                    />
                    <span className="font-mono text-xs tabular-nums font-medium text-ink-primary w-9 text-right">
                      {targetPct}%
                    </span>
                  </div>

                  <div className="sm:col-span-4 text-right text-xs">
                    <span className="text-ink-muted block text-[11px]">Suggested Action</span>
                    <span
                      className={`font-mono tabular-nums ${
                        isBalanced
                          ? 'text-ink-secondary'
                          : rebalanceDelta > 0
                            ? 'text-status-ok font-semibold'
                            : 'text-status-warn font-semibold'
                      }`}
                    >
                      {isBalanced
                        ? 'Within target band'
                        : rebalanceDelta > 0
                          ? `Add ${formatUsdCompact(rebalanceDelta)}`
                          : `Trim ${formatUsdCompact(Math.abs(rebalanceDelta))}`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right 4 columns: Linked Accounts & Expected Annual Yield */}
      <aside className="lg:col-span-4 rounded-[10px] bg-surface border border-line specular-top p-5 space-y-4">
        <div className="border-b border-line pb-3.5">
          <h2 className="font-display text-sm sm:text-[15px] font-semibold leading-[1.35] text-ink-primary">
            Linked Accounts &amp; Yield
          </h2>
          <p className="text-xs leading-[1.4] text-ink-muted mt-0.5">
            Annualized yield · Settlement window
          </p>
        </div>

        <div className="space-y-4">
          {groups.map((group) => (
            <div key={group.id} className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-ink-primary">
                <span>{group.name}</span>
                <span className="text-[11px] text-ink-muted">{group.roleTag}</span>
              </div>
              <div className="ml-1.5 pl-3 border-l border-line space-y-3">
                {group.subAccounts.map((acc) => (
                  <div key={acc.id} className="group space-y-1 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-ink-secondary font-medium truncate">{acc.name}</span>
                      <span className="font-mono tabular-nums text-status-ok shrink-0">
                        {formatPct(acc.yieldAnnualPct)} APY
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-muted truncate">{acc.institution}</div>
                    <div className="flex items-center justify-between gap-3 text-[11px] text-ink-muted">
                      <CopyableValue
                        value={acc.accountCode}
                        label={`${acc.name} account number`}
                        revealOnHover
                        className="text-[11px] text-ink-muted"
                      />
                      <span className="shrink-0">{acc.liquidityLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};
