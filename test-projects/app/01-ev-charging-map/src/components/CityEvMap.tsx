import { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair } from 'lucide-react';
import type { EvStation } from '../data/evData';

interface CityEvMapProps {
  stations: EvStation[];
  matchedStationIds: Set<string>;
  selectedStationId: string | null;
  onSelectStation: (station: EvStation) => void;
}

interface PinHitBox {
  station: EvStation;
  cx: number;
  cy: number;
  w: number;
  h: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function CityEvMap({
  stations,
  matchedStationIds,
  selectedStationId,
  onSelectStation,
}: CityEvMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitBoxesRef = useRef<PinHitBox[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusCenterNote, setFocusCenterNote] = useState(false);

  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = container.clientWidth;
    const height = 240;
    if (width <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Mineral daylight base map ground
    ctx.fillStyle = '#ECEFEA';
    ctx.fillRect(0, 0, width, height);

    // Subtle urban block grid lines
    ctx.strokeStyle = 'rgba(19, 26, 24, 0.045)';
    ctx.lineWidth = 1;
    const step = 28;
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 2. Botanical park patches (Tao Đàn, Thảo Cầm Viên, Sala Park, Hồ Bán Nguyệt)
    const parks = [
      { x: 0.28, y: 0.36, w: 0.11, h: 0.11, r: 8 },
      { x: 0.45, y: 0.28, w: 0.11, h: 0.12, r: 10 },
      { x: 0.69, y: 0.56, w: 0.15, h: 0.14, r: 12 },
      { x: 0.36, y: 0.74, w: 0.16, h: 0.13, r: 10 },
    ];
    ctx.fillStyle = '#DAE7E0';
    for (const p of parks) {
      drawRoundedRect(ctx, p.x * width, p.y * height, p.w * width, p.h * height, p.r);
      ctx.fill();
    }

    // 3. Saigon River corridor winding cleanly between Q1, Thủ Thiêm, Thảo Điền & Q7
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(width * 0.92, -10);
    ctx.bezierCurveTo(
      width * 0.72,
      height * 0.12,
      width * 0.68,
      height * 0.34,
      width * 0.52,
      height * 0.41,
    );
    ctx.bezierCurveTo(
      width * 0.46,
      height * 0.46,
      width * 0.53,
      height * 0.66,
      width * 0.68,
      height * 0.78,
    );
    ctx.bezierCurveTo(
      width * 0.76,
      height * 0.85,
      width * 0.72,
      height * 0.96,
      width * 0.65,
      height + 10,
    );
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#BFD6D2';
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.strokeStyle = '#D3E5E2';
    ctx.lineWidth = 17;
    ctx.stroke();
    ctx.restore();

    // Secondary canal (Kênh Tẻ toward Quận 7)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(width * 0.05, height * 0.66);
    ctx.quadraticCurveTo(width * 0.32, height * 0.64, width * 0.57, height * 0.69);
    ctx.strokeStyle = '#D3E5E2';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    // 4. Arterial roads & bridges
    const roads: [number, number, number, number, number][] = [
      // Trường Sơn -> Nam Kỳ Khởi Nghĩa -> Q1
      [0.14, 0.12, 0.41, 0.52, 2.2],
      // Mai Chí Thọ -> Hầm Thủ Thiêm -> Đại lộ Võ Văn Kiệt
      [0.06, 0.54, 0.94, 0.52, 2.4],
      // Xa lộ Hà Nội -> Cầu Sài Gòn -> Điện Biên Phủ
      [0.16, 0.39, 0.92, 0.18, 2.0],
      // Nguyễn Hữu Thọ -> Nguyễn Văn Linh (Q7)
      [0.44, 0.52, 0.48, 0.92, 2.0],
      [0.14, 0.82, 0.84, 0.82, 2.0],
      // Nguyễn Cơ Thạch (Sala)
      [0.64, 0.32, 0.82, 0.75, 1.5],
    ];
    for (const [x1, y1, x2, y2, lw] of roads) {
      ctx.beginPath();
      ctx.moveTo(x1 * width, y1 * height);
      ctx.lineTo(x2 * width, y2 * height);
      ctx.strokeStyle = 'rgba(250, 251, 251, 0.92)';
      ctx.lineWidth = lw + 1.4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(19, 26, 24, 0.14)';
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }

    // 5. Subtle district topographic labels
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(66, 82, 77, 0.85)';
    ctx.textAlign = 'center';
    ctx.fillText('TÂN BÌNH', width * 0.18, height * 0.12);
    ctx.fillText('QUẬN 1', width * 0.31, height * 0.35);
    ctx.fillText('THẢO ĐIỀN', width * 0.84, height * 0.14);
    ctx.fillText('THỦ THIÊM', width * 0.66, height * 0.36);
    ctx.fillText('QUẬN 7', width * 0.32, height * 0.89);

    // 6. User live vehicle position marker (static calibrated rings — zero idle animation)
    const ux = width * 0.24;
    const uy = height * 0.56;
    ctx.beginPath();
    ctx.arc(ux, uy, focusCenterNote ? 16 : 12, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(14, 122, 95, 0.14)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ux, uy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#0E7A5F';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FAFBFB';
    ctx.stroke();

    // 7. Render 6 interactive EV station pins
    const boxes: PinHitBox[] = [];
    // Draw dimmed/unselected first, selected last on top
    const ordered = [...stations].sort((a, b) => {
      if (a.id === selectedStationId) return 1;
      if (b.id === selectedStationId) return -1;
      return 0;
    });

    for (const st of ordered) {
      const cx = st.mapX * width;
      const cy = st.mapY * height;
      const isSelected = st.id === selectedStationId;
      const isHovered = st.id === hoveredId;
      const isMatched = matchedStationIds.has(st.id);
      const isFull = st.availablePorts === 0;

      const label = `${st.maxPowerKw}kW`;
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      const textW = ctx.measureText(label).width;
      const pillW = Math.round(textW + 24);
      const pillH = 26;
      const x = Math.round(cx - pillW / 2);
      const y = Math.round(cy - pillH / 2);

      boxes.push({ station: st, cx, cy, w: pillW + 14, h: pillH + 14 });

      ctx.save();
      ctx.globalAlpha = isMatched || isSelected ? 1 : 0.42;

      // Active focus aperture halo
      if (isSelected || isHovered) {
        drawRoundedRect(ctx, x - 4, y - 4, pillW + 8, pillH + 8, 16);
        ctx.fillStyle = isSelected
          ? 'rgba(14, 122, 95, 0.22)'
          : 'rgba(19, 26, 24, 0.10)';
        ctx.fill();
      }

      // Pin capsule shadow (subtle static drop)
      ctx.fillStyle = 'rgba(19, 26, 24, 0.14)';
      drawRoundedRect(ctx, x, y + 1.5, pillW, pillH, 13);
      ctx.fill();

      // Pin capsule surface
      drawRoundedRect(ctx, x, y, pillW, pillH, 13);
      ctx.fillStyle = isSelected ? '#0E7A5F' : '#FAFBFB';
      ctx.fill();
      ctx.lineWidth = isSelected ? 1.5 : 1;
      ctx.strokeStyle = isSelected ? '#0A624C' : 'rgba(17, 24, 22, 0.20)';
      ctx.stroke();

      // Status dot inside capsule
      const dotColor = isSelected
        ? '#A7F3D0'
        : isFull
          ? '#A62929'
          : st.availablePorts === 1
            ? '#B4690E'
            : '#0E7A5F';
      ctx.beginPath();
      ctx.arc(x + 10, cy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      // Power rating text
      ctx.fillStyle = isSelected ? '#FAFBFB' : '#131A18';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + 17, cy + 0.5);

      ctx.restore();
    }

    hitBoxesRef.current = boxes;
    ctx.restore();
  }, [focusCenterNote, hoveredId, matchedStationIds, selectedStationId, stations]);

  useEffect(() => {
    drawMap();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => drawMap());
    ro.observe(container);
    return () => ro.disconnect();
  }, [drawMap]);

  const findHitStation = (clientX: number, clientY: number): EvStation | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    // Check in reverse draw order so top-most pin wins
    const boxes = hitBoxesRef.current;
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (Math.abs(x - b.cx) <= b.w / 2 && Math.abs(y - b.cy) <= b.h / 2) {
        return b.station;
      }
    }
    return null;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hit = findHitStation(e.clientX, e.clientY);
    if (hit) {
      onSelectStation(hit);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') return;
    const hit = findHitStation(e.clientX, e.clientY);
    const nextId = hit?.id ?? null;
    if (nextId !== hoveredId) {
      setHoveredId(nextId);
    }
  };

  const handleRecenter = () => {
    setFocusCenterNote(true);
    window.setTimeout(() => setFocusCenterNote(false), 900);
  };

  return (
    <div className="rounded-2xl border border-line-strong bg-surface overflow-hidden shadow-card">
      <div ref={containerRef} className="relative w-full h-[240px]">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoveredId(null)}
          aria-label="Bản đồ 6 trạm sạc xe điện TP.HCM — chạm ghim để xem cổng sạc"
          className={`block w-full h-[240px] ${hoveredId ? 'cursor-pointer' : 'cursor-default'}`}
        />
      </div>

      {/* Dedicated non-overlapping map footer strip (zero HUD overlap over pins!) */}
      <div className="px-3 py-0.5 border-t border-line bg-surface flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-[11.5px] font-medium leading-[1.4] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
            Còn cổng
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#B4690E]" aria-hidden="true" />
            Còn 1 cổng
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-status-bad" aria-hidden="true" />
            Đầy
          </span>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Định vị xe hiện tại"
          className="min-h-[44px] px-2 inline-flex items-center gap-1 text-[12px] font-medium leading-[1.4] text-accent hover:text-accent-strong transition-colors duration-150"
        >
          <Crosshair className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
          {focusCenterNote ? 'Q1 · 0.6 km' : 'Vị trí xe'}
        </button>
      </div>
    </div>
  );
}
