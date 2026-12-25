import { useMemo, useState } from 'react';
import { Download, ReceiptText, RotateCcw, Search } from 'lucide-react';
import {
  formatVnd,
  RECEIPT_MONTH_OPTIONS,
  type ChargingReceipt,
} from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { Combobox } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { StatusBadge } from './ui/StatusBadge';

interface HistoryTabProps {
  receipts: ChargingReceipt[];
}

export function HistoryTab({ receipts }: HistoryTabProps) {
  const [query, setQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [exportState, setExportState] = useState<ButtonActionState>('idle');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return receipts.filter((r) => {
      if (monthFilter !== 'all' && r.monthKey !== monthFilter) return false;
      if (!q) return true;
      return (
        r.stationName.toLowerCase().includes(q) ||
        r.receiptCode.toLowerCase().includes(q) ||
        r.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [monthFilter, query, receipts]);

  const totalKwh = useMemo(
    () => filtered.reduce((acc, item) => acc + item.kwh, 0),
    [filtered],
  );
  const totalVnd = useMemo(
    () => filtered.reduce((acc, item) => acc + item.totalVnd, 0),
    [filtered],
  );

  const handleExportCsv = () => {
    if (exportState !== 'idle' || filtered.length === 0) return;
    setExportState('loading');

    const headers = ['Ma hoa don', 'Tram sac', 'Ngay gio', 'kWh', 'Tong VND', 'Thanh toan'];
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
        link.download = `tram-xanh-lich-su-${monthFilter}.csv`;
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

  return (
    <div className="px-3.5 py-3 space-y-3">
      {/* Same-row h-11 filter toolbar */}
      <div className="relative z-20 flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Tìm kiếm biên lai theo tên trạm hoặc mã hóa đơn"
            placeholder="Tìm trạm, mã hóa đơn..."
            className="w-full h-11 min-h-[44px] pl-9 pr-3 rounded-xl bg-surface border border-line-strong text-base text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>

        <Combobox
          value={monthFilter}
          options={RECEIPT_MONTH_OPTIONS}
          onChange={setMonthFilter}
          ariaLabel="Lọc theo tháng"
          align="right"
          className="w-[152px] shrink-0"
          menuMinWidthClass="min-w-[168px]"
        />
      </div>

      {/* Compact inline summary + one-tap CSV export (<= 64px) */}
      <div className="rounded-2xl border border-line bg-surface px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-4 min-w-0">
          <div>
            <div className="text-[11.5px] text-ink-subtle leading-[1.35]">
              {filtered.length} phiên
            </div>
            <div className="text-[14px] font-mono font-semibold text-ink tabular-nums leading-[1.4]">
              {totalKwh.toFixed(1)} kWh
            </div>
          </div>
          <div className="pl-3 border-l border-line">
            <div className="text-[11.5px] text-ink-subtle leading-[1.35]">Tổng chi</div>
            <div className="text-[14px] font-mono font-semibold text-accent tabular-nums leading-[1.4]">
              {formatVnd(totalVnd)}
            </div>
          </div>
        </div>

        <Button
          variant="secondary"
          actionState={exportState}
          disabled={filtered.length === 0}
          icon={<Download className="w-4 h-4" strokeWidth={1.5} />}
          onClick={handleExportCsv}
        >
          Xuất CSV
        </Button>
      </div>

      {/* Stacked mobile receipt cards or zero-result state */}
      {filtered.length === 0 ? (
        <div className="page-enter rounded-2xl border border-line bg-surface p-5 text-center space-y-3">
          <ReceiptText className="w-5 h-5 text-ink-subtle mx-auto" strokeWidth={1.5} />
          <div className="space-y-1">
            <div className="text-[14.5px] font-semibold text-ink leading-[1.4]">
              Không có biên lai phù hợp
            </div>
            <p className="text-[13px] text-ink-muted leading-[1.45]">
              {query.trim()
                ? `Không khớp từ khóa "${query.trim()}" trong kỳ đã chọn.`
                : 'Chưa phát sinh phiên sạc trong tháng này.'}
            </p>
          </div>
          <Button
            variant="secondary"
            icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
            onClick={() => {
              setQuery('');
              setMonthFilter('all');
            }}
          >
            Xóa bộ lọc
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-2xl border border-line bg-surface px-3.5 py-2 shadow-card">
              <Collapsible
                indent
                trigger={
                  <div className="flex items-start justify-between gap-2 pr-1">
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-ink leading-[1.38]">
                        {item.stationName}
                      </div>
                      <div className="text-[12px] font-mono tabular-nums text-ink-muted leading-[1.4] mt-0.5">
                        {item.dateLabel} · {item.kwh.toFixed(1)} kWh
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[14px] font-mono font-semibold text-ink tabular-nums leading-[1.38]">
                        {formatVnd(item.totalVnd)}
                      </div>
                      <div className="text-[11.5px] font-mono tabular-nums text-ink-subtle leading-[1.4]">
                        {item.durationMin} phút
                      </div>
                    </div>
                  </div>
                }
              >
                <div className="space-y-1.5 text-[12.5px] pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted">Mã hóa đơn</span>
                    <CopyableValue value={item.receiptCode} label="mã hóa đơn" />
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">Cổng sạc</span>
                    <span className="font-mono text-ink">{item.connectorLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">Tiền điện năng</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatVnd(item.energyCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-ink-muted">Phí bãi xe</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatVnd(item.parkingFee)}
                    </span>
                  </div>
                  {item.promoDiscount !== 0 && (
                    <div className="flex items-center justify-between gap-2 py-0.5">
                      <span className="text-ink-muted">Ưu đãi hội viên</span>
                      <span className="font-mono tabular-nums text-accent font-medium">
                        {formatVnd(item.promoDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-line">
                    <span className="text-ink-muted">{item.paymentMethod}</span>
                    <StatusBadge
                      tone={item.status === 'settled' ? 'ok' : 'neutral'}
                      label={item.status === 'settled' ? 'Đã tất toán' : 'Miễn phí 0 ₫'}
                    />
                  </div>
                </div>
              </Collapsible>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
