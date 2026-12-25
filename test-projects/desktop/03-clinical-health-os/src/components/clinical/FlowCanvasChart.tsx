import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SHIFT_CONFIG, WAIT_SLA_MINUTES } from '../../data/patients';
import { ClinicShift, PatientRecord } from '../../types/clinical';

interface FlowCanvasChartProps {
  patients: PatientRecord[];
  shift: ClinicShift;
}

interface HourBucket {
  hour: number;
  label: string;
  count: number;
  avgWait: number;
  criticalCount: number;
}

const CHART_PAD = { top: 18, right: 32, bottom: 28, left: 36 };

export const FlowCanvasChart: React.FC<FlowCanvasChartProps> = ({ patients, shift }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 360, height: 176 });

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

  // Dynamic declarative takeaway headline (Story-First Chart)
  const takeawayHeadline = useMemo(() => {
    const active = buckets.filter((b) => b.count > 0);
    if (active.length === 0) {
      return `Chưa ghi nhận lượt tiếp nhận trong ${shiftCfg.shortLabel.toLowerCase()}`;
    }
    const peakVolume = active.reduce((best, cur) => (cur.count > best.count ? cur : best), active[0]);
    const worstWait = active.reduce((best, cur) => (cur.avgWait > best.avgWait ? cur : best), active[0]);
    if (worstWait.avgWait > WAIT_SLA_MINUTES) {
      return `Cao điểm ${peakVolume.label} (${peakVolume.count} ca) — chờ TB vượt mốc ${WAIT_SLA_MINUTES}p lúc ${worstWait.label}`;
    }
    return `Cao điểm ${peakVolume.label} (${peakVolume.count} ca) — toàn ca giữ chờ TB dưới mốc ${WAIT_SLA_MINUTES}p`;
  }, [buckets, shiftCfg.shortLabel]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        setSize({ width: Math.floor(rect.width), height: 176 });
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

    const dpr = window.devicePixelRatio || 1;
    const { width, height } = size;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = CHART_PAD;
    const plotW = Math.max(40, width - pad.left - pad.right);
    const plotH = Math.max(40, height - pad.top - pad.bottom);

    ctx.clearRect(0, 0, width, height);

    const maxWait = Math.max(28, ...buckets.map((b) => b.avgWait + 4));
    const maxCount = Math.max(4, ...buckets.map((b) => b.count));

    const yForWait = (mins: number) => pad.top + plotH * (1 - mins / maxWait);
    const slaY = Math.round(yForWait(WAIT_SLA_MINUTES)) + 0.5;
    const baseY = Math.round(pad.top + plotH) + 0.5;

    // Soft target band below SLA (within 15p target)
    ctx.fillStyle = 'rgba(15, 110, 101, 0.045)';
    ctx.fillRect(pad.left, slaY, plotW, baseY - slaY);

    // Minimal baseline axis (zero dense gridline clutter)
    ctx.strokeStyle = 'rgba(17, 24, 22, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, baseY);
    ctx.lineTo(width - pad.right, baseY);
    ctx.stroke();

    // Minimal Y-axis bounds (0p, SLA 15p, max)
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#52635F';
    ctx.fillText('0p', pad.left - 7, baseY);
    ctx.fillText(`${Math.round(maxWait)}p`, pad.left - 7, pad.top + 2);

    ctx.fillStyle = '#8A3B06';
    ctx.fillText(`${WAIT_SLA_MINUTES}p`, pad.left - 7, slaY);

    const slotW = plotW / buckets.length;
    const barW = Math.min(26, slotW * 0.4);

    // Draw arrival volume bars + hover highlight
    buckets.forEach((b, i) => {
      const cx = pad.left + slotW * i + slotW / 2;
      if (hoverIdx === i) {
        ctx.fillStyle = 'rgba(15, 110, 101, 0.08)';
        ctx.fillRect(pad.left + slotW * i, pad.top, slotW, plotH);
      }

      const barH = b.count === 0 ? 0 : (b.count / maxCount) * (plotH * 0.78);
      if (barH > 0) {
        const bx = Math.round(cx - barW / 2);
        const by = Math.round(pad.top + plotH - barH);
        ctx.fillStyle = hoverIdx === i ? '#B8D5CE' : '#D7E4E0';
        ctx.fillRect(bx, by, barW, Math.max(3, barH));
      }

      // X-axis tick labels
      ctx.fillStyle = hoverIdx === i ? '#131A18' : '#52635F';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(b.label, cx, pad.top + plotH + 9);
    });

    // Single unobstructed dashed SLA reference line (15p)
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
    ctx.lineJoin = 'miter';
    ctx.stroke();

    // Data nodes colored by clinical SLA status
    buckets.forEach((b, i) => {
      const cx = pad.left + slotW * i + slotW / 2;
      const cy = yForWait(b.avgWait);

      if (hoverIdx === i) {
        ctx.strokeStyle = 'rgba(15, 110, 101, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, pad.top);
        ctx.lineTo(cx, pad.top + plotH);
        ctx.stroke();
      }

      const overSla = b.avgWait > WAIT_SLA_MINUTES;
      ctx.fillStyle = '#FAFBFB';
      ctx.strokeStyle =
        b.criticalCount > 0 ? '#C5281C' : overSla ? '#C2560A' : '#0F6E65';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, hoverIdx === i ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }, [buckets, hoverIdx, size]);

  const updateHoverFromClientX = (clientX: number, rect: DOMRect) => {
    const x = clientX - rect.left;
    const plotW = Math.max(40, size.width - CHART_PAD.left - CHART_PAD.right);
    const relX = x - CHART_PAD.left;
    if (relX < 0 || relX > plotW) {
      setHoverIdx(null);
      return;
    }
    const idx = Math.min(buckets.length - 1, Math.floor((relX / plotW) * buckets.length));
    setHoverIdx(idx);
  };

  const activeBucket = hoverIdx !== null ? buckets[hoverIdx] : null;

  return (
    <div className="rounded-[10px] border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="min-w-0">
          <h3 className="text-[13px] font-semibold leading-[1.4] text-ink-primary">
            {takeawayHeadline}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[2px] bg-[#D7E4E0]" aria-hidden="true" />
              Lượt tiếp nhận
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-clinical" aria-hidden="true" />
              Chờ TB
            </span>
            <span className="inline-flex items-center gap-1.5 text-status-warnInk font-medium">
              <span
                className="h-0 w-3 border-t border-dashed border-status-warnDot"
                aria-hidden="true"
              />
              Mốc SLA {WAIT_SLA_MINUTES}p
            </span>
          </div>
        </div>
      </div>

      <div className="mb-1.5 flex items-center justify-between text-[11px] min-h-[20px]">
        {activeBucket ? (
          <div className="flex flex-wrap items-center gap-2 tabular-mono text-ink-primary">
            <span className="font-semibold">
              {activeBucket.label} · {activeBucket.count} BN
            </span>
            <span
              className={
                activeBucket.avgWait > WAIT_SLA_MINUTES
                  ? 'text-status-warnInk font-medium'
                  : 'text-clinical-ink font-medium'
              }
            >
              Chờ TB {activeBucket.avgWait}p (
              {activeBucket.avgWait > WAIT_SLA_MINUTES
                ? `+${activeBucket.avgWait - WAIT_SLA_MINUTES}p`
                : 'Đạt chuẩn'}
              )
            </span>
          </div>
        ) : (
          <span className="text-ink-muted">Di chuột hoặc chạm khung giờ để xem chi tiết</span>
        )}
        <span className="tabular-mono text-ink-muted shrink-0">{shiftCfg.rangeLabel}</span>
      </div>

      <div ref={wrapRef} className="relative w-full">
        <canvas
          ref={canvasRef}
          style={{ width: `${size.width}px`, height: `${size.height}px` }}
          onPointerMove={(e) => updateHoverFromClientX(e.clientX, e.currentTarget.getBoundingClientRect())}
          onClick={(e) => updateHoverFromClientX(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={() => setHoverIdx(null)}
          aria-label={takeawayHeadline}
          className="block w-full cursor-crosshair"
        />
      </div>
    </div>
  );
};
