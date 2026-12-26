import React, { useMemo, useState } from 'react';
import {
  formatUsdPlain,
  TransitMode,
  WEEKLY_COMMUTE_SERIES,
} from '../data/transitData';

interface CommuteStoryChartProps {
  filter: 'all' | TransitMode;
  activeWeekFilter: number | null;
  onToggleWeekFilter: (weekIdx: number | null) => void;
}

export const CommuteStoryChart: React.FC<CommuteStoryChartProps> = ({
  filter,
  activeWeekFilter,
  onToggleWeekFilter,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(WEEKLY_COMMUTE_SERIES.length - 1);

  const chartModel = useMemo(() => {
    const points = WEEKLY_COMMUTE_SERIES.map((bucket) => {
      if (filter === 'metro') {
        return {
          id: bucket.id,
          label: bucket.label,
          periodTitle: bucket.periodTitle,
          value: bucket.metroTrips,
          unit: bucket.metroTrips === 1 ? 'ride' : 'rides',
          spend: bucket.metroSpendUsd,
          note: bucket.highlightNote,
        };
      }
      if (filter === 'flight') {
        return {
          id: bucket.id,
          label: bucket.label,
          periodTitle: bucket.periodTitle,
          value: bucket.flightTrips,
          unit: bucket.flightTrips === 1 ? 'flight' : 'flights',
          spend: bucket.flightSpendUsd,
          note:
            bucket.flightTrips > 0
              ? bucket.highlightNote
              : 'No flights taken during this week',
        };
      }
      if (filter === 'rail') {
        return {
          id: bucket.id,
          label: bucket.label,
          periodTitle: bucket.periodTitle,
          value: bucket.railTrips,
          unit: bucket.railTrips === 1 ? 'rail trip' : 'rail trips',
          spend: bucket.railSpendUsd,
          note:
            bucket.railTrips > 0
              ? bucket.highlightNote
              : 'No intercity rail trips during this week',
        };
      }
      const totalTrips = bucket.metroTrips + bucket.flightTrips + bucket.railTrips;
      const totalSpend = bucket.metroSpendUsd + bucket.flightSpendUsd + bucket.railSpendUsd;
      return {
        id: bucket.id,
        label: bucket.label,
        periodTitle: bucket.periodTitle,
        value: totalTrips,
        unit: totalTrips === 1 ? 'trip' : 'trips',
        spend: totalSpend,
        note: bucket.highlightNote,
      };
    });

    const maxVal = Math.max(2, ...points.map((p) => p.value));
    const avgVal =
      points.reduce((sum, p) => sum + p.value, 0) / Math.max(1, points.length);

    let headline = 'You rode Metro more than usual this week';
    let subline = 'Saved roughly $78 compared to peak-hour rideshares';
    let refLabel = `Baseline · ${avgVal.toFixed(1)} trips/wk`;

    if (filter === 'metro') {
      headline = 'Steady weekly Metro rhythm (8 rides this week)';
      subline = 'Average fare held at $2.69 per ride';
      refLabel = `Average · ${avgVal.toFixed(1)} rides/wk`;
    } else if (filter === 'flight') {
      headline = '2 regional work flights in the past 6 weeks';
      subline = 'Both trips have receipts and booking codes archived';
      refLabel = 'Cadence · 1 flight / 2 wks';
    } else if (filter === 'rail') {
      headline = '2 Northeast corridor rail trips recently';
      subline = '$112.00 total fare across 326 rail miles';
      refLabel = 'Cadence · 1 trip / 3 wks';
    }

    const refValue =
      filter === 'flight' ? 0.5 : filter === 'rail' ? 0.5 : avgVal;

    return { points, maxVal, refValue, headline, subline, refLabel };
  }, [filter]);

  const displayIdx = activeWeekFilter ?? selectedIdx;
  const activePoint = chartModel.points[displayIdx] ?? chartModel.points[chartModel.points.length - 1];
  const refBottomPct = Math.min(92, Math.max(12, Math.round((chartModel.refValue / chartModel.maxVal) * 100)));

  return (
    <section
      aria-label="Commute activity overview"
      className="rounded-[16px] border border-line-strong bg-card p-3.5 space-y-3 shadow-card"
    >
      {/* Story-first declarative takeaway headline */}
      <div className="space-y-1">
        <h2 className="text-[15px] font-bold text-ink leading-[1.38] tracking-[-0.01em]">
          {chartModel.headline}
        </h2>
        <p className="text-[12.5px] text-ink-muted leading-[1.45]">
          {chartModel.subline}
        </p>
      </div>

      {/* Zero-gridline bar chart with 1 accurately-scaled reference line & tap-to-filter */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-ink-muted leading-[1.35]">
            Tap a bar to filter trips
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent-ink tabular-nums leading-[1.35]">
            <span className="w-3.5 border-t border-dashed border-accent" aria-hidden="true" />
            <span>{chartModel.refLabel}</span>
          </span>
        </div>

        {/* Shared plot area: bar height % and reference bottom % share the exact same 0..maxVal scale */}
        <div className="relative h-[96px] flex items-end justify-between gap-1">
          <div
            className="absolute inset-x-0 pointer-events-none z-20"
            style={{ bottom: `${refBottomPct}%` }}
            aria-hidden="true"
          >
            <span className="block w-full border-t-[1.5px] border-dashed border-accent" />
          </div>

          {chartModel.points.map((pt, idx) => {
            const isSelected = idx === displayIdx;
            const isCrossFiltered = idx === activeWeekFilter;
            const heightPct =
              pt.value === 0
                ? 6
                : Math.max(14, Math.round((pt.value / chartModel.maxVal) * 100));
            return (
              <button
                key={pt.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  onToggleWeekFilter(activeWeekFilter === idx ? null : idx);
                }}
                aria-pressed={isCrossFiltered}
                aria-label={`${pt.periodTitle}: ${pt.value} ${pt.unit}, ${formatUsdPlain(pt.spend)}${
                  isCrossFiltered ? ' (filtering trip list)' : ''
                }`}
                className="relative z-10 flex-1 min-w-[44px] h-full min-h-[44px] flex items-end justify-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[6px]"
              >
                <span
                  className={[
                    'w-full max-w-[34px] rounded-t-[7px] transition-[background-color,opacity,transform] duration-150',
                    isCrossFiltered
                      ? 'bg-graphite ring-2 ring-accent/60'
                      : isSelected
                      ? 'bg-graphite'
                      : pt.value >= chartModel.refValue
                      ? 'bg-accent/85 group-hover:bg-accent'
                      : 'bg-line-strong group-hover:bg-ink/40',
                  ].join(' ')}
                  style={{ height: `${heightPct}%` }}
                />
              </button>
            );
          })}
        </div>

        {/* Aligned week X-axis labels */}
        <div className="grid grid-cols-6 gap-1 text-center">
          {chartModel.points.map((pt, idx) => {
            const isSelected = idx === displayIdx;
            return (
              <span
                key={pt.id}
                className={`text-[11px] leading-[1.35] whitespace-nowrap tabular-nums ${
                  isSelected ? 'font-bold text-ink' : 'font-medium text-ink-muted'
                }`}
              >
                {pt.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Tap-to-inspect readout */}
      <div className="rounded-[10px] bg-subtle/80 border border-line px-3 py-2.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold text-ink leading-[1.4] flex items-center gap-1.5 flex-wrap">
            <span>
              {activePoint.periodTitle} ·{' '}
              <span className="font-mono tabular-nums">
                {activePoint.value} {activePoint.unit}
              </span>
            </span>
            {activeWeekFilter !== null && (
              <span className="px-1.5 py-0.5 rounded-[5px] bg-accent-soft text-accent-ink text-[10.5px] font-semibold leading-[1.35]">
                Filtered
              </span>
            )}
          </div>
          <p className="text-[12px] text-ink-muted leading-[1.45] mt-0.5">
            {activePoint.note}
          </p>
        </div>
        <span className="font-mono text-[13px] font-bold text-accent-ink tabular-nums shrink-0 leading-[1.4]">
          {formatUsdPlain(activePoint.spend)}
        </span>
      </div>
    </section>
  );
};
