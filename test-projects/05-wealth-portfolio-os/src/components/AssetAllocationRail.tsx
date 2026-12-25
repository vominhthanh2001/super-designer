import React, { useState } from 'react';
import { AssetCategoryId, AssetGroup } from '../data/wealthData';
import { formatPct, formatVnd, formatVndCompact } from '../lib/format';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { RevealItem } from './ui/RevealRegion';

export interface AssetAllocationRailProps {
  groups: AssetGroup[];
  totalNetWorthVnd: number;
  onInspectAllocation?: () => void;
}

export const AssetAllocationRail: React.FC<AssetAllocationRailProps> = ({
  groups,
  totalNetWorthVnd,
  onInspectAllocation,
}) => {
  const [expanded, setExpanded] = useState<Record<AssetCategoryId, boolean>>({
    stable_deposit: true,
    open_funds: true,
    dividend_equity: false,
    corp_bonds: false,
  });

  const toggleGroup = (id: AssetCategoryId) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside
      aria-label="Phân bổ tài sản và tài khoản lưu ký"
      className="flex-1 rounded-[10px] bg-surface border border-line specular-top p-4 sm:p-5 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-line">
          <div>
            <h2 className="font-display text-sm sm:text-[15px] font-semibold leading-[1.35] text-ink-primary">
              Phân bổ & Lưu ký
            </h2>
            <p className="text-xs leading-[1.4] text-ink-muted mt-0.5">
              {groups.length} nhóm tài sản · {groups.reduce((s, g) => s + g.subAccounts.length, 0)} tài khoản
            </p>
          </div>
          {onInspectAllocation && (
            <button
              type="button"
              onClick={onInspectAllocation}
              className="text-xs font-medium text-brass hover:text-brass-hover transition-colors duration-150 leading-[1.4] py-1"
            >
              Tái cân bằng →
            </button>
          )}
        </div>

        {/* Horizontal Proportional Allocation Bar (anti-chart-junk: no pie chart) */}
        <div className="mt-3.5">
          <div
            className="flex h-2 w-full overflow-hidden rounded-[3px] bg-canvas gap-[2px]"
            role="img"
            aria-label="Thanh tỷ trọng 4 nhóm tài sản"
          >
            {groups.map((group) => {
              const subtotal = group.subAccounts.reduce((s, a) => s + a.balanceVnd, 0);
              const pct = totalNetWorthVnd > 0 ? (subtotal / totalNetWorthVnd) * 100 : 0;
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

        {/* Indented Expandable Account Breakdown */}
        <div className="mt-3 divide-y divide-line">
          {groups.map((group, idx) => {
            const subtotal = group.subAccounts.reduce((s, a) => s + a.balanceVnd, 0);
            const actualPct = totalNetWorthVnd > 0 ? (subtotal / totalNetWorthVnd) * 100 : 0;
            const drift = actualPct - group.targetPct;

            return (
              <RevealItem key={group.id} index={idx} direction="from-right">
                <Collapsible
                  open={expanded[group.id]}
                  onToggle={() => toggleGroup(group.id)}
                  indent
                  header={
                    <div className="flex items-center justify-between gap-2">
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
                          {formatVndCompact(subtotal)}
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          {formatPct(actualPct)}{' '}
                          <span className={Math.abs(drift) > 2 ? 'text-status-warn' : 'text-ink-muted'}>
                            ({formatPct(drift, true)})
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                >
                  <div className="space-y-2.5">
                    {group.subAccounts.map((acc) => (
                      <div key={acc.id} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-medium text-ink-secondary leading-[1.4] truncate">
                            {acc.name}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-ink-primary shrink-0">
                            {formatVnd(acc.balanceVnd)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[11px] text-ink-muted">
                          <CopyableValue
                            value={acc.accountCode}
                            label={`số tài khoản ${acc.institution}`}
                            className="text-[11px] text-ink-muted"
                          />
                          <CopyableValue
                            value={acc.swiftOrCustody}
                            label={`mã lưu ký ${acc.swiftOrCustody}`}
                            className="text-[11px] text-ink-muted"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Collapsible>
              </RevealItem>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
