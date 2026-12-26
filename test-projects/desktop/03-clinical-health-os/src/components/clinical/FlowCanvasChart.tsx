import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { SHIFT_CONFIG, WAIT_SLA_MINUTES } from '../../data/patients';
import { ClinicShift, PatientRecord } from '../../types/clinical';

interface FlowCanvasChartProps {
  patients: PatientRecord[];
  shift: ClinicShift;
  selectedHour?: number | null;
  onSelectHour?: (hour: number | null) => void;
  filterContextLabel?: string;
}

interface HourBucket {
  hour: number;
  label: string;
  count: number;
  avgWait: number;
  criticalCount: number;
}

const CHART_HEIGHT = 196;
const CHART_PAD = { top: 20, right: 20, bottom: 38, left: 40 };

export const FlowCanvasChart: React.FC<FlowCanvasChartProps> = ({
  patients,
  shift,
  selectedHour = null,
  onSelectHour,
  filterContextLabel = 'queue',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 360, height: CHART_HEIGHT });

  const shiftCfg = SHIFT_CONFIG[shift];

  const buckets = useMemo<HourBucket[]>(() => {
    return shiftCfg.hours.map((hour) => {
      const group = patients.filter((p) => p.arrivalHour === hour);
      const count = group.length;
      const avgWait =
        count === 0
          ? 0
          : Math.round(group.reduce((sum, p) => sum + p.waitMinutes, 0) / count);
      const criticalCount = group.filter((p) => p.status === 'critical').length;
      return {
        hour,
        label: `${String(hour).padStart(2, '0')}:00`,
        count,
        avgWait,
        criticalCount,
      };
    });
  }, [patients, shiftCfg.hours]);

  const selectedIdx = useMemo(() => {
    if (selectedHour === null || selectedHour === undefined) return null;
    const idx = buckets.findIndex((b) => b.hour === selectedHour);
    return idx >= 0 ? idx : null;
  }, [buckets, selectedHour]);

  // Dynamic declarative takeaway headline (Story-First Chart)
  const takeawayHeadline = useMemo(() => {
    const active = buckets.filter((b) => b.count > 0);
    if (active.length === 0) {
      return `No patient arrivals logged during the ${shiftCfg.shortLabel.toLowerCase()} shift`;
    }
    const peakVolume = active.reduce((best, cur) => (cur.count > best.count ? cur : best), active[0]);
    const worstWait = active.reduce((best, cur) => (cur.avgWait > best.avgWait ? cur : best), active[0]);
    if (worstWait.avgWait > WAIT_SLA_MINUTES) {
      return `Peak at ${peakVolume.label} (${peakVolume.count} pts) — avg wait exceeded ${WAIT_SLA_MINUTES}m SLA at ${worstWait.label}`;
    }
    return `Peak at ${peakVolume.label} (${peakVolume.count} pts) — avg wait held under ${WAIT_SLA_MINUTES}m SLA`;
  }, [buckets, shiftCfg.shortLabel]);

  // Default pinned peak bucket for instant scan when idle
  const peakIdx = useMemo(() => {
    if (buckets.length === 0) return null;
    let best = 0;
    buckets.forEach((b, i) => {
      if (b.avgWait > buckets[best].avgWait) best = i;
    });
    return buckets[best].count > 0 ? best : null;
  }, [buckets]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        setSize({ width: Math.floor(rect.width), height: CHART_HEIGHT });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cap DPR <= 1.5 for Edge/HiDPI 60-144 FPS performance
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const { width, height } = size;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = CHART_PAD;
    const plotW = Math.max(40, width - pad.left - pad.right);
    const plotH = Math.max(40, height - pad.top - pad.bottom);

    ctx.clearRect(0, 0, width, height);

    const maxWait = Math.max(28, ...buckets.map((b) => b.avgWait + 4));
    const maxCount = Math.max(4, ...buckets.map((b) => b.count));

    const yForWait = (mins: number) => pad.top + plotH * (1 - mins / maxWait);
    const topY = Math.round(pad.top) + 0.5;
    const slaY = Math.round(yForWait(WAIT_SLA_MINUTES)) + 0.5;
    const baseY = Math.round(pad.top + plotH) + 0.5;

    // Soft target band below 15m SLA
    ctx.fillStyle = 'rgba(15, 110, 101, 0.045)';
    ctx.fillRect(pad.left, slaY, plotW, baseY - slaY);

    // Subtle upper hairline frame
    ctx.strokeStyle = 'rgba(17, 24, 22, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, topY);
    ctx.lineTo(width - pad.right, topY);
    ctx.stroke();

    // Crisp baseline hairline axis
    ctx.strokeStyle = 'rgba(17, 24, 22, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, baseY);
    ctx.lineTo(width - pad.right, baseY);
    ctx.stroke();

    // Minimal Y-axis bounds (0m, 15m SLA, max)
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#52635F';
    ctx.fillText('0m', pad.left - 8, baseY);
    ctx.fillText(`${Math.round(maxWait)}m`, pad.left - 8, topY + 1);

    ctx.fillStyle = '#8A3B06';
    ctx.fillText(`${WAIT_SLA_MINUTES}m`, pad.left - 8, slaY);

    const slotW = plotW / buckets.length;
    const barW = Math.min(28, slotW * 0.44);

    // Draw arrival volume bars, baseline tick marks & hover/selected highlights
    buckets.forEach((b, i) => {
      const cx = pad.left + slotW * i + slotW / 2;
      const tickX = Math.round(cx) + 0.5;
      const isSelected = selectedIdx === i;
      const isHovered = hoverIdx === i;
      const isDimmed = selectedIdx !== null && !isSelected && !isHovered;

      if (isSelected) {
        ctx.fillStyle = 'rgba(15, 110, 101, 0.11)';
        ctx.fillRect(pad.left + slotW * i, pad.top, slotW, plotH);
      } else if (isHovered) {
        ctx.fillStyle = 'rgba(15, 110, 101, 0.07)';
        ctx.fillRect(pad.left + slotW * i, pad.top, slotW, plotH);
      }

      const barH = b.count === 0 ? 0 : (b.count / maxCount) * (plotH * 0.76);
      if (barH > 0) {
        const bx = Math.round(cx - barW / 2);
        const by = Math.round(pad.top + plotH - barH);
        const bh = Math.max(3, Math.round(barH));
        ctx.fillStyle = isSelected
          ? '#0F6E65'
          : isHovered
            ? '#B4D4CC'
            : isDimmed
              ? '#E4ECE9'
              : '#D6E4DF';
        ctx.fillRect(bx, by, Math.round(barW), bh);
        ctx.strokeStyle = isSelected
          ? '#0A524B'
          : isHovered
            ? 'rgba(15, 110, 101, 0.4)'
            : 'rgba(15, 110, 101, 0.18)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, Math.round(barW) - 1, Math.max(2, bh - 1));
      }

      // Crisp 4px baseline tick mark
      ctx.strokeStyle = isSelected || isHovered ? '#131A18' : 'rgba(17, 24, 22, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tickX, baseY);
      ctx.lineTo(tickX, baseY + 4);
      ctx.stroke();

      // X-axis tick labels with comfortable bottom clearance
      ctx.fillStyle = isSelected ? '#0A524B' : isHovered ? '#131A18' : '#52635F';
      ctx.font = isSelected
        ? '600 11px "IBM Plex Mono", monospace'
        : '500 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(b.label, cx, baseY + 10);
    });

    // Single unobstructed dashed SLA reference hairline (15m)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(194, 86, 10, 0.75)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(pad.left, slaY);
    ctx.lineTo(width - pad.right, slaY);
    ctx.stroke();
    ctx.restore();

    // Wait-time polyline
    ctx.beginPath();
    buckets.forEach((b, i) => {
      const cx = pad.left + slotW * i + slotW / 2;
      const cy = yForWait(b.avgWait);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.strokeStyle = '#0F6E65';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Data nodes colored by clinical SLA status
    buckets.forEach((b, i) => {
      const cx = pad.left + slotW * i + slotW / 2;
      const cy = yForWait(b.avgWait);
      const isSelected = selectedIdx === i;
      const isHovered = hoverIdx === i;

      if (isSelected || isHovered) {
        ctx.strokeStyle = isSelected ? 'rgba(15, 110, 101, 0.45)' : 'rgba(15, 110, 101, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.round(cx) + 0.5, pad.top);
        ctx.lineTo(Math.round(cx) + 0.5, baseY);
        ctx.stroke();
      }

      const overSla = b.avgWait > WAIT_SLA_MINUTES;
      ctx.fillStyle = isSelected ? '#0F6E65' : '#FAFBFB';
      ctx.strokeStyle =
        b.criticalCount > 0 ? '#C5281C' : overSla ? '#C2560A' : '#0F6E65';
      ctx.lineWidth = isSelected ? 2.5 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, isSelected ? 5 : isHovered ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }, [buckets, hoverIdx, selectedIdx, size]);

  const bucketIndexFromClientX = (clientX: number, rect: DOMRect): number | null => {
    const x = clientX - rect.left;
    const plotW = Math.max(40, size.width - CHART_PAD.left - CHART_PAD.right);
    const relX = x - CHART_PAD.left;
    if (relX < 0 || relX > plotW) return null;
    return Math.min(buckets.length - 1, Math.floor((relX / plotW) * buckets.length));
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const idx = bucketIndexFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
    if (idx === null) return;
    setHoverIdx(idx);
    if (onSelectHour) {
      const clickedHour = buckets[idx].hour;
      onSelectHour(selectedHour === clickedHour ? null : clickedHour);
    }
  };

  const inspectedIdx = hoverIdx ?? selectedIdx ?? peakIdx;
  const activeBucket = inspectedIdx !== null ? buckets[inspectedIdx] : null;
  const isPinnedSelected = selectedIdx !== null && hoverIdx === null;
  const isDefaultPeak = selectedIdx === null && hoverIdx === null && peakIdx !== null;

  return (
    <div className="rounded-[10px] border border-line-card bg-surface shadow-card p-4 pb-4">
      <div className="pb-3 mb-2.5 border-b border-line">
        <h3 className="text-[13px] font-semibold leading-[1.4] text-ink-primary">
          {takeawayHeadline}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-[2px] border border-clinical/25 bg-[#D6E4DF]"
              aria-hidden="true"
            />
            Arrivals
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-clinical" aria-hidden="true" />
            Avg Wait
          </span>
          <span className="inline-flex items-center gap-1.5 text-status-warnInk font-medium">
            <span
              className="h-0 w-3 border-t border-dashed border-status-warnDot"
              aria-hidden="true"
            />
            {WAIT_SLA_MINUTES}m SLA Target
          </span>
        </div>
      </div>

      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] min-h-[24px]">
        {activeBucket ? (
          <div className="flex flex-wrap items-center gap-1.5 tabular-mono text-ink-primary">
            <span className="font-semibold">
              {isPinnedSelected ? 'Filtered ' : isDefaultPeak ? 'Peak ' : ''}
              {activeBucket.label} · {activeBucket.count}{' '}
              {activeBucket.count === 1 ? 'pt' : 'pts'}
            </span>
            <span
              className={
                activeBucket.avgWait > WAIT_SLA_MINUTES
                  ? 'text-status-warnInk font-medium'
                  : 'text-clinical-ink font-medium'
              }
            >
              Avg {activeBucket.avgWait}m (
              {activeBucket.avgWait > WAIT_SLA_MINUTES
                ? `+${activeBucket.avgWait - WAIT_SLA_MINUTES}m`
                : 'On Target'}
              )
            </span>
          </div>
        ) : (
          <span className="text-ink-muted">Click an hour bar to filter {filterContextLabel}</span>
        )}

        {selectedIdx !== null && onSelectHour ? (
          <button
            type="button"
            onClick={() => onSelectHour(null)}
            className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[26px] sm:min-w-0 items-center justify-center gap-1 rounded-[5px] border border-clinical-border bg-clinical-soft px-2 py-0.5 text-[11px] font-semibold text-clinical-ink transition-colors hover:bg-clinical-soft/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
          >
            <span>Clear</span>
            <X className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : (
          <span className="tabular-mono text-ink-muted shrink-0">
            {onSelectHour ? 'Click bar to filter' : shiftCfg.rangeLabel}
          </span>
        )}
      </div>

      <div ref={wrapRef} className="relative w-full pt-0.5">
        <canvas
          ref={canvasRef}
          style={{ width: `${size.width}px`, height: `${size.height}px` }}
          onPointerMove={(e) =>
            setHoverIdx(bucketIndexFromClientX(e.clientX, e.currentTarget.getBoundingClientRect()))
          }
          onClick={handleCanvasClick}
          onPointerLeave={() => setHoverIdx(null)}
          aria-label={takeawayHeadline}
          className={`block w-full ${onSelectHour ? 'cursor-pointer' : 'cursor-crosshair'}`}
        />
      </div>
    </div>
  );
};
