import { useEffect, useMemo, useState } from 'react';
import { Download, ReceiptText, RotateCcw, Search, X } from 'lucide-react';
import {
  CHART_MONTHS,
  formatCompactUsd,
  formatUsd,
  type ChargingReceipt,
} from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { StatusBadge } from './ui/StatusBadge';

interface HistoryTabProps {
  receipts: ChargingReceipt[];
  highlightedReceiptId?: string | null;
  onHighlightConsumed?: () => void;
}

export function HistoryTab({
  receipts,
  highlightedReceiptId = null,
  onHighlightConsumed,
}: HistoryTabProps) {
  const [query, setQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [exportState, setExportState] = useState<ButtonActionState>('idle');
  const [arrivedReceiptId, setArrivedReceiptId] = useState<string | null>(highlightedReceiptId);

  useEffect(() => {
    if (!highlightedReceiptId) return;
    setArrivedReceiptId(highlightedReceiptId);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(
      () => {
        onHighlightConsumed?.();
      },
      reduced ? 0 : 1200,
    );
    return () => {
      window.clearTimeout(timer);
      onHighlightConsumed?.();
    };
  }, [highlightedReceiptId, onHighlightConsumed]);

  const monthlyStats = useMemo(() => {
    return CHART_MONTHS.map((m) => {
      const items = receipts.filter((r) => r.monthKey === m.key);
      const total = Number(items.reduce((sum, r) => sum + r.totalUsd, 0).toFixed(2));
      return {
        ...m,
        count: items.length,
        total,
      };
    });
  }, [receipts]);

  const maxMonthlyUsd = useMemo(
    () => Math.max(1, ...monthlyStats.map((m) => m.total)),
    [monthlyStats],
  );

  const avgMonthlyUsd = useMemo(() => {
    const activeMonths = monthlyStats.filter((m) => m.total > 0);
    if (activeMonths.length === 0) return 0;
    const sum = activeMonths.reduce((acc, m) => acc + m.total, 0);
    return Number((sum / activeMonths.length).toFixed(2));
  }, [monthlyStats]);

  // Declarative story-first headline computed strictly from live receipts
  const chartHeadline = useMemo(() => {
    const dec = monthlyStats[monthlyStats.length - 1];
    const nov = monthlyStats[monthlyStats.length - 2];
    if (!dec || !nov || nov.total === 0) {
      return `Total spend ${formatUsd(receipts.reduce((s, r) => s + r.totalUsd, 0))}`;
    }
    const diffPct = Math.round(((dec.total - nov.total) / nov.total) * 100);
    if (diffPct <= -5) {
      return `December spend is ~${Math.abs(diffPct)}% lower than November`;
    }
    if (diffPct >= 5) {
      return `December spend is ~${diffPct}% higher than November`;
    }
    return 'December spend is tracking close to last month';
  }, [monthlyStats, receipts]);

  const focusedMonthStat = useMemo(
    () => monthlyStats.find((m) => m.key === selectedMonth) ?? null,
    [monthlyStats, selectedMonth],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return receipts.filter((r) => {
      if (selectedMonth !== 'all' && r.monthKey !== selectedMonth) return false;
      if (!q) return true;
      return (
        r.stationName.toLowerCase().includes(q) ||
        r.receiptCode.toLowerCase().includes(q) ||
        r.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [selectedMonth, query, receipts]);

  const handleExportCsv = () => {
    if (exportState !== 'idle' || filtered.length === 0) return;
    setExportState('loading');

    const headers = ['Receipt ID', 'Station', 'Date', 'Energy (kWh)', 'Total (USD)', 'Payment'];
    const rows = filtered.map((r) => [
      r.receiptCode,
      `"${r.stationName}"`,
      `"${r.dateLabel}"`,
      r.kwh.toFixed(1),
      r.totalUsd.toFixed(2),
      `"${r.paymentMethod}"`,
    ]);
    const csv = `\uFEFF${[headers.join(','), ...rows.map((r) => r.join(','))].join('\n')}`;

    window.setTimeout(() => {
      try {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `voltway-charging-history-${selectedMonth}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setExportState('success');
      } catch {
        setExportState('error');
      }
      window.setTimeout(() => setExportState('idle'), 1300);
    }, 340);
  };

  const avgLineBottomPct =
    maxMonthlyUsd > 0
      ? Math.min(90, Math.max(15, Math.round((avgMonthlyUsd / maxMonthlyUsd) * 100)))
      : 50;

  return (
    <div className="px-4 py-3.5 space-y-3.5">
      {/* Story-First Monthly Spend Chart (1 declarative takeaway + 1 accurate reference line, zero clutter) */}
      <section
        aria-label="Monthly EV charging spend chart"
        className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card space-y-3"
      >
        <div className="space-y-1">
          <h2 className="text-[15.5px] font-semibold tracking-[-0.015em] text-ink leading-[1.35]">
            {chartHeadline}
          </h2>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12.5px] text-ink-muted leading-[1.4] tabular-nums">
              {focusedMonthStat
                ? `${focusedMonthStat.fullLabel} · ${formatUsd(focusedMonthStat.total)} (${focusedMonthStat.count} ${focusedMonthStat.count === 1 ? 'session' : 'sessions'})`
                : `Avg ${formatUsd(avgMonthlyUsd)}/mo · Tap a bar to filter`}
            </p>
            {focusedMonthStat && (
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className="min-h-[44px] min-w-[44px] px-2.5 py-1.5 rounded-xl inline-flex items-center justify-center text-[12px] font-semibold text-accent leading-[1.4] hover:bg-surface-hover shrink-0"
              >
                All
              </button>
            )}
          </div>
        </div>

        {/* Interactive clean bar stage: values row -> accurately scaled bar plot w/ reference line -> month labels */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-ink-subtle leading-[1.35]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-4 border-t border-dashed border-ink/40"
                aria-hidden="true"
              />
              Monthly avg {formatCompactUsd(avgMonthlyUsd)}
            </span>
          </div>

          <div className="relative">
            {/* Single reference line strictly anchored inside the 84px bar plot zone */}
            {avgMonthlyUsd > 0 && (
              <div
                style={{ bottom: `${28 + Math.round((avgLineBottomPct / 100) * 84)}px` }}
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-ink/30 z-10"
                aria-hidden="true"
              />
            )}

            <div className="grid grid-cols-4 gap-2.5 px-0.5">
              {monthlyStats.map((m) => {
                const isSelected = selectedMonth === m.key;
                const isDimmed = selectedMonth !== 'all' && !isSelected;
                const barPx = Math.max(12, Math.round((m.total / maxMonthlyUsd) * 84));
                return (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${m.fullLabel}: ${formatUsd(m.total)}, ${m.count} charging sessions`}
                    onClick={() => setSelectedMonth(isSelected ? 'all' : m.key)}
                    className="min-h-[44px] py-1 flex flex-col items-center justify-end gap-1.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-xl"
                  >
                    <span
                      className={[
                        'text-[11.5px] font-mono tabular-nums leading-[1.35]',
                        isSelected ? 'font-semibold text-accent' : 'text-ink-subtle',
                      ].join(' ')}
                    >
                      {formatCompactUsd(m.total)}
                    </span>
                    <div className="w-full h-[84px] flex items-end justify-center">
                      <div
                        style={{ height: `${barPx}px` }}
                        className={[
                          'w-full max-w-[44px] rounded-t-xl transition-[background-color,opacity,transform] duration-150 group-active:scale-[0.97]',
                          isSelected
                            ? 'bg-accent'
                            : isDimmed
                              ? 'bg-surface-sub opacity-75'
                              : 'bg-accent/75 group-hover:bg-accent',
                        ].join(' ')}
                      />
                    </div>
                    <span
                      className={[
                        'text-[12px] leading-[1.35]',
                        isSelected ? 'font-semibold text-ink' : 'font-medium text-ink-muted',
                      ].join(' ')}
                    >
                      {m.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Clean single search input (16px font prevents iOS Safari auto-zoom) */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search receipts by station name or receipt ID"
          placeholder="Search station or receipt ID..."
          className="w-full h-11 min-h-[44px] pl-10 pr-11 rounded-xl bg-surface border border-line-strong text-base text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search query"
            className="absolute right-0 top-0 w-11 h-11 min-h-[44px] inline-flex items-center justify-center text-ink-subtle hover:text-ink"
          >
            <X className="w-4 h-4" strokeWidth={1.6} />
          </button>
        )}
      </div>

      {/* Receipt List (3 human cues resting; detailed breakdown on tap) */}
      {filtered.length === 0 ? (
        <div className="page-enter rounded-2xl border border-line bg-surface p-5 text-center space-y-3">
          <ReceiptText
            className="w-5 h-5 text-ink-subtle mx-auto"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div className="space-y-1">
            <div className="text-[14.5px] font-semibold text-ink leading-[1.4]">
              No matching sessions
            </div>
            <p className="text-[13px] text-ink-muted leading-[1.45]">
              {query.trim()
                ? `No receipts found for "${query.trim()}" in this period.`
                : 'No charging receipts recorded for this month.'}
            </p>
          </div>
          <Button
            variant="secondary"
            icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
            onClick={() => {
              setQuery('');
              setSelectedMonth('all');
            }}
          >
            Show all receipts
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const isNewlyArrived = item.id === arrivedReceiptId;
            return (
              <div
                key={item.id}
                className={[
                  'relative overflow-hidden rounded-2xl border bg-surface px-3.5 py-2 shadow-card',
                  isNewlyArrived ? 'border-accent/50' : 'border-line',
                ].join(' ')}
              >
                {isNewlyArrived && (
                  <span
                    aria-hidden="true"
                    className="arrival-highlight-overlay pointer-events-none absolute inset-0 rounded-2xl bg-accent/15"
                  />
                )}
                <Collapsible
                  indent
                  trigger={
                    <div className="flex items-center justify-between gap-2.5 pr-1">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[14.5px] font-semibold text-ink leading-[1.38] truncate">
                            {item.stationName}
                          </span>
                          {isNewlyArrived && (
                            <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-accent-soft text-accent text-[10.5px] font-semibold leading-[1.2]">
                              New
                            </span>
                          )}
                        </div>
                        <div className="text-[12.5px] text-ink-muted leading-[1.4] tabular-nums mt-0.5">
                          {item.dateLabel}
                        </div>
                      </div>
                      <div className="text-[14.5px] font-mono font-semibold text-ink tabular-nums leading-[1.38] shrink-0">
                        {formatUsd(item.totalUsd)}
                      </div>
                    </div>
                  }
                >
                <div className="space-y-1.5 text-[12.5px] pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted">Receipt ID</span>
                    <CopyableValue value={item.receiptCode} label="receipt ID" />
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">Duration</span>
                    <span className="text-ink font-medium tabular-nums">
                      {item.durationMin} min · {item.speedSummary}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">Energy ({item.kwh.toFixed(1)} kWh)</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatUsd(item.energyCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">Parking</span>
                    <span className="font-mono tabular-nums text-ink">
                      {item.parkingFee === 0 ? 'Free' : formatUsd(item.parkingFee)}
                    </span>
                  </div>
                  {item.promoDiscount !== 0 && (
                    <div className="flex items-center justify-between gap-2 py-0.5">
                      <span className="text-ink-muted">Credit applied</span>
                      <span className="font-mono tabular-nums text-accent font-medium">
                        {formatUsd(item.promoDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-line">
                    <span className="text-ink-muted">{item.paymentMethod}</span>
                    <StatusBadge
                      tone={item.status === 'settled' ? 'ok' : 'neutral'}
                      label={item.status === 'settled' ? 'Paid' : 'Complimentary'}
                    />
                  </div>
                </div>
                </Collapsible>
              </div>
            );
          })}

          {/* Discreet secondary download action at bottom */}
          <div className="pt-1 pb-2 flex justify-center">
            <Button
              variant="ghost"
              actionState={exportState}
              disabled={filtered.length === 0}
              icon={<Download className="w-4 h-4" strokeWidth={1.5} />}
              onClick={handleExportCsv}
            >
              Download statement (CSV)
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
