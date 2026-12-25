import React, { useCallback, useEffect, useRef, useState } from 'react';
import { METRO_LINE_1_STATIONS } from '../data/transitData';

interface MetroSchematicCanvasProps {
  fromIndex: number;
  toIndex: number;
  selectionTarget: 'from' | 'to';
  onSelectStation: (stationIndex: number) => void;
}

const ROW_HEIGHT = 40;
const TOP_PAD = 42;
const SECTION_GAP = 24;
const BOTTOM_PAD = 24;
const stationY = (idx: number) => TOP_PAD + idx * ROW_HEIGHT + (idx >= 3 ? SECTION_GAP : 0);
const CANVAS_HEIGHT = stationY(METRO_LINE_1_STATIONS.length - 1) + BOTTOM_PAD;

export const MetroSchematicCanvas: React.FC<MetroSchematicCanvasProps> = ({
  fromIndex,
  toIndex,
  selectionTarget,
  onSelectStation,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(340);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.max(280, Math.floor(el.clientWidth));
      setWidth(next);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const drawSchematic = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(CANVAS_HEIGHT * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, CANVAS_HEIGHT);

    // Background paper surface
    ctx.fillStyle = '#FCFBF8';
    ctx.fillRect(0, 0, width, CANVAS_HEIGHT);

    const railX = 48;
    const minIdx = Math.min(fromIndex, toIndex);
    const maxIdx = Math.max(fromIndex, toIndex);
    const firstY = stationY(0);
    const lastY = stationY(METRO_LINE_1_STATIONS.length - 1);
    const undergroundEndY = stationY(2) + 22;

    // Subtle architectural zone band for underground segment (Stations 1–3)
    ctx.fillStyle = 'rgba(20, 23, 28, 0.035)';
    ctx.fillRect(8, 8, width - 16, undergroundEndY - 8);

    ctx.save();
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#5E5A53';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('ĐOẠN NGẦM · GA 01–03', 68, 20);
    ctx.fillText('ĐOẠN TRÊN CAO · GA 04–14', 68, undergroundEndY + 13);
    ctx.restore();

    // Horizontal hairline separator between underground & elevated
    ctx.save();
    ctx.strokeStyle = 'rgba(24, 23, 21, 0.12)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12, undergroundEndY);
    ctx.lineTo(width - 12, undergroundEndY);
    ctx.stroke();
    ctx.restore();

    // Hover row highlight
    if (hoverIdx !== null) {
      const hy = stationY(hoverIdx);
      ctx.fillStyle = 'rgba(201, 122, 43, 0.08)';
      ctx.fillRect(8, hy - 18, width - 16, 36);
    }

    // Base full line rail (double-track industrial styling)
    ctx.save();
    ctx.strokeStyle = 'rgba(24, 23, 21, 0.20)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(railX, firstY);
    ctx.lineTo(railX, lastY);
    ctx.stroke();

    // Inner track center hairline
    ctx.strokeStyle = '#FCFBF8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(railX, firstY);
    ctx.lineTo(railX, lastY);
    ctx.stroke();
    ctx.restore();

    // Highlighted active journey segment in aviation amber
    if (minIdx !== maxIdx) {
      const y1 = stationY(minIdx);
      const y2 = stationY(maxIdx);
      ctx.save();
      ctx.strokeStyle = '#C97A2B';
      ctx.lineWidth = 6;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(railX, y1);
      ctx.lineTo(railX, y2);
      ctx.stroke();

      // Direction ticks along active segment
      const dir = toIndex > fromIndex ? 1 : -1;
      ctx.strokeStyle = '#14171C';
      ctx.lineWidth = 1.35;
      for (let i = minIdx; i < maxIdx; i++) {
        const midY = (stationY(i) + stationY(i + 1)) * 0.5;
        ctx.beginPath();
        ctx.moveTo(railX - 3, midY - dir * 2.5);
        ctx.lineTo(railX, midY + dir * 2);
        ctx.lineTo(railX + 3, midY - dir * 2.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw each of the 14 stations
    METRO_LINE_1_STATIONS.forEach((st, idx) => {
      const y = stationY(idx);
      const isFrom = idx === fromIndex;
      const isTo = idx === toIndex;
      const inRange = idx >= minIdx && idx <= maxIdx;

      // Station index number on far left
      ctx.font = `${isFrom || isTo ? '700' : '500'} 11px "JetBrains Mono", monospace`;
      ctx.fillStyle = isFrom || isTo ? '#181715' : '#5E5A53';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 28, y);

      // Station node marker
      ctx.beginPath();
      if (isFrom || isTo) {
        ctx.fillStyle = '#14171C';
        ctx.arc(railX, y, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = isFrom ? '#E59A45' : '#FCFBF8';
        ctx.arc(railX, y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (inRange) {
        ctx.fillStyle = '#FCFBF8';
        ctx.strokeStyle = '#14171C';
        ctx.lineWidth = 2;
        ctx.arc(railX, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FCFBF8';
        ctx.strokeStyle = 'rgba(24, 23, 21, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.arc(railX, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Station name
      const nameX = 68;
      ctx.textAlign = 'left';
      ctx.font = `${isFrom || isTo ? '700' : inRange ? '600' : '500'} 13px "Be Vietnam Pro", sans-serif`;
      ctx.fillStyle = isFrom || isTo ? '#14171C' : inRange ? '#181715' : '#4B4842';
      ctx.fillText(st.name, nameX, y);

      // Right-aligned role tag or km distance
      ctx.textAlign = 'right';
      if (isFrom || isTo) {
        const badgeText = isFrom && isTo ? 'ĐI / ĐẾN' : isFrom ? 'GA ĐI' : 'GA ĐẾN';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        const metrics = ctx.measureText(badgeText);
        const bw = metrics.width + 12;
        const bh = 22;
        const bx = width - 14 - bw;
        const by = y - bh / 2;

        ctx.fillStyle = isFrom ? '#14171C' : '#C97A2B';
        ctx.fillRect(bx, by, bw, bh);

        ctx.fillStyle = isFrom ? '#F4F5F7' : '#14171C';
        ctx.textAlign = 'center';
        ctx.fillText(badgeText, bx + bw / 2, y + 0.5);
      } else {
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#5E5A53';
        ctx.fillText(`${st.km.toFixed(1)} km`, width - 14, y);
      }
    });
  }, [fromIndex, toIndex, width, hoverIdx]);

  useEffect(() => {
    drawSchematic();
  }, [drawSchematic]);

  const indexFromClientY = (clientY: number): number | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const localY = clientY - rect.top;
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < METRO_LINE_1_STATIONS.length; i++) {
      const d = Math.abs(localY - stationY(i));
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestDist <= 24 ? bestIdx : null;
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const idx = indexFromClientY(e.clientY);
    if (idx !== null) {
      onSelectStation(idx);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') return;
    const idx = indexFromClientY(e.clientY);
    setHoverIdx(idx);
  };

  return (
    <div ref={wrapperRef} className="w-full">
      <div className="rounded-[14px] border border-line-strong bg-card overflow-hidden shadow-card">
        <div className="px-3.5 py-2.5 border-b border-line bg-subtle/60 flex items-center justify-between gap-2">
          <span className="text-[12.5px] font-semibold text-ink leading-[1.4]">
            Sơ đồ Tuyến 1 · 14 ga
          </span>
          <span className="font-mono text-[11px] font-medium text-accent-ink leading-[1.4]">
            {selectionTarget === 'from' ? 'Chạm chọn Ga đi' : 'Chạm chọn Ga đến'}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIdx(null)}
          role="img"
          aria-label={`Sơ đồ 14 ga Metro Tuyến 1 TP.HCM từ ${METRO_LINE_1_STATIONS[fromIndex].name} đến ${METRO_LINE_1_STATIONS[toIndex].name}. Chạm vào ga trên sơ đồ để chọn.`}
          className="block w-full cursor-pointer select-none"
        />
      </div>
    </div>
  );
};
