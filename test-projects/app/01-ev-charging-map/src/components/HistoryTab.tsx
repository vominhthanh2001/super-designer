import { useMemo, useState } from 'react';
import { Download, ReceiptText, RotateCcw, Search, X } from 'lucide-react';
import {
  CHART_MONTHS,
  formatCompactVnd,
  formatVnd,
  type ChargingReceipt,
} from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { StatusBadge } from './ui/StatusBadge';

interface HistoryTabProps {
  receipts: ChargingReceipt[];
}

export function HistoryTab({ receipts }: HistoryTabProps) {
  const [query, setQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [exportState, setExportState] = useState<ButtonActionState>('idle');

  const monthlyStats = useMemo(() => {
    return CHART_MONTHS.map((m) => {
      const items = receipts.filter((r) => r.monthKey === m.key);
      const total = items.reduce((sum, r) => sum + r.totalVnd, 0);
      return {
        ...m,
        count: items.length,
        total,
      };
    });
  }, [receipts]);

  const maxMonthlyVnd = useMemo(
    () => Math.max(1, ...monthlyStats.map((m) => m.total)),
    [monthlyStats],
  );

  const avgMonthlyVnd = useMemo(() => {
    const activeMonths = monthlyStats.filter((m) => m.total > 0);
    if (activeMonths.length === 0) return 0;
    const sum = activeMonths.reduce((acc, m) => acc + m.total, 0);
    return Math.round(sum / activeMonths.length);
  }, [monthlyStats]);

  // Declarative story-first headline computed strictly from live receipts
  const chartHeadline = useMemo(() => {
    const dec = monthlyStats[monthlyStats.length - 1];
    const nov = monthlyStats[monthlyStats.length - 2];
    if (!dec || !nov || nov.total === 0) {
      return `Tổng chi ${formatVnd(receipts.reduce((s, r) => s + r.totalVnd, 0))}`;
    }
    const diffPct = Math.round(((dec.total - nov.total) / nov.total) * 100);
    if (diffPct <= -5) {
      return `Tháng 12 tốn ít hơn tháng 11 khoảng ${Math.abs(diffPct)}%`;
    }
    if (diffPct >= 5) {
      return `Tháng 12 chi nhiều hơn tháng 11 khoảng ${diffPct}%`;
    }
    return 'Chi phí tháng 12 đang ổn định quanh mức quen thuộc';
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

    const headers = ['Ma bien lai', 'Tram sac', 'Ngay gio', 'So dien (kWh)', 'Tong VND', 'Thanh toan'];
    const rows = filtered.map((r) => [
      r.receiptCode,
      `"${r.stationName}"`,
      `"${r.dateLabel}"`,
      r.kwh.toFixed(1),
      String(r.totalVnd),
      `"${r.paymentMethod}"`,
    ]);
    const csv = `\uFEFF${[headers.join(','), ...rows.map((r) => r.join(','))].join('\n')}`;

    window.setTimeout(() => {
      try {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tram-xanh-chi-phi-${selectedMonth}.csv`;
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
    maxMonthlyVnd > 0 ? Math.min(90, Math.max(15, Math.round((avgMonthlyVnd / maxMonthlyVnd) * 100))) : 50;

  return (
    <div className="px-4 py-3.5 space-y-3.5">
      {/* Story-First Monthly Spend Chart (1 declarative takeaway + 1 accurate reference line, zero clutter) */}
      <section
        aria-label="Biểu đồ chi phí sạc theo tháng"
        className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card space-y-3"
      >
        <div className="space-y-1">
          <h2 className="text-[15.5px] font-semibold tracking-[-0.01em] text-ink leading-[1.35]">
            {chartHeadline}
          </h2>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12.5px] text-ink-muted leading-[1.4] tabular-nums">
              {focusedMonthStat
                ? `${focusedMonthStat.fullLabel} · ${formatVnd(focusedMonthStat.total)} (${focusedMonthStat.count} lần)`
                : `Trung bình ${formatVnd(avgMonthlyVnd)}/tháng · Chạm cột để lọc`}
            </p>
            {focusedMonthStat && (
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className="min-h-[44px] px-2.5 py-1.5 rounded-xl text-[12px] font-semibold text-accent leading-[1.4] hover:bg-surface-hover shrink-0"
              >
                Tất cả
              </button>
            )}
          </div>
        </div>

        {/* Interactive clean bar stage: values row -> accurately scaled bar plot w/ reference line -> month labels */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-ink-subtle leading-[1.35]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-4 border-t border-dashed border-ink/40" aria-hidden="true" />
              Mức trung bình {formatCompactVnd(avgMonthlyVnd)}
            </span>
          </div>

          <div className="relative">
            {/* Single reference line strictly anchored inside the 84px bar plot zone */}
            {avgMonthlyVnd > 0 && (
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
                const barPx = Math.max(12, Math.round((m.total / maxMonthlyVnd) * 84));
                return (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${m.fullLabel}: ${formatVnd(m.total)}, ${m.count} lần sạc`}
                    onClick={() => setSelectedMonth(isSelected ? 'all' : m.key)}
                    className="min-h-[44px] py-1 flex flex-col items-center justify-end gap-1.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-xl"
                  >
                    <span
                      className={[
                        'text-[11.5px] font-mono tabular-nums leading-[1.35]',
                        isSelected ? 'font-semibold text-accent' : 'text-ink-subtle',
                      ].join(' ')}
                    >
                      {formatCompactVnd(m.total)}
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
          aria-label="Tìm biên lai theo tên trạm hoặc mã biên lai"
          placeholder="Tìm tên trạm hoặc mã biên lai..."
          className="w-full h-11 min-h-[44px] pl-10 pr-11 rounded-xl bg-surface border border-line-strong text-base text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-0 top-0 w-11 h-11 min-h-[44px] inline-flex items-center justify-center text-ink-subtle hover:text-ink"
          >
            <X className="w-4 h-4" strokeWidth={1.6} />
          </button>
        )}
      </div>

      {/* Receipt List (3 human cues resting; detailed breakdown on tap) */}
      {filtered.length === 0 ? (
        <div className="page-enter rounded-2xl border border-line bg-surface p-5 text-center space-y-3">
          <ReceiptText className="w-5 h-5 text-ink-subtle mx-auto" strokeWidth={1.5} aria-hidden="true" />
          <div className="space-y-1">
            <div className="text-[14.5px] font-semibold text-ink leading-[1.4]">
              Không có lần sạc nào phù hợp
            </div>
            <p className="text-[13px] text-ink-muted leading-[1.45]">
              {query.trim()
                ? `Không tìm thấy "${query.trim()}" trong kỳ đã chọn.`
                : 'Tháng này chưa có biên lai sạc nào.'}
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
            Xem lại tất cả
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-line bg-surface px-3.5 py-2 shadow-card"
            >
              <Collapsible
                indent
                trigger={
                  <div className="flex items-center justify-between gap-2.5 pr-1">
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-semibold text-ink leading-[1.38] truncate">
                        {item.stationName}
                      </div>
                      <div className="text-[12.5px] text-ink-muted leading-[1.4] tabular-nums mt-0.5">
                        {item.dateLabel}
                      </div>
                    </div>
                    <div className="text-[14.5px] font-mono font-semibold text-ink tabular-nums leading-[1.38] shrink-0">
                      {formatVnd(item.totalVnd)}
                    </div>
                  </div>
                }
              >
                <div className="space-y-1.5 text-[12.5px] pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted">Mã biên lai</span>
                    <CopyableValue value={item.receiptCode} label="mã biên lai" />
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">Thời gian sạc</span>
                    <span className="text-ink font-medium tabular-nums">
                      {item.durationMin} phút · {item.speedSummary}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">
                      Tiền điện ({item.kwh.toFixed(1).replace('.', ',')} số)
                    </span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatVnd(item.energyCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">Gửi xe</span>
                    <span className="font-mono tabular-nums text-ink">
                      {item.parkingFee === 0 ? 'Miễn phí' : formatVnd(item.parkingFee)}
                    </span>
                  </div>
                  {item.promoDiscount !== 0 && (
                    <div className="flex items-center justify-between gap-2 py-0.5">
                      <span className="text-ink-muted">Ưu đãi</span>
                      <span className="font-mono tabular-nums text-accent font-medium">
                        {formatVnd(item.promoDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-line">
                    <span className="text-ink-muted">{item.paymentMethod}</span>
                    <StatusBadge
                      tone={item.status === 'settled' ? 'ok' : 'neutral'}
                      label={item.status === 'settled' ? 'Đã thanh toán' : 'Miễn phí'}
                    />
                  </div>
                </div>
              </Collapsible>
            </div>
          ))}

          {/* Discreet secondary download action at bottom */}
          <div className="pt-1 pb-2 flex justify-center">
            <Button
              variant="ghost"
              actionState={exportState}
              disabled={filtered.length === 0}
              icon={<Download className="w-4 h-4" strokeWidth={1.5} />}
              onClick={handleExportCsv}
            >
              Tải bảng kê chi phí (CSV)
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
