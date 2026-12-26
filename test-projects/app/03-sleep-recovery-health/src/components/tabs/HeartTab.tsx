import { useEffect, useState } from 'react';
import { ChevronRight, HelpCircle, Lock } from 'lucide-react';
import {
  HEART_HIGHLIGHTS,
  HEART_TREND_30D,
  HEART_TREND_7D,
  type HeartHighlight,
  type NightRecord,
} from '../../data/biometrics';
import { HrvRhrCanvas, type HeartFocusMetric } from '../charts/HrvRhrCanvas';
import { Button } from '../ui/Button';
import { SegmentedTabs, type SegmentedOption } from '../ui/SegmentedTabs';
import { StatusBadge } from '../ui/StatusBadge';

type HeartRange = '7d' | '30d';

const METRIC_OPTIONS: SegmentedOption<HeartFocusMetric>[] = [
  { value: 'rhr', label: 'Resting heart' },
  { value: 'hrv', label: 'Relaxation' },
];

const RANGE_OPTIONS: SegmentedOption<HeartRange>[] = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
];

interface HeartTabProps {
  night: NightRecord;
  privacyLocked: boolean;
  onUnlockPrivacy: () => void;
  onSelectHighlight: (item: HeartHighlight) => void;
  onOpenMetricsExplainer: () => void;
}

export function HeartTab({
  night,
  privacyLocked,
  onUnlockPrivacy,
  onSelectHighlight,
  onOpenMetricsExplainer,
}: HeartTabProps) {
  const [metric, setMetric] = useState<HeartFocusMetric>('rhr');
  const [range, setRange] = useState<HeartRange>(night.id === '30d' ? '30d' : '7d');

  useEffect(() => {
    if (night.id === '30d') setRange('30d');
    else if (night.id === '7d') setRange('7d');
  }, [night.id]);

  const series = range === '7d' ? HEART_TREND_7D : HEART_TREND_30D;

  const takeawayHeadline =
    metric === 'rhr'
      ? range === '7d'
        ? 'Overnight heart rate stayed calm'
        : 'Resting heart held steady this month'
      : range === '7d'
        ? 'Nervous system stayed well recovered'
        : 'Relaxation trend improved steadily';

  const takeawayNote =
    metric === 'rhr'
      ? `${night.summaryDurationLabel}: ${night.rhrBpm} bpm · ${night.heartCalmLabel}`
      : `${night.summaryDurationLabel}: ${night.relaxLevelLabel} (${night.hrvMs} ms)`;

  return (
    <div className="space-y-3.5">
      {/* Story-First Single-Metric Heart & Relaxation Card */}
      <section
        aria-label="Resting heart and relaxation trend"
        className="rounded-2xl bg-elevated border border-line specular-top p-4 space-y-3.5"
      >
        <div className="space-y-1">
          <h1 className="font-display text-[17px] font-semibold leading-[1.3] tracking-[-0.015em] text-ink [text-wrap:balance]">
            {privacyLocked ? 'Resting heart & relaxation' : takeawayHeadline}
          </h1>
          <p className="text-[12.5px] leading-[1.4] text-ink-3">
            {privacyLocked ? 'Detailed values are hidden' : takeawayNote}
          </p>
        </div>

        {/* Clean Primary Metric Switcher */}
        <SegmentedTabs
          value={metric}
          options={METRIC_OPTIONS}
          onChange={setMetric}
          ariaLabel="Choose metric to view"
          className="w-full"
        />

        {/* Time Window Row */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-ink-3 leading-[1.4]">
            Time window
          </span>
          <SegmentedTabs
            value={range}
            options={RANGE_OPTIONS}
            onChange={setRange}
            ariaLabel="Chart time window"
            className="w-[184px] shrink-0"
          />
        </div>

        {privacyLocked ? (
          <div className="rounded-xl bg-surface border border-line p-4 flex flex-col items-center text-center gap-2.5">
            <Lock className="h-5 w-5 text-ink-3" strokeWidth={1.45} aria-hidden="true" />
            <p className="text-[13px] leading-[1.45] text-ink-2">
              Heart trend chart is hidden in privacy mode.
            </p>
            <Button variant="secondary" compact onClick={onUnlockPrivacy}>
              Show chart
            </Button>
          </div>
        ) : (
          <HrvRhrCanvas points={series} metric={metric} privacyLocked={privacyLocked} />
        )}

        {/* Plain-Language Explainer Trigger */}
        <button
          type="button"
          onClick={onOpenMetricsExplainer}
          className="flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl bg-surface border border-line px-3.5 py-2 text-left hover:bg-hover active:scale-[0.99] transition-[transform,background-color] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
        >
          <span className="inline-flex items-center gap-2 text-[13px] font-medium leading-[1.4] text-ink-2">
            <HelpCircle className="h-4 w-4 text-accent shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>Plain guide to RHR, HRV &amp; SpO2</span>
          </span>
          <ChevronRight className="h-4 w-4 text-ink-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </section>

      {/* Recent Highlights — Strictly Capped at 3 Scannable Human Cues per Card */}
      <section aria-label="Recent heart highlights" className="space-y-2.5">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
            Recent highlights
          </h2>
          <span className="text-[12px] tabular-nums text-ink-3">
            {HEART_HIGHLIGHTS.length} notes
          </span>
        </div>

        <div className="space-y-2">
          {HEART_HIGHLIGHTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectHighlight(item)}
              className="w-full rounded-2xl bg-surface border border-line specular-top-subtle p-3.5 text-left hover:bg-elevated active:scale-[0.99] transition-[transform,background-color,border-color] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
            >
              {/* Cue 1: What happened */}
              <div className="flex items-start justify-between gap-2.5">
                <p className="text-[14px] font-medium leading-[1.4] text-ink">
                  {item.title}
                </p>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-ink-3 mt-0.5"
                  strokeWidth={1.45}
                  aria-hidden="true"
                />
              </div>

              {/* Cue 2 (Calm Status) + Cue 3 (When) */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <StatusBadge tone={item.tone} label={item.statusLabel} dot />
                <span className="text-[12px] tabular-nums text-ink-3 leading-[1.4]">
                  {item.whenLabel}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
