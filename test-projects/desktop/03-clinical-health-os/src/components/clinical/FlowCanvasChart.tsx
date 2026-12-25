import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PatientRecord } from '../../types/clinical';

interface FlowCanvasChartProps {
  patients: PatientRecord[];
  title?: string;
}

interface HourBucket {
  hour: number;
  label: string;
  count: number;
  avgWait: number;
  criticalCount: number;
}

const HOURS = [7, 8, 9, 10, 11];
const CHART_PAD = { top: 16, right: 28, bottom: 28, left: 36 };

export const FlowCanvasChart: React.FC<FlowCanvasChartProps> = ({
  patients,
  title = 'Lưu lượng & Thời gian chờ theo giờ',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 360, height: 184 });

  const buckets = useMemo<HourBucket[]>(() => {
    return HOURS.map((hour) => {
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
  }, [patients]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        setSize({ width: Math.floor(rect.width), height: 184 });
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

    const maxWait = Math.max(30, ...buckets.map((b) => b.avgWait));
    const maxCount = Math.max(5, ...buckets.map((b) => b.count));

    // Horizontal 1px hairlines
    ctx.strokeStyle = 'rgba(17, 24, 22, 0.09)';
    ctx.lineWidth = 1;
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#52635F';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= 3; i += 1) {
      const ratio = i / 3;
      const y = Math.round(pad.top + plotH * (1 - ratio)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();

      const tickVal = Math.round(maxWait * ratio);
      ctx.fillText(`${tickVal}p`, pad.left - 6, y);
    }

    const slotW = plotW / buckets.length;
    const barW = Math.min(28, slotW * 0.42);

    // Draw arrival volume bars + hover band
    buckets.forEach((b, i) => {
      const cx = pad.left + slotW * i + slotW / 2;
      if (hoverIdx === i) {
        ctx.fillStyle = 'rgba(15, 110, 101, 0.07)';
        ctx.fillRect(pad.left + slotW * i, pad.top, slotW, plotH);
      }

      const barH = (b.count / maxCount) * (plotH * 0.86);
      const bx = Math.round(cx - barW / 2);
      const by = Math.round(pad.top + plotH - barH);
      ctx.fillStyle = hoverIdx === i ? '#B8D5CE' : '#D5E2DE';
      ctx.fillRect(bx, by, barW, Math.max(2, barH));

      // X-axis labels
      ctx.fillStyle = hoverIdx === i ? '#131A18' : '#52635F';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(b.label, cx, pad.top + plotH + 9);
    });

    // Draw wait-time polyline
    ctx.beginPath();
    buckets.forEach((b, i) => {
      const cx = pad.left + slotW * i + slotW / 2;
      const cy = pad.top + plotH * (1 - b.avgWait / maxWait);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.strokeStyle = '#0F6E65';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'miter';
    ctx.stroke();

    // Draw data nodes
    buckets.forEach((b, i) => {
      const cx = pad.left + slotW * i + slotW / 2;
      const cy = pad.top + plotH * (1 - b.avgWait / maxWait);

      if (hoverIdx === i) {
        ctx.strokeStyle = 'rgba(15, 110, 101, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, pad.top);
        ctx.lineTo(cx, pad.top + plotH);
        ctx.stroke();
      }

      ctx.fillStyle = '#FAFBFB';
      ctx.strokeStyle = b.criticalCount > 0 ? '#C5281C' : '#0F6E65';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, hoverIdx === i ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }, [buckets, hoverIdx, size]);

  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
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
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <h3 className="text-[13px] font-semibold leading-[1.4] text-ink-primary">{title}</h3>
          <div className="mt-1 flex items-center gap-3 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[2px] bg-[#D5E2DE]" aria-hidden="true" />
              Lượt tiếp nhận
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-clinical" aria-hidden="true" />
              Chờ TB (phút)
            </span>
          </div>
        </div>
        {activeBucket ? (
          <div className="rounded-[6px] border border-line bg-canvas px-2 py-1 text-right tabular-mono text-[11px] leading-[1.4] text-ink-primary">
            <div className="font-semibold">
              {activeBucket.label} · {activeBucket.count} BN
            </div>
            <div className="text-clinical-ink">Chờ TB {activeBucket.avgWait} phút</div>
          </div>
        ) : (
          <span className="tabular-mono text-[11px] text-ink-muted">07:00–11:59</span>
        )}
      </div>

      <div ref={wrapRef} className="relative w-full">
        <canvas
          ref={canvasRef}
          style={{ width: `${size.width}px`, height: `${size.height}px` }}
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setHoverIdx(null)}
          aria-label="Biểu đồ lưu lượng tiếp nhận và thời gian chờ trung bình theo giờ"
          className="block w-full cursor-crosshair"
        />
      </div>
    </div>
  );
};
