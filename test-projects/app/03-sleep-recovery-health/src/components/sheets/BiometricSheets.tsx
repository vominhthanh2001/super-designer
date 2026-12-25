import { useEffect, useRef, useState } from 'react';
import { Check, Save } from 'lucide-react';
import {
  formatDuration,
  type HeartHighlight,
  type NightRecord,
  type PeriodId,
} from '../../data/biometrics';
import { Button, type ButtonActionState } from '../ui/Button';
import { CopyableValue } from '../ui/CopyableValue';
import { OverlaySurface } from '../ui/OverlaySurface';
import { StatusBadge } from '../ui/StatusBadge';
import { useRetainedValue } from '../ui/useRetainedValue';

interface NightPickerSheetProps {
  open: boolean;
  nights: NightRecord[];
  selectedNightId: PeriodId;
  privacyLocked: boolean;
  onSelect: (periodId: PeriodId) => void;
  onClose: () => void;
}

export function NightPickerSheet({
  open,
  nights,
  selectedNightId,
  privacyLocked,
  onSelect,
  onClose,
}: NightPickerSheetProps) {
  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Time window"
      subtitle="Switch between last night and rolling trends"
    >
      <div className="space-y-2">
        {nights.map((item) => {
          const active = item.id === selectedNightId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onClose();
              }}
              className={[
                'flex w-full min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left',
                'transition-[background-color,border-color,transform] duration-150 active:scale-[0.99] touch-manipulation',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
                active
                  ? 'bg-elevated border-accent-line specular-top-subtle'
                  : 'bg-canvas border-line hover:bg-elevated/70',
              ].join(' ')}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-semibold leading-[1.4] text-ink">
                    {item.selectorLabel}
                  </span>
                  <span className="text-[12px] text-ink-3 leading-[1.4]">
                    {item.selectorMeta}
                  </span>
                  {active && (
                    <Check
                      className="h-4 w-4 text-accent shrink-0"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="mt-0.5 text-[12.5px] leading-[1.4] text-ink-2 truncate">
                  {item.verdictHeadline}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-[13px] font-semibold tabular-nums text-ink">
                  {privacyLocked ? '••h ••m' : formatDuration(item.sleepDurationMin)}
                </p>
                <p className="text-[11.5px] leading-[1.4] text-ink-3">
                  {item.sleepDurationVerdict}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </OverlaySurface>
  );
}

interface MetricsExplainerSheetProps {
  night: NightRecord | null;
  privacyLocked: boolean;
  onUnlockPrivacy: () => void;
  onClose: () => void;
}

export function MetricsExplainerSheet({
  night,
  privacyLocked,
  onUnlockPrivacy,
  onClose,
}: MetricsExplainerSheetProps) {
  const displayNight = useRetainedValue(night);

  return (
    <OverlaySurface
      open={Boolean(night)}
      onClose={onClose}
      title="Detailed biometrics & plain guide"
      subtitle={
        displayNight
          ? `${displayNight.dateFull} · Recovery ${privacyLocked ? '••' : displayNight.readinessScore}/100`
          : undefined
      }
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Got it
        </Button>
      }
    >
      {displayNight && (
        <div className="space-y-3">
          {privacyLocked && (
            <div className="rounded-xl bg-elevated border border-line-strong p-3 flex items-center justify-between gap-2">
              <span className="text-[12.5px] leading-[1.45] text-ink-2">
                Detailed metrics are hidden in privacy mode.
              </span>
              <Button variant="ghost" compact onClick={onUnlockPrivacy}>
                Show
              </Button>
            </div>
          )}

          {displayNight.metricDetails.map((metric) => (
            <div
              key={metric.id}
              className="rounded-2xl bg-canvas border border-line p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold leading-[1.4] text-ink">
                    {metric.humanLabel}
                  </p>
                  <p className="text-[12px] leading-[1.4] text-ink-3 mt-0.5">
                    {metric.comparisonText}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`font-mono text-[13.5px] font-semibold tabular-nums ${
                      metric.inRange ? 'text-sage' : 'text-accent'
                    }`}
                  >
                    {privacyLocked ? '••' : metric.valueText}
                  </p>
                  <p className="font-mono text-[11px] text-ink-3 leading-[1.4]">
                    {metric.technicalTag}
                  </p>
                </div>
              </div>

              <div className="ml-1.5 pl-3 border-l border-line-strong pt-0.5">
                <p className="text-[11.5px] font-medium text-ink-3 leading-[1.4]">
                  What this means
                </p>
                <p className="mt-0.5 text-[12.5px] leading-[1.52] text-ink-2">
                  {metric.whyItMatters}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </OverlaySurface>
  );
}

interface JournalSheetProps {
  night: NightRecord | null;
  draft: string;
  onDraftChange: (value: string) => void;
  onSave: (nightId: PeriodId, value: string) => void;
  onClose: () => void;
  offlineOrDisconnected: boolean;
}

const QUICK_TAGS = ['Screens off early', 'Evening walk', 'Late caffeine', 'Hard workout'];

export function JournalSheet({
  night,
  draft,
  onDraftChange,
  onSave,
  onClose,
  offlineOrDisconnected,
}: JournalSheetProps) {
  const displayNight = useRetainedValue(night);
  const [saveState, setSaveState] = useState<ButtonActionState>('idle');
  const timerA = useRef<number | null>(null);
  const timerB = useRef<number | null>(null);

  useEffect(() => {
    if (night) setSaveState('idle');
    return () => {
      if (timerA.current) window.clearTimeout(timerA.current);
      if (timerB.current) window.clearTimeout(timerB.current);
    };
  }, [night]);

  const handleSave = () => {
    if (!displayNight || saveState === 'loading') return;
    setSaveState('loading');
    timerA.current = window.setTimeout(() => {
      onSave(displayNight.id, draft);
      setSaveState('success');
      timerB.current = window.setTimeout(() => {
        onClose();
      }, 650);
    }, 360);
  };

  const appendTag = (tag: string) => {
    const next = draft.trim() ? `${draft.trim()} · ${tag}` : tag;
    onDraftChange(next);
  };

  return (
    <OverlaySurface
      open={Boolean(night)}
      onClose={onClose}
      title={displayNight ? `Note · ${displayNight.shortDate}` : 'Sleep note'}
      subtitle={displayNight ? `${displayNight.bedtimeLabel} → ${displayNight.waketimeLabel}` : undefined}
      footer={
        <div className="flex items-center gap-2.5">
          <Button variant="ghost" onClick={onClose} className="flex-1">
            Close
          </Button>
          <Button
            variant="primary"
            actionState={saveState}
            icon={<Save className="h-4 w-4" strokeWidth={1.6} />}
            onClick={handleSave}
            className="flex-[1.5]"
          >
            {saveState === 'loading'
              ? 'Saving…'
              : saveState === 'success'
                ? 'Saved'
                : 'Save note'}
          </Button>
        </div>
      }
    >
      {displayNight && (
        <div className="space-y-3.5">
          {offlineOrDisconnected && (
            <div className="rounded-xl bg-accent/10 border border-accent-line px-3 py-2 text-[12.5px] leading-[1.45] text-accent">
              Offline right now — your note stays safely saved on this device.
            </div>
          )}

          <div>
            <label
              htmlFor="sleep-journal-input"
              className="block text-[12.5px] font-medium text-ink-2 mb-1.5 leading-[1.4]"
            >
              How did you feel waking up today?
            </label>
            <textarea
              id="sleep-journal-input"
              rows={4}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              placeholder="e.g., slept straight through, woke up clear-headed..."
              className="w-full rounded-xl bg-canvas border border-line-strong px-3.5 py-2.5 text-base leading-[1.5] text-ink placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-accent/70 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-[12px] text-ink-3 leading-[1.4]">Quick evening tags</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => appendTag(tag)}
                  className="min-h-[44px] rounded-xl bg-elevated border border-line px-3 py-1.5 text-[12.5px] leading-[1.4] text-ink-2 hover:bg-hover hover:text-ink active:scale-[0.98] transition-colors touch-manipulation"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
}

interface HighlightDetailSheetProps {
  highlight: HeartHighlight | null;
  privacyLocked: boolean;
  onClose: () => void;
}

export function HighlightDetailSheet({
  highlight,
  privacyLocked,
  onClose,
}: HighlightDetailSheetProps) {
  const displayItem = useRetainedValue(highlight);

  return (
    <OverlaySurface
      open={Boolean(highlight)}
      onClose={onClose}
      title="Highlight details"
      subtitle={displayItem?.whenLabel}
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Got it
        </Button>
      }
    >
      {displayItem && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2.5">
            <h3 className="text-[15px] font-semibold leading-[1.4] text-ink">
              {displayItem.title}
            </h3>
            <StatusBadge
              tone={displayItem.tone}
              label={displayItem.statusLabel}
              dot
            />
          </div>

          <p className="text-[13.5px] leading-[1.55] text-ink-2">
            {displayItem.plainSummary}
          </p>

          <div className="rounded-xl bg-canvas border border-line p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="text-ink-3">Measured</span>
              <span className="font-mono font-medium tabular-nums text-ink">
                {privacyLocked ? 'Hidden' : displayItem.metricSummary}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="text-ink-3">Vs. baseline</span>
              <span className="text-[12.5px] font-medium text-accent text-right">
                {privacyLocked ? '••' : displayItem.baselineComparison}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[12.5px] pt-1 border-t border-line">
              <span className="text-ink-3">Clinician reference</span>
              <CopyableValue value={displayItem.code} label="clinician reference code" />
            </div>
          </div>

          <div className="ml-2 pl-3.5 border-l border-line-strong space-y-3 text-[13px] leading-[1.55]">
            <div>
              <p className="text-[11.5px] font-medium uppercase tracking-[0.05em] text-ink-3">
                Why it happened
              </p>
              <p className="mt-1 text-ink-2">{displayItem.whyItHappened}</p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium uppercase tracking-[0.05em] text-ink-3">
                Gentle next step
              </p>
              <p className="mt-1 text-ink">{displayItem.nextStep}</p>
            </div>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
}
