import React, { useState } from 'react';
import { Filter, X } from 'lucide-react';
import { AssetCategoryId, AssetGroup } from '../data/wealthData';
import { formatPct, formatUsd, formatUsdCompact } from '../lib/format';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';

export interface AssetAllocationRailProps {
  groups: AssetGroup[];
  totalNetWorthUsd: number;
  activeAssetFilter: AssetCategoryId | 'all';
  entryCountByAsset: Record<AssetCategoryId, number>;
  onToggleAssetFilter: (id: AssetCategoryId) => void;
  onClearAssetFilter: () => void;
  onInspectAllocation?: () => void;
}

/**
 * Calm portfolio distribution rail: horizontal proportional bar + indented collapsibles
 * with tactile asset-class cross-filtering linked directly to the transactions ledger.
 */
export const AssetAllocationRail: React.FC<AssetAllocationRailProps> = ({
  groups,
  totalNetWorthUsd,
  activeAssetFilter,
  entryCountByAsset,
  onToggleAssetFilter,
  onClearAssetFilter,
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
  const activeGroup = groups.find((g) => g.id === activeAssetFilter) ?? null;

  return (
    <aside
      aria-label="Portfolio allocation by asset class"
      className="flex-1 rounded-[10px] bg-surface border border-line specular-top p-5 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-line">
          <div className="min-w-0">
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
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 items-center justify-center rounded-[6px] px-2.5 sm:px-2 py-2 sm:py-1.5 text-xs font-medium text-brass hover:bg-brass-soft hover:text-brass-hover transition-[color,background-color,transform] duration-150 active:scale-[0.98] leading-[1.4] shrink-0"
            >
              Rebalance →
            </button>
          )}
        </div>

        {/* Horizontal Proportional Bar (highlights selected asset class via GPU opacity/scale) */}
        <div className="mt-4">
          <div
            className="flex h-2.5 w-full overflow-hidden rounded-[3px] bg-canvas gap-[2px]"
            role="img"
            aria-label="Proportional asset allocation bar"
          >
            {groups.map((group) => {
              const subtotal = group.subAccounts.reduce((s, a) => s + a.balanceUsd, 0);
              const pct = totalNetWorthUsd > 0 ? (subtotal / totalNetWorthUsd) * 100 : 0;
              const isSelected = activeAssetFilter === group.id;
              const isDimmed = activeAssetFilter !== 'all' && !isSelected;
              return (
                <div
                  key={group.id}
                  style={{ width: `${pct}%`, backgroundColor: group.barColor }}
                  title={`${group.name}: ${formatPct(pct)}`}
                  className={`transition-[opacity,transform] duration-150 ${
                    isDimmed ? 'opacity-25' : isSelected ? 'opacity-100 scale-y-110' : 'opacity-95'
                  }`}
                />
              );
            })}
          </div>

          {activeGroup && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[6px] bg-brass-soft border border-brass-border px-2.5 py-1 text-xs delta-cue-enter">
              <span className="inline-flex items-center gap-1.5 min-w-0 text-ink-primary">
                <span
                  className="h-2 w-2 rounded-[2px] shrink-0"
                  style={{ backgroundColor: activeGroup.barColor }}
                  aria-hidden="true"
                />
                <span className="truncate font-medium">Ledger filtered: {activeGroup.name}</span>
              </span>
              <button
                type="button"
                onClick={onClearAssetFilter}
                aria-label="Clear asset class filter"
                className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[26px] sm:min-w-0 -my-2 sm:my-0 -mr-1.5 sm:mr-0 items-center justify-center gap-1 rounded-[5px] px-2 text-brass hover:bg-hover transition-colors duration-150 shrink-0"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                <span className="hidden sm:inline text-[11px] font-medium">Clear</span>
              </button>
            </div>
          )}
        </div>

        {/* Indented Expandable Group Breakdown with Cross-Filter Triggers */}
        <div className="mt-3.5 divide-y divide-line">
          {groups.map((group) => {
            const subtotal = group.subAccounts.reduce((s, a) => s + a.balanceUsd, 0);
            const actualPct = totalNetWorthUsd > 0 ? (subtotal / totalNetWorthUsd) * 100 : 0;
            const drift = actualPct - group.targetPct;
            const isFiltered = activeAssetFilter === group.id;
            const entryCount = entryCountByAsset[group.id] ?? 0;

            return (
              <div
                key={group.id}
                className={`transition-opacity duration-150 ${
                  activeAssetFilter !== 'all' && !isFiltered ? 'opacity-65' : 'opacity-100'
                }`}
              >
                <div className="flex items-center gap-1">
                  <div className="flex-1 min-w-0">
                    <Collapsible
                      open={expanded[group.id]}
                      onToggle={() => toggleGroup(group.id)}
                      indent
                      header={
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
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
                  </div>

                  {/* >= 44x44px mobile cross-filter trigger */}
                  <button
                    type="button"
                    aria-pressed={isFiltered}
                    aria-label={
                      isFiltered
                        ? `Clear ${group.name} ledger filter`
                        : `Filter ledger by ${group.name} (${entryCount} entries)`
                    }
                    title={
                      isFiltered
                        ? `Showing ${group.name} entries (click to clear)`
                        : `Filter ledger by ${group.name} (${entryCount})`
                    }
                    onClick={() => onToggleAssetFilter(group.id)}
                    className={[
                      'self-start mt-1 sm:mt-1.5 inline-flex min-h-[44px] min-w-[44px] sm:min-h-[30px] sm:min-w-[34px] items-center justify-center gap-1 rounded-[6px] border px-2 sm:px-1.5 text-[11px] font-mono tabular-nums shrink-0',
                      'transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.96]',
                      isFiltered
                        ? 'bg-brass-soft border-brass-border text-brass font-semibold'
                        : 'bg-transparent border-transparent text-ink-muted hover:bg-hover hover:border-line hover:text-ink-primary',
                    ].join(' ')}
                  >
                    <Filter className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span>{entryCount}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
