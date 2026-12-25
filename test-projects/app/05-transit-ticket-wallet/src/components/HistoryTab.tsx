import React, { useMemo, useState } from 'react';
import {
  Download,
  Plane,
  RotateCcw,
  Search,
  TrainFront,
  TramFront,
  X,
} from 'lucide-react';
import {
  formatVnd,
  modeLabel,
  PAST_TRIPS,
  TransitMode,
} from '../data/transitData';
import { Button, ButtonActionState } from './ui/Button';
import { SegmentedTabs } from './ui/SegmentedTabs';

type HistoryFilter = 'all' | TransitMode;

function TripIcon({ mode }: { mode: TransitMode }) {
  if (mode === 'flight') return <Plane className="w-4 h-4" strokeWidth={1.45} aria-hidden="true" />;
  if (mode === 'metro') return <TramFront className="w-4 h-4" strokeWidth={1.45} aria-hidden="true" />;
  return <TrainFront className="w-4 h-4" strokeWidth={1.45} aria-hidden="true" />;
}

export const HistoryTab: React.FC = () => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [exportState, setExportState] = useState<ButtonActionState>('idle');

  const filteredTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAST_TRIPS.filter((trip) => {
      if (filter !== 'all' && trip.mode !== filter) return false;
      if (!q) return true;
      return (
        trip.routeTitle.toLowerCase().includes(q) ||
        trip.code.toLowerCase().includes(q) ||
        trip.pnr.toLowerCase().includes(q) ||
        trip.operator.toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  const totals = useMemo(() => {
    return filteredTrips.reduce(
      (acc, t) => ({
        km: Math.round((acc.km + t.distanceKm) * 10) / 10,
        fare: acc.fare + t.fareVnd,
      }),
      { km: 0, fare: 0 }
    );
  }, [filteredTrips]);

  const handleExportCsv = () => {
    if (exportState === 'loading' || filteredTrips.length === 0) return;
    setExportState('loading');

    window.setTimeout(() => {
      const headers = ['Ngày', 'Loại hình', 'Mã chuyến', 'Hành trình', 'Mã PNR', 'Quãng đường (km)', 'Chi phí (VND)', 'Ghi chú'];
      const rows = filteredTrips.map((t) => [
        t.date,
        modeLabel(t.mode),
        t.code,
        t.routeTitle,
        t.pnr,
        String(t.distanceKm),
        String(t.fareVnd),
        t.receiptNote,
      ]);
      const csvBody = [headers, ...rows]
        .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
        .join('\r\n');
      const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'lo-trinh-bien-lai-chuyen-di.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportState('success');
      window.setTimeout(() => setExportState('idle'), 1300);
    }, 480);
  };

  return (
    <div className="space-y-3.5">
      {/* Compact inline summary strip (<= 72px) */}
      <div className="rounded-[14px] border border-line-strong bg-card px-3.5 py-2.5 grid grid-cols-3 divide-x divide-line">
        <div className="pr-2">
          <div className="text-[11px] text-ink-muted leading-[1.4]">Số chặng</div>
          <div className="font-mono text-[15px] font-bold text-ink tabular-nums leading-[1.35]">
            {filteredTrips.length}
          </div>
        </div>
        <div className="px-2.5">
          <div className="text-[11px] text-ink-muted leading-[1.4]">Tổng quãng</div>
          <div className="font-mono text-[15px] font-bold text-ink tabular-nums leading-[1.35]">
            {totals.km.toLocaleString('vi-VN')} km
          </div>
        </div>
        <div className="pl-2.5 text-right">
          <div className="text-[11px] text-ink-muted leading-[1.4]">Tổng chi phí</div>
          <div className="font-mono text-[14.5px] font-bold text-accent-ink tabular-nums leading-[1.35]">
            {formatVnd(totals.fare)}
          </div>
        </div>
      </div>

      {/* Search + One-tap CSV export row (exact h-11 same-row parity, width-locked icon morph) */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tuyến, mã chuyến, PNR..."
            aria-label="Tìm lịch sử chuyến đi"
            className="w-full h-11 min-h-[44px] pl-9 pr-9 py-1.5 rounded-[10px] bg-card border border-line-strong text-base text-ink placeholder:text-ink-muted/80 leading-[1.4] focus:outline-none focus:ring-2 focus:ring-accent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-0 top-0 h-11 w-11 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-ink-muted hover:text-ink"
            >
              <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>

        <Button
          variant="primary"
          aria-label="Xuất lịch sử CSV"
          title="Xuất CSV"
          icon={<Download className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
          actionState={exportState}
          disabled={filteredTrips.length === 0}
          onClick={handleExportCsv}
          className="shrink-0"
        >
          CSV
        </Button>
      </div>

      {/* Filter SegmentedTabs (each tab min-h-[44px]) */}
      <SegmentedTabs
        ariaLabel="Lọc lịch sử theo phương tiện"
        value={filter}
        onChange={setFilter}
        items={[
          { value: 'all', label: 'Tất cả' },
          { value: 'flight', label: 'Máy bay' },
          { value: 'metro', label: 'Metro' },
          { value: 'rail', label: 'Tàu hỏa' },
        ]}
      />

      {/* Stacked Mobile Trip Cards or Zero-Result Reset */}
      {filteredTrips.length === 0 ? (
        <div className="page-settle rounded-[14px] border border-line bg-card p-6 text-center space-y-3">
          <p className="text-[14px] font-semibold text-ink leading-[1.4]">
            Không có hành trình phù hợp bộ lọc
          </p>
          <p className="text-[12.5px] text-ink-muted leading-[1.45]">
            Thử đổi phương tiện hoặc xóa từ khóa tìm kiếm hiện tại.
          </p>
          <Button
            variant="secondary"
            icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
          >
            Đặt lại bộ lọc
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredTrips.map((trip) => (
            <article key={trip.id} className="rounded-[14px] border border-line bg-card p-3.5 space-y-2.5 shadow-card">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="mt-0.5 text-ink-secondary shrink-0">
                    <TripIcon mode={trip.mode} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[13.5px] font-bold text-ink leading-[1.4]">
                      {trip.routeTitle}
                    </h3>
                    <div className="text-[12px] text-ink-muted leading-[1.4] mt-0.5">
                      {trip.operator} · <span className="font-mono tabular-nums">{trip.date}</span>
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[13.5px] font-bold text-ink tabular-nums leading-[1.4] shrink-0 text-right">
                  {formatVnd(trip.fareVnd)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-line text-[12px]">
                <div className="flex items-center gap-2 text-ink-secondary font-mono tabular-nums">
                  <span className="px-2 py-1 rounded-[6px] bg-subtle text-ink font-semibold leading-[1.4]">
                    {trip.code}
                  </span>
                  <span>{trip.distanceKm.toLocaleString('vi-VN')} km</span>
                  <span>· {trip.durationLabel}</span>
                </div>
                <span className="font-mono text-[11.5px] text-ink-muted tabular-nums">
                  {trip.pnr}
                </span>
              </div>

              <div className="ml-1 pl-3 border-l border-line text-[12px] text-ink-muted leading-[1.45]">
                {trip.receiptNote}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
