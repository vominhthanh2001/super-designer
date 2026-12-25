import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Plane,
  RotateCcw,
  Search,
  TrainFront,
  TramFront,
  X,
} from 'lucide-react';
import {
  formatVnd,
  PAST_TRIPS,
  PastTrip,
  TransitMode,
} from '../data/transitData';
import { CommuteStoryChart } from './CommuteStoryChart';
import { Button } from './ui/Button';
import { SegmentedTabs } from './ui/SegmentedTabs';

type HistoryFilter = 'all' | TransitMode;

interface HistoryTabProps {
  onSelectTrip: (trip: PastTrip) => void;
}

function TripIcon({ mode }: { mode: TransitMode }) {
  if (mode === 'flight') return <Plane className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />;
  if (mode === 'metro') return <TramFront className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />;
  return <TrainFront className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({ onSelectTrip }) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');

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

  return (
    <div className="space-y-3.5">
      {/* Story-first consumer commute chart with 1 single reference line */}
      <CommuteStoryChart filter={filter} />

      {/* Clean Search Input (16px text-base, zero enterprise CSV chrome) */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm điểm đến, hãng, mã vé..."
          aria-label="Tìm trong lịch sử chuyến đi"
          className="w-full h-11 min-h-[44px] pl-10 pr-11 py-1.5 rounded-[12px] bg-card border border-line-strong text-base text-ink placeholder:text-ink-muted/85 leading-[1.4] focus:outline-none focus:ring-2 focus:ring-accent"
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

      {/* Mode Filter SegmentedTabs (min-h-[44px] each) */}
      <SegmentedTabs
        ariaLabel="Lọc theo phương tiện"
        value={filter}
        onChange={setFilter}
        items={[
          { value: 'all', label: 'Tất cả' },
          { value: 'metro', label: 'Metro' },
          { value: 'flight', label: 'Máy bay' },
          { value: 'rail', label: 'Tàu hỏa' },
        ]}
      />

      {/* Strict 3-Cue Resting Trip Cards (tap for full receipt sheet) */}
      {filteredTrips.length === 0 ? (
        <div className="page-settle rounded-[14px] border border-line bg-card p-6 text-center space-y-3">
          <p className="text-[14.5px] font-semibold text-ink leading-[1.4]">
            Chưa thấy chuyến đi nào khớp tìm kiếm
          </p>
          <p className="text-[13px] text-ink-muted leading-[1.45]">
            Thử chọn lại tất cả phương tiện hoặc xóa từ khóa vừa nhập.
          </p>
          <Button
            variant="secondary"
            icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
          >
            Xem lại tất cả chuyến
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredTrips.map((trip) => (
            <button
              key={trip.id}
              type="button"
              onClick={() => onSelectTrip(trip)}
              className="w-full min-h-[68px] rounded-[14px] border border-line bg-card px-3.5 py-3 text-left flex items-center justify-between gap-3 shadow-card hover:bg-subtle/60 active:scale-[0.99] transition-[background-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {/* Cue 1 (What) & Cue 2 (When / Operator) */}
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-ink-secondary shrink-0">
                  <TripIcon mode={trip.mode} />
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-ink leading-[1.4] truncate">
                    {trip.routeTitle}
                  </div>
                  <div className="text-[12.5px] text-ink-muted leading-[1.4] truncate mt-0.5 tabular-nums">
                    {trip.date.slice(0, 5)} · {trip.operator}
                  </div>
                </div>
              </div>

              {/* Cue 3 (Price) + disclosure arrow */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-mono text-[13.5px] font-bold text-ink tabular-nums leading-[1.4] text-right">
                  {formatVnd(trip.fareVnd)}
                </span>
                <ChevronRight className="w-4 h-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
