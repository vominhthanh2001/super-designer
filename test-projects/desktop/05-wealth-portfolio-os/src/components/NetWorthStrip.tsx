import React from 'react';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { formatPct, formatUsd, formatUsdCompact } from '../lib/format';

export interface NetWorthStripProps {
  periodLabel: string;
  shortPeriodLabel: string;
  spendableCashUsd: number;
  totalNetWorthUsd: number;
  netWorthDeltaUsd: number;
  netWorthDeltaPct: number;
  periodInflowUsd: number;
  periodOutflowUsd: number;
  periodNetCashflowUsd: number;
  savingsRatePct: number;
  emergencyReserveUsd: number;
  emergencyMonths: number;
  pendingCount: number;
  onQuickFilterPending: () => void;
  onOpenAllocation: () => void;
}

/**
 * Verdict-first spendable cash pulse paired with a visually distinct 4-KPI strip below.
 * Clear vertical separation prevents the executive verdict banner from competing with primary figures.
 */
export const NetWorthStrip: React.FC<NetWorthStripProps> = ({
  periodLabel,
  shortPeriodLabel,
  spendableCashUsd,
  totalNetWorthUsd,
  netWorthDeltaUsd,
  netWorthDeltaPct,
  periodInflowUsd,
  periodOutflowUsd,
  periodNetCashflowUsd,
  savingsRatePct,
  emergencyReserveUsd,
  emergencyMonths,
  pendingCount,
  onQuickFilterPending,
  onOpenAllocation,
}) => {
  const isGrowing = netWorthDeltaUsd >= 0;

  return (
    <section
      aria-label="Current wealth summary and cash flow metrics"
      className="space-y-3"
    >
      {/* Layer 1: Calm Executive Spendable-Cash Verdict Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-elevated/70 border border-line px-4 sm:px-5 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${
              isGrowing ? 'bg-status-ok' : 'bg-status-bad'
            }`}
            aria-hidden="true"
          />
          <p className="text-xs sm:text-[13px] leading-[1.45] text-ink-secondary">
            <span className="font-semibold text-ink-primary">
              {formatUsd(spendableCashUsd)} spendable cash
            </span>
            <span className="mx-2 text-ink-muted" aria-hidden="true">
              ·
            </span>
            <span>
              Net worth {isGrowing ? 'up' : 'down'}{' '}
              <strong
                className={`font-mono tabular-nums font-semibold ${
                  isGrowing ? 'text-status-ok' : 'text-status-bad'
                }`}
              >
                {formatUsd(netWorthDeltaUsd, true)} ({formatPct(netWorthDeltaPct, true)})
              </strong>{' '}
              over the {periodLabel}.
            </span>
          </p>
        </div>

        {pendingCount > 0 ? (
          <button
            type="button"
            onClick={onQuickFilterPending}
            className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-[6px] border border-status-warn-border bg-status-warn-bg px-3 py-2 sm:py-1 text-xs font-medium leading-[1.4] text-status-warn hover:brightness-110 transition-[filter,transform] duration-150 active:scale-[0.98] shrink-0"
          >
            <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="tabular-nums">
              {pendingCount} pending {pendingCount === 1 ? 'item' : 'items'}
            </span>
            <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-status-ok-border bg-status-ok-bg px-3 py-1 text-xs font-medium leading-[1.4] text-status-ok shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>All entries reconciled</span>
          </span>
        )}
      </div>

      {/* Layer 2: Distinct 4-KPI Precision Strip with Generous Breathing Room */}
      <div className="rounded-[10px] bg-surface border border-line specular-top overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-line">
          {/* KPI 1: Spendable Cash */}
          <div className="flex flex-col justify-between px-5 py-4 sm:border-b lg:border-b-0 border-line">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                Spendable Cash
              </span>
              <span className="font-mono text-[11px] leading-[1.4] text-brass shrink-0">
                Instant
              </span>
            </div>
            <div className="mt-2 font-mono text-xl sm:text-[22px] font-semibold tracking-[-0.02em] tabular-nums leading-[1.2] text-ink-primary">
              {formatUsd(spendableCashUsd)}
            </div>
            <div className="mt-1.5 text-xs text-ink-muted leading-[1.4]">
              Mercury Checking · Ready now
            </div>
          </div>

          {/* KPI 2: Total Net Worth */}
          <a
            href="#transactions-ledger"
            className="group flex flex-col justify-between px-5 py-4 sm:border-l sm:border-b lg:border-b-0 border-line hover:bg-hover transition-colors duration-150"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                Total Net Worth
              </span>
              <span
                className={`font-mono text-[11px] tabular-nums font-medium leading-[1.4] shrink-0 ${
                  netWorthDeltaPct >= 0 ? 'text-status-ok' : 'text-status-bad'
                }`}
              >
                {formatPct(netWorthDeltaPct, true)}
              </span>
            </div>
            <div className="mt-2 font-mono text-xl sm:text-[22px] font-semibold tracking-[-0.02em] tabular-nums leading-[1.2] text-ink-primary">
              {formatUsd(totalNetWorthUsd)}
            </div>
            <div className="mt-1.5 font-mono text-xs tabular-nums text-ink-muted leading-[1.4]">
              <span className={isGrowing ? 'text-status-ok' : 'text-status-bad'}>
                {formatUsd(netWorthDeltaUsd, true)}
              </span>{' '}
              · {shortPeriodLabel} change
            </div>
          </a>

          {/* KPI 3: Period Net Cash Flow */}
          <a
            href="#transactions-ledger"
            className="flex flex-col justify-between px-5 py-4 lg:border-l border-line hover:bg-hover transition-colors duration-150"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                Net Cash Flow
              </span>
              <span className="font-mono text-[11px] tabular-nums leading-[1.4] text-ink-secondary shrink-0">
                {formatPct(savingsRatePct)} saved
              </span>
            </div>
            <div
              className={`mt-2 font-mono text-xl sm:text-[22px] font-semibold tracking-[-0.02em] tabular-nums leading-[1.2] ${
                periodNetCashflowUsd >= 0 ? 'text-status-ok' : 'text-status-bad'
              }`}
            >
              {formatUsd(periodNetCashflowUsd, true)}
            </div>
            <div className="mt-1.5 font-mono text-xs tabular-nums text-ink-muted leading-[1.4]">
              In {formatUsdCompact(periodInflowUsd)} · Out {formatUsdCompact(periodOutflowUsd)}
            </div>
          </a>

          {/* KPI 4: Liquid Runway */}
          <button
            type="button"
            onClick={onOpenAllocation}
            className="flex flex-col justify-between px-5 py-4 sm:border-l border-line text-left hover:bg-hover transition-colors duration-150"
          >
            <div className="flex items-center justify-between gap-3 w-full">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                Cash Runway
              </span>
              <span className="font-mono text-[11px] tabular-nums leading-[1.4] text-ink-secondary shrink-0">
                {formatUsdCompact(emergencyReserveUsd)}
              </span>
            </div>
            <div className="mt-2 font-mono text-xl sm:text-[22px] font-semibold tracking-[-0.02em] tabular-nums leading-[1.2] text-ink-primary">
              {emergencyMonths.toFixed(1)} months
            </div>
            <div className="mt-1.5 text-xs text-ink-muted leading-[1.4]">
              Core household liquidity buffer
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};
