import React from 'react';
import { formatPct, formatVnd, formatVndCompact } from '../lib/format';

export interface NetWorthStripProps {
  totalNetWorthVnd: number;
  netWorthDeltaPct: number;
  monthlyNetCashflowVnd: number;
  savingsRatePct: number;
  emergencyReserveVnd: number;
  emergencyMonths: number;
  pendingCount: number;
  onQuickFilterPending: () => void;
  onOpenAllocation: () => void;
}

/**
 * Compact inline telemetry strip (<= 72px tall on desktop, 1px hairline dividers).
 * Replaces cookie-cutter 4-KPI-card walls with dense, live-derived financial signals.
 */
export const NetWorthStrip: React.FC<NetWorthStripProps> = ({
  totalNetWorthVnd,
  netWorthDeltaPct,
  monthlyNetCashflowVnd,
  savingsRatePct,
  emergencyReserveVnd,
  emergencyMonths,
  pendingCount,
  onQuickFilterPending,
  onOpenAllocation,
}) => {
  return (
    <section
      aria-label="Chỉ số tài sản và dòng tiền tức thời"
      className="rounded-[10px] bg-surface border border-line specular-top overflow-hidden"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {/* Metric 1: Total Net Worth */}
        <a
          href="#so-lenh"
          className="group flex flex-col justify-center px-4 py-2.5 lg:h-[68px] border-b lg:border-b-0 border-line hover:bg-hover transition-colors duration-150"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.05em] leading-[1.4] text-ink-muted truncate">
              Tổng tài sản ròng
            </span>
            <span
              className={`font-mono text-[11px] tabular-nums font-medium leading-[1.4] ${
                netWorthDeltaPct >= 0 ? 'text-status-ok' : 'text-status-bad'
              }`}
            >
              {formatPct(netWorthDeltaPct, true)}
            </span>
          </div>
          <div className="mt-0.5 font-mono text-base sm:text-[18px] font-semibold tabular-nums leading-[1.35] text-ink-primary truncate">
            {formatVnd(totalNetWorthVnd)}
          </div>
        </a>

        {/* Metric 2: Monthly Net Cashflow */}
        <button
          type="button"
          onClick={onQuickFilterPending}
          className="flex flex-col justify-center px-4 py-2.5 lg:h-[68px] border-l border-b lg:border-b-0 border-line text-left hover:bg-hover transition-colors duration-150"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-[11px] font-mono uppercase tracking-[0.05em] leading-[1.4] text-ink-muted truncate">
              Dòng tiền ròng kỳ
            </span>
            {pendingCount > 0 && (
              <span className="font-mono text-[11px] tabular-nums leading-[1.4] text-status-warn">
                {pendingCount} chờ khớp
              </span>
            )}
          </div>
          <div
            className={`mt-0.5 font-mono text-base sm:text-[18px] font-semibold tabular-nums leading-[1.35] truncate ${
              monthlyNetCashflowVnd >= 0 ? 'text-status-ok' : 'text-status-bad'
            }`}
          >
            {formatVnd(monthlyNetCashflowVnd, true)}
          </div>
        </button>

        {/* Metric 3: Savings Rate */}
        <div className="flex flex-col justify-center px-4 py-2.5 lg:h-[68px] lg:border-l border-line">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.05em] leading-[1.4] text-ink-muted truncate">
              Tỷ lệ tích lũy
            </span>
            <span className="font-mono text-[11px] tabular-nums leading-[1.4] text-ink-muted">Mục tiêu 35%</span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-mono text-base sm:text-[18px] font-semibold tabular-nums leading-[1.35] text-brass">
              {formatPct(savingsRatePct)}
            </span>
            <span className="hidden sm:inline text-xs text-ink-muted truncate">
              trên tổng thu ròng
            </span>
          </div>
        </div>

        {/* Metric 4: Emergency Reserve */}
        <button
          type="button"
          onClick={onOpenAllocation}
          className="flex flex-col justify-center px-4 py-2.5 lg:h-[68px] border-l border-line text-left hover:bg-hover transition-colors duration-150"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-[11px] font-mono uppercase tracking-[0.05em] leading-[1.4] text-ink-muted truncate">
              Quỹ dự phòng
            </span>
            <span className="font-mono text-[11px] tabular-nums leading-[1.4] text-ink-secondary">
              {formatVndCompact(emergencyReserveVnd)}
            </span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-mono text-base sm:text-[18px] font-semibold tabular-nums leading-[1.35] text-ink-primary">
              {emergencyMonths.toFixed(1).replace('.', ',')} tháng
            </span>
            <span className="hidden sm:inline text-xs text-ink-muted truncate">chi tiêu cốt lõi</span>
          </div>
        </button>
      </div>
    </section>
  );
};
