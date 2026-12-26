import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronRight,
  Plane,
  RotateCcw,
  Search,
  TrainFront,
  TramFront,
  X,
} from 'lucide-react';
import {
  formatUsd,
  PAST_TRIPS,
  PastTrip,
  TransitMode,
  WEEKLY_COMMUTE_SERIES,
} from '../data/transitData';
import { CommuteStoryChart } from './CommuteStoryChart';
import { Button } from './ui/Button';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { SegmentedTabs } from './ui/SegmentedTabs';

type HistoryFilter = 'all' | TransitMode;
type HistorySort = 'recent' | 'fare' | 'distance';

const SORT_OPTIONS: ComboboxOption<HistorySort>[] = [
  { value: 'recent', label: 'Recent first', meta: 'Newest trips at top' },
  { value: 'fare', label: 'Highest fare', meta: 'Largest expense first' },
  { value: 'distance', label: 'Longest trip', meta: 'Most miles first' },
];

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
  const [sortBy, setSortBy] = useState<HistorySort>('recent');
  const [weekFilter, setWeekFilter] = useState<number | null>(null);

  const filteredTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PAST_TRIPS.filter((trip) => {
      if (filter !== 'all' && trip.mode !== filter) return false;
      if (weekFilter !== null && trip.weekIndex !== weekFilter) return false;
      if (!q) return true;
      return (
        trip.routeTitle.toLowerCase().includes(q) ||
        trip.code.toLowerCase().includes(q) ||
        trip.pnr.toLowerCase().includes(q) ||
        trip.operator.toLowerCase().includes(q)
      );
    });
    if (sortBy === 'fare') {
      return [...list].sort((a, b) => b.fareUsd - a.fareUsd);
    }
    if (sortBy === 'distance') {
      return [...list].sort((a, b) => b.distanceMi - a.distanceMi);
    }
    return list;
  }, [query, filter, sortBy, weekFilter]);

  const activeWeekLabel =
    weekFilter !== null ? WEEKLY_COMMUTE_SERIES[weekFilter]?.periodTitle : null;

  return (
    <div className="space-y-3.5">
      {/* Story-first consumer commute chart with 1 reference line & cross-filtering */}
      <CommuteStoryChart
        filter={filter}
        activeWeekFilter={weekFilter}
        onToggleWeekFilter={setWeekFilter}
      />

      {/* Clean Search Input (16px text-base) */}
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
          placeholder="Search routes, carriers, codes..."
          aria-label="Search past trips"
          className="w-full h-11 min-h-[44px] pl-10 pr-11 py-1.5 rounded-[12px] bg-card border border-line-strong text-base text-ink placeholder:text-ink-muted/85 leading-[1.4] focus:outline-none focus:ring-2 focus:ring-accent"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-0 top-0 h-11 w-11 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Mode Filter SegmentedTabs (min-h-[44px] each) */}
      <SegmentedTabs
        ariaLabel="Filter trips by transit mode"
        value={filter}
        onChange={setFilter}
        items={[
          { value: 'all', label: 'All' },
          { value: 'metro', label: 'Metro' },
          { value: 'flight', label: 'Flight' },
          { value: 'rail', label: 'Rail' },
        ]}
      />

      {/* Sort & Week Cross-Filter Row (Portaled Combobox + 44px reset chip) */}
      <div className="flex items-center justify-between gap-2">
        <div className="text-[12.5px] font-semibold text-ink-secondary tabular-nums leading-[1.4] min-w-0 truncate">
          {filteredTrips.length} {filteredTrips.length === 1 ? 'trip' : 'trips'}
          {activeWeekLabel ? ` · ${activeWeekLabel}` : ''}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {activeWeekLabel && (
            <button
              type="button"
              onClick={() => setWeekFilter(null)}
              className="h-11 min-h-[44px] min-w-[44px] px-2.5 rounded-[10px] bg-accent-soft border border-accent/35 text-[12px] font-semibold text-accent-ink inline-flex items-center gap-1 hover:bg-accent/20 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>All wks</span>
              <X className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
            </button>
          )}
          <Combobox
            ariaLabel="Sort trip history"
            value={sortBy}
            options={SORT_OPTIONS}
            onChange={setSortBy}
            align="right"
            menuMinWidth={204}
            prefixIcon={<ArrowUpDown className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />}
            className="w-[156px]"
          />
        </div>
      </div>

      {/* Strict 3-Cue Resting Trip Cards */}
      {filteredTrips.length === 0 ? (
        <div className="page-settle rounded-[14px] border border-line bg-card p-6 text-center space-y-3">
          <p className="text-[14.5px] font-semibold text-ink leading-[1.4]">
            No matching trips found
          </p>
          <p className="text-[13px] text-ink-muted leading-[1.45]">
            Switch back to all transit modes or clear your search query.
          </p>
          <Button
            variant="secondary"
            icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
            onClick={() => {
              setQuery('');
              setFilter('all');
              setWeekFilter(null);
            }}
          >
            Show All Trips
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
                    {trip.shortDate} · {trip.operator}
                  </div>
                </div>
              </div>

              {/* Cue 3 (Price) + disclosure arrow */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-mono text-[13.5px] font-bold text-ink tabular-nums leading-[1.4] text-right">
                  {formatUsd(trip.fareUsd)}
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
