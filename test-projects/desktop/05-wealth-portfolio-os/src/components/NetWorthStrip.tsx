import React from 'react';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { formatPct, formatVnd, formatVndCompact } from '../lib/format';

export interface NetWorthStripProps {
  periodLabel: string;
  spendableCashVnd: number;
  totalNetWorthVnd: number;
  netWorthDeltaVnd: number;
  netWorthDeltaPct: number;
  periodInflowVnd: number;
  periodOutflowVnd: number;
  periodNetCashflowVnd: number;
  savingsRatePct: number;
  emergencyReserveVnd: number;
  emergencyMonths: number;
  pendingCount: number;
  onQuickFilterPending: () => void;
  onOpenAllocation: () => void;
}

/**
 * Verdict-first personal wealth pulse + compact inline telemetry strip.
 * Separates immediately spendable cash from long-term reserves and surfaces pending items upfront.
 */
export const NetWorthStrip: React.FC<NetWorthStripProps> = ({
  periodLabel,
  spendableCashVnd,
  totalNetWorthVnd,
  netWorthDeltaVnd,
  netWorthDeltaPct,
  periodInflowVnd,
  periodOutflowVnd,
  periodNetCashflowVnd,
  savingsRatePct,
  emergencyReserveVnd,
  emergencyMonths,
  pendingCount,
  onQuickFilterPending,
  onOpenAllocation,
}) => {
  const isGrowing = netWorthDeltaVnd >= 0;
  const savingsDelta = savingsRatePct - 35;

  return (
    <section
      aria-label="Tình hình tài sản và dòng tiền hiện tại"
      className="rounded-[10px] bg-surface border border-line specular-top overflow-hidden"
    >
      {/* 2-second Human Verdict Row + Priority Decision Cue */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 border-b border-line bg-elevated/60">
        <p className="text-xs sm:text-[13px] leading-[1.45] text-ink-secondary">
          <span className="font-semibold text-ink-primary">
            Sẵn dùng ngay {formatVndCompact(spendableCashVnd)}
          </span>
          <span className="mx-1.5 text-ink-muted" aria-hidden="true">
            ·
          </span>
          <span>
            Tài sản ròng {isGrowing ? 'tăng' : 'giảm'}{' '}
            <strong
              className={`font-mono tabular-nums font-semibold ${
                isGrowing ? 'text-status-ok' : 'text-status-bad'
              }`}
            >
              {formatVndCompact(netWorthDeltaVnd, true)} ({formatPct(netWorthDeltaPct, true)})
            </strong>{' '}
            trong {periodLabel.toLowerCase()}.
          </span>
        </p>

        {pendingCount > 0 ? (
          <button
            type="button"
            onClick={onQuickFilterPending}
            className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-[5px] border border-status-warn-border bg-status-warn-bg px-3 sm:px-2.5 py-2 sm:py-1 text-xs font-medium leading-[1.45] text-status-warn hover:brightness-110 transition-[filter,transform] duration-150 active:scale-[0.98]"
          >
            <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="tabular-nums">{pendingCount} khoản chờ đối soát</span>
            <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-status-ok-border bg-status-ok-bg px-2.5 py-1 text-xs font-medium leading-[1.45] text-status-ok">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>Đã đối soát đủ trong kỳ</span>
          </span>
        )}
      </div>

      {/* Compact Inline Metric Band (<= 68px desktop, 1-col untruncated mobile, 1px hairlines) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-line">
        {/* Metric 1: Immediately Spendable Cash */}
        <div className="flex flex-col justify-center px-4 py-2.5 lg:h-[68px] sm:border-b lg:border-b-0 border-line">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium leading-[1.4] text-ink-muted">
              Tiền sẵn dùng ngay
            </span>
            <span className="font-mono text-[11px] leading-[1.4] text-brass shrink-0">
              Chi tiêu ngay
            </span>
          </div>
          <div className="mt-0.5 font-mono text-base sm:text-[17px] font-semibold tabular-nums leading-[1.35] text-ink-primary">
            {formatVnd(spendableCashVnd)}
          </div>
        </div>

        {/* Metric 2: Total Net Worth */}
        <a
          href="#so-giao-dich"
          className="group flex flex-col justify-center px-4 py-2.5 lg:h-[68px] sm:border-l sm:border-b lg:border-b-0 border-line hover:bg-hover transition-colors duration-150"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium leading-[1.4] text-ink-muted">
              Tổng tài sản ròng
            </span>
            <span
              className={`font-mono text-[11px] tabular-nums font-medium leading-[1.4] shrink-0 ${
                netWorthDeltaPct >= 0 ? 'text-status-ok' : 'text-status-bad'
              }`}
            >
              {formatPct(netWorthDeltaPct, true)}
            </span>
          </div>
          <div className="mt-0.5 font-mono text-base sm:text-[17px] font-semibold tabular-nums leading-[1.35] text-ink-primary">
            {formatVnd(totalNetWorthVnd)}
          </div>
        </a>

        {/* Metric 3: Period Net Cashflow + Savings Target */}
        <a
          href="#so-giao-dich"
          className="flex flex-col justify-center px-4 py-2.5 lg:h-[68px] lg:border-l border-line hover:bg-hover transition-colors duration-150"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium leading-[1.4] text-ink-muted">
              Thu − Chi trong kỳ
            </span>
            <span className="font-mono text-[11px] tabular-nums leading-[1.4] text-ink-muted shrink-0">
              Tích lũy {formatPct(savingsRatePct)}
            </span>
          </div>
          <div className="mt-0.5 flex items-baseline justify-between gap-2">
            <span
              className={`font-mono text-base sm:text-[17px] font-semibold tabular-nums leading-[1.35] ${
                periodNetCashflowVnd >= 0 ? 'text-status-ok' : 'text-status-bad'
              }`}
            >
              {formatVnd(periodNetCashflowVnd, true)}
            </span>
            <span className="hidden xl:inline font-mono text-[11px] tabular-nums text-ink-muted shrink-0">
              {savingsDelta >= 0 ? `Vượt mốc 35%` : `Thu ${formatVndCompact(periodInflowVnd)} · Chi ${formatVndCompact(periodOutflowVnd)}`}
            </span>
          </div>
        </a>

        {/* Metric 4: Emergency Reserve Cushion */}
        <button
          type="button"
          onClick={onOpenAllocation}
          className="flex flex-col justify-center px-4 py-2.5 lg:h-[68px] sm:border-l border-line text-left hover:bg-hover transition-colors duration-150"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-medium leading-[1.4] text-ink-muted">
              Đệm dự phòng gia đình
            </span>
            <span className="font-mono text-[11px] tabular-nums leading-[1.4] text-ink-secondary shrink-0">
              {formatVndCompact(emergencyReserveVnd)}
            </span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-mono text-base sm:text-[17px] font-semibold tabular-nums leading-[1.35] text-ink-primary">
              {emergencyMonths.toFixed(1).replace('.', ',')} tháng
            </span>
            <span className="text-xs text-ink-muted">
              chi tiêu thiết yếu
            </span>
          </div>
        </button>
      </div>
    </section>
  );
};
