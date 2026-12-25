import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatHour12,
  formatUsd,
  UTILITY_TIER_META,
} from '../data/smartHomeData';
import type { HourlyEnergyPoint } from '../types';

interface EnergyChartCanvasProps {
  data: HourlyEnergyPoint[];
  liveKw: number;
  dailyBudgetUsd: number;
}

const PAD_LEFT = 12;
const PAD_RIGHT = 24;
const PAD_TOP = 26;
const PAD_BOTTOM = 26;

export const EnergyChartCanvas: React.FC<EnergyChartCanvasProps> = ({
  data,
  liveKw,
  dailyBudgetUsd,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedHour, setSelectedHour] = useState<number>(19);
  const [size, setSize] = useState({ width: 340, height: 184 });

  // Hourly cap pace derived directly from USD daily cap ($3.00 / 24h = $0.13/hr)
  const capHourlyUsd = dailyBudgetUsd / 24;

  // Reflect live load smoothly in the active evening hour (8 PM)
  const mergedData = useMemo(() => {
    return data.map((pt) => {
      const kwh =
        pt.hour === 20
          ? Number(Math.max(0.12, liveKw * 0.55).toFixed(2))
          : pt.kwh;
      return {
        ...pt,
        kwh,
        costUsd: Number((kwh * pt.rateUsd).toFixed(2)),
      };
    });
  }, [data, liveKw]);

  const { peakPoint, takeawayHeadline } = useMemo(() => {
    const peak = mergedData.reduce(
      (best, cur) => (cur.costUsd > best.costUsd ? cur : best),
      mergedData[0]
    );
    const headline =
      peak && peak.costUsd >= capHourlyUsd * 1.4
        ? `Highest spend ${formatHour12(peak.hour)}–${formatHour12(peak.hour + 1)} during peak rate`
        : `Steady low spend today, peaking at ${formatHour12(peak?.hour ?? 19)}`;
    return { peakPoint: peak, takeawayHeadline: headline };
  }, [mergedData, capHourlyUsd]);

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
      Math.max(0.28, ...mergedData.map((d) => d.costUsd), capHourlyUsd * 1.65) *
      1.16;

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

    // Bars (single human metric: USD cost per hour)
    mergedData.forEach((pt, idx) => {
      const cx = PAD_LEFT + idx * stepX + stepX / 2;
      const barH = Math.max(3, (pt.costUsd / maxCost) * plotH);
      const x = cx - barW / 2;
      const y = PAD_TOP + plotH - barH;
      const isSelected = idx === selectedHour;

      ctx.fillStyle =
        pt.tier === 'peak'
          ? UTILITY_TIER_META.peak.color
          : pt.tier === 'offpeak'
            ? UTILITY_TIER_META.offpeak.color
            : UTILITY_TIER_META.normal.color;
      ctx.globalAlpha = isSelected ? 1 : 0.74;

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

    // Single Reference Anchor: USD Daily Cap Pace Line
    const capY =
      Math.round(PAD_TOP + plotH - (capHourlyUsd / maxCost) * plotH) + 0.5;
    ctx.strokeStyle = 'rgba(27, 25, 23, 0.52)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, capY);
    ctx.lineTo(PAD_LEFT + plotW, capY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Calm inline label sitting cleanly above the single cap reference line
    ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#4A453E';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `Daily cap pace · ${formatUsd(capHourlyUsd)}/hr`,
      PAD_LEFT + 2,
      Math.max(14, capY - 4)
    );

    // Clean human X-axis hour markers
    const xTicks: { hr: number; label: string }[] = [
      { hr: 0, label: '12a' },
      { hr: 6, label: '6a' },
      { hr: 12, label: '12p' },
      { hr: 18, label: '6p' },
      { hr: 23, label: '11p' },
    ];
    ctx.fillStyle = '#635C53';
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'top';
    xTicks.forEach(({ hr, label }) => {
      const cx = PAD_LEFT + hr * stepX + stepX / 2;
      ctx.textAlign = hr === 0 ? 'left' : 'center';
      ctx.fillText(label, hr === 0 ? PAD_LEFT : cx, PAD_TOP + plotH + 8);
    });
  }, [mergedData, capHourlyUsd, selectedHour, size]);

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
  const nextHourLabel = formatHour12(inspected.hour + 1);

  return (
    <section
      aria-label="Hourly electricity spend today"
      className="space-y-3 rounded-[20px] border border-line bg-elevated p-4 shadow-card"
    >
      {/* Declarative Takeaway Headline */}
      <div className="space-y-0.5">
        <h2 className="t-card-title text-[15px] font-semibold leading-[1.35] text-ink">
          {takeawayHeadline}
        </h2>
        <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
          Tap any bar to inspect hourly spend
        </p>
      </div>

      {/* Inline Tapped-Hour Readout (Zero Overlapping Tooltips) */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface/80 px-3 py-2">
        <div>
          <p className="font-mono text-[12px] font-medium leading-[1.4] tabular-nums text-ink-2">
            {inspected.label} – {nextHourLabel}
          </p>
          <p className="font-mono text-[15px] font-semibold leading-[1.35] tabular-nums text-ink">
            About {formatUsd(inspected.costUsd)}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold leading-[1.4] ${
            inspected.tier === 'peak'
              ? 'bg-status-warn-bg text-status-warn-ink'
              : 'border border-line bg-elevated text-ink-2'
          }`}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: UTILITY_TIER_META[inspected.tier].color }}
            aria-hidden="true"
          />
          {UTILITY_TIER_META[inspected.tier].label}
        </span>
      </div>

      {/* HiDPI Single-Reference Interactive Chart */}
      <div ref={containerRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Hourly spend chart, ${inspected.label} about ${formatUsd(inspected.costUsd)}`}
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
              style={{ backgroundColor: UTILITY_TIER_META.normal.color }}
              aria-hidden="true"
            />
            Standard
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: UTILITY_TIER_META.peak.color }}
              aria-hidden="true"
            />
            Peak rate
          </span>
        </div>
        <span className="font-mono text-[11.5px] tabular-nums text-ink-3">
          Dashed: {formatUsd(dailyBudgetUsd)}/day cap
        </span>
      </div>
    </section>
  );
};
