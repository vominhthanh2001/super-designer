import React, { useState } from 'react';
import { AssetCategoryId, AssetGroup } from '../data/wealthData';
import { formatPct, formatUsd, formatUsdCompact } from '../lib/format';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';

export interface AssetAllocationRailProps {
  groups: AssetGroup[];
  totalNetWorthUsd: number;
  onInspectAllocation?: () => void;
}

/**
 * Calm portfolio distribution rail: horizontal proportional bar + indented collapsibles.
 * Generous horizontal spacing and tabular-nums alignment with hover-only account copy.
 */
export const AssetAllocationRail: React.FC<AssetAllocationRailProps> = ({
  groups,
  totalNetWorthUsd,
  onInspectAllocation,
}) => {
  const [expanded, setExpanded] = useState<Record<AssetCategoryId, boolean>>({
    cash_reserves: true,
    index_etfs: true,
    dividend_equities: true,
    treasuries: true,
  });

  const toggleGroup = (id: AssetCategoryId) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalAccounts = groups.reduce((s, g) => s + g.subAccounts.length, 0);

  return (
    <aside
      aria-label="Portfolio allocation by asset class"
      className="flex-1 rounded-[10px] bg-surface border border-line specular-top p-5 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-line">
          <div>
            <h2 className="font-display text-sm sm:text-[15px] font-semibold leading-[1.35] text-ink-primary">
              Asset Allocation
            </h2>
            <p className="text-xs leading-[1.4] text-ink-muted mt-0.5">
              {groups.length} asset classes · {totalAccounts} linked accounts
            </p>
          </div>
          {onInspectAllocation && (
            <button
              type="button"
              onClick={onInspectAllocation}
              className="text-xs font-medium text-brass hover:text-brass-hover transition-colors duration-150 leading-[1.45] py-1.5 px-1 shrink-0"
            >
              Rebalance →
            </button>
          )}
        </div>

        {/* Horizontal Proportional Bar (anti-chart-junk: no pie chart) */}
        <div className="mt-4">
          <div
            className="flex h-2 w-full overflow-hidden rounded-[3px] bg-canvas gap-[2px]"
            role="img"
            aria-label="Proportional asset allocation bar"
          >
            {groups.map((group) => {
              const subtotal = group.subAccounts.reduce((s, a) => s + a.balanceUsd, 0);
              const pct = totalNetWorthUsd > 0 ? (subtotal / totalNetWorthUsd) * 100 : 0;
              return (
                <div
                  key={group.id}
                  style={{ width: `${pct}%`, backgroundColor: group.barColor }}
                  title={`${group.name}: ${formatPct(pct)}`}
                />
              );
            })}
          </div>
        </div>

        {/* Indented Expandable Group Breakdown */}
        <div className="mt-3.5 divide-y divide-line">
          {groups.map((group) => {
            const subtotal = group.subAccounts.reduce((s, a) => s + a.balanceUsd, 0);
            const actualPct = totalNetWorthUsd > 0 ? (subtotal / totalNetWorthUsd) * 100 : 0;
            const drift = actualPct - group.targetPct;

            return (
              <Collapsible
                key={group.id}
                open={expanded[group.id]}
                onToggle={() => toggleGroup(group.id)}
                indent
                header={
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-2 w-2 rounded-[2px] shrink-0"
                        style={{ backgroundColor: group.barColor }}
                        aria-hidden="true"
                      />
                      <span className="text-[13px] font-medium text-ink-primary truncate leading-[1.4]">
                        {group.name}
                      </span>
                    </div>
                    <div className="text-right shrink-0 font-mono tabular-nums">
                      <div className="text-xs font-semibold text-ink-primary">
                        {formatUsdCompact(subtotal)}
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        {formatPct(actualPct)}
                        {Math.abs(drift) >= 1.5 && (
                          <span className="ml-1.5 text-status-warn">
                            ({formatPct(drift, true)})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                }
              >
                <div className="space-y-3 py-0.5">
                  {group.subAccounts.map((acc) => (
                    <div key={acc.id} className="group space-y-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-xs font-medium text-ink-secondary leading-[1.4] truncate">
                          {acc.name}
                        </span>
                        <span className="font-mono text-xs tabular-nums font-medium text-ink-primary shrink-0">
                          {formatUsd(acc.balanceUsd)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-[11px] text-ink-muted leading-[1.4]">
                        <span className="truncate font-mono tabular-nums">
                          {acc.liquidityLabel} · {formatPct(acc.yieldAnnualPct)} APY
                        </span>
                        <CopyableValue
                          value={acc.accountCode}
                          label={`${acc.name} account number`}
                          revealOnHover
                          iconPosition="left"
                          className="text-[11px] text-ink-muted shrink-0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Collapsible>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
