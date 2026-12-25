import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EVN_TIER_META, formatVnd } from '../data/smartHomeData';
import type { HourlyEnergyPoint } from '../types';

interface EnergyChartCanvasProps {
  data: HourlyEnergyPoint[];
  liveKw: number;
}

const PAD_LEFT = 12;
const PAD_RIGHT = 30;
const PAD_TOP = 26;
const PAD_BOTTOM = 26;

export const EnergyChartCanvas: React.FC<EnergyChartCanvasProps> = ({
  data,
  liveKw,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedHour, setSelectedHour] = useState<number>(19);
  const [size, setSize] = useState({ width: 340, height: 184 });

  // Merge live load smoothly into the active evening hour (20:00)
  const mergedData = useMemo(() => {
    return data.map((pt) => {
      const kwh =
        pt.hour === 20 ? Number(Math.max(0.15, liveKw).toFixed(2)) : pt.kwh;
      return {
        ...pt,
        kwh,
        costVnd: Math.round(kwh * pt.rateVnd),
      };
    });
  }, [data, liveKw]);

  const { avgCostVnd, peakPoint, takeawayHeadline } = useMemo(() => {
    const total = mergedData.reduce((acc, p) => acc + p.costVnd, 0);
    const avg = mergedData.length > 0 ? total / mergedData.length : 0;
    const peak = mergedData.reduce(
      (best, cur) => (cur.costVnd > best.costVnd ? cur : best),
      mergedData[0]
    );
    const headline =
      peak && peak.costVnd >= 5000
        ? `Tốn tiền nhất lúc ${peak.hour}h–${peak.hour + 1}h vì trùng giờ điện đắt`
        : `Tiền điện cả ngày nhẹ đều, cao nhất lúc ${peak?.hour ?? 19}h`;
    return { avgCostVnd: avg, peakPoint: peak, takeawayHeadline: headline };
  }, [mergedData]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        setSize({ width: Math.floor(rect.width), height: 184 });
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mergedData.length === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const { width, height } = size;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const plotW = Math.max(120, width - PAD_LEFT - PAD_RIGHT);
    const plotH = Math.max(70, height - PAD_TOP - PAD_BOTTOM);
    const maxCost =
      Math.max(2500, ...mergedData.map((d) => d.costVnd), avgCostVnd * 1.4) *
      1.15;

    // Clean baseline only (zero horizontal gridline clutter)
    const baseY = Math.round(PAD_TOP + plotH) + 0.5;
    ctx.strokeStyle = 'rgba(27, 25, 23, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, baseY);
    ctx.lineTo(PAD_LEFT + plotW, baseY);
    ctx.stroke();

    const stepX = plotW / mergedData.length;
    const barW = Math.max(6, Math.min(11, stepX * 0.64));

    // Selected column gentle highlight band
    if (selectedHour >= 0 && selectedHour < mergedData.length) {
      ctx.fillStyle = 'rgba(30, 94, 82, 0.08)';
      ctx.fillRect(
        PAD_LEFT + selectedHour * stepX,
        PAD_TOP,
        stepX,
        plotH
      );
    }

    // Bars (single human metric: VND cost per hour)
    mergedData.forEach((pt, idx) => {
      const cx = PAD_LEFT + idx * stepX + stepX / 2;
      const barH = Math.max(3, (pt.costVnd / maxCost) * plotH);
      const x = cx - barW / 2;
      const y = PAD_TOP + plotH - barH;
      const isSelected = idx === selectedHour;

      ctx.fillStyle =
        pt.tier === 'peak'
          ? EVN_TIER_META.peak.color
          : pt.tier === 'offpeak'
            ? EVN_TIER_META.offpeak.color
            : EVN_TIER_META.normal.color;
      ctx.globalAlpha = isSelected ? 1 : 0.72;

      const r = Math.min(3.5, barW / 2, barH / 2);
      ctx.beginPath();
      ctx.moveTo(x, y + barH);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, y + barH);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      if (isSelected) {
        ctx.fillStyle = '#1B1917';
        ctx.beginPath();
        ctx.arc(cx, Math.max(PAD_TOP + 3, y - 6), 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Single Reference Anchor: Average Hourly Cost Line (1-second high vs normal judgment)
    const avgY =
      Math.round(PAD_TOP + plotH - (avgCostVnd / maxCost) * plotH) + 0.5;
    ctx.strokeStyle = 'rgba(27, 25, 23, 0.52)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, avgY);
    ctx.lineTo(PAD_LEFT + plotW, avgY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Calm inline label sitting cleanly above the single reference line
    ctx.font = '600 10.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillStyle = '#4A453E';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `Trung bình ~${formatVnd(avgCostVnd)}/giờ`,
      PAD_LEFT + 2,
      Math.max(14, avgY - 4)
    );

    // Clean human X-axis hour markers
    const xTicks = [0, 6, 12, 18, 23];
    ctx.fillStyle = '#635C53';
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'top';
    xTicks.forEach((hr) => {
      const cx = PAD_LEFT + hr * stepX + stepX / 2;
      ctx.textAlign = hr === 0 ? 'left' : 'center';
      ctx.fillText(
        `${hr}h`,
        hr === 0 ? PAD_LEFT : cx,
        PAD_TOP + plotH + 8
      );
    });
  }, [mergedData, avgCostVnd, selectedHour, size]);

  const pickHourFromClientX = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const relX = clientX - rect.left - PAD_LEFT;
      const plotW = Math.max(120, rect.width - PAD_LEFT - PAD_RIGHT);
      const ratio = Math.max(0, Math.min(0.999, relX / plotW));
      const idx = Math.floor(ratio * mergedData.length);
      setSelectedHour(idx);
    },
    [mergedData.length]
  );

  const inspected = mergedData[selectedHour] ?? peakPoint ?? mergedData[0];
  const nextHourLabel = `${String((inspected.hour + 1) % 24).padStart(2, '0')}:00`;

  return (
    <section
      aria-label="Tiền điện theo từng giờ hôm nay"
      className="space-y-3 rounded-2xl border border-line bg-elevated p-4"
    >
      {/* Declarative Takeaway Headline */}
      <div className="space-y-1">
        <h2 className="t-card-title text-[15px] font-semibold leading-[1.38] text-ink">
          {takeawayHeadline}
        </h2>
        <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
          Chạm vào cột để xem tiền điện từng khung giờ
        </p>
      </div>

      {/* Inline Tapped-Hour Readout (Zero Overlapping Tooltips) */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-surface/80 px-3 py-2">
        <div>
          <p className="font-mono text-[12px] font-medium leading-[1.4] tabular-nums text-ink-2">
            {inspected.label} – {nextHourLabel}
          </p>
          <p className="font-mono text-[15px] font-semibold leading-[1.35] tabular-nums text-ink">
            Khoảng {formatVnd(inspected.costVnd)}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold leading-[1.4] ${
            inspected.tier === 'peak'
              ? 'bg-status-warn-bg text-status-warn-ink'
              : 'bg-elevated text-ink-2 border border-line'
          }`}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: EVN_TIER_META[inspected.tier].color }}
            aria-hidden="true"
          />
          {EVN_TIER_META[inspected.tier].label}
        </span>
      </div>

      {/* HiDPI Single-Reference Interactive Chart */}
      <div ref={containerRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Biểu đồ tiền điện theo giờ, khung ${inspected.label} khoảng ${formatVnd(inspected.costVnd)}`}
          onPointerDown={(e) => pickHourFromClientX(e.clientX)}
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse' || e.buttons === 1) {
              pickHourFromClientX(e.clientX);
            }
          }}
          className="block w-full cursor-pointer touch-pan-y"
        />
      </div>

      {/* Quiet 2-Cue Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-[12px] leading-[1.4] text-ink-2">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: EVN_TIER_META.normal.color }}
              aria-hidden="true"
            />
            Giờ thường
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: EVN_TIER_META.peak.color }}
              aria-hidden="true"
            />
            Giờ điện đắt
          </span>
        </div>
        <span className="text-[11.5px] text-ink-3">Đường đứt: Trung bình</span>
      </div>
    </section>
  );
};
