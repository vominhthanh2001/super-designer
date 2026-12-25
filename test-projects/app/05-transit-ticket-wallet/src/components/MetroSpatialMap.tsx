import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeMetroQuote,
  formatVndPlain,
  METRO_LINE_1_STATIONS,
} from '../data/transitData';

export type SheetDetent = 'peek' | 'half' | 'full';

interface MetroSpatialMapProps {
  fromIndex: number;
  toIndex: number;
  selectionTarget: 'from' | 'to';
  detent: SheetDetent;
  recenterNonce: number;
  onSelectStation: (stationIndex: number) => void;
}

interface ViewportTransform {
  tx: number;
  ty: number;
  scale: number;
}

const WORLD_W = 1000;
const WORLD_H = 920;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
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

export const MetroSpatialMap: React.FC<MetroSpatialMapProps> = ({
  fromIndex,
  toIndex,
  selectionTarget,
  detent,
  recenterNonce,
  onSelectStation,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 390, height: 700 });
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const transformRef = useRef<ViewportTransform>({ tx: 0, ty: 0, scale: 0.5 });
  const [renderTick, setRenderTick] = useState(0);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    origTx: number;
    origTy: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origTx: 0,
    origTy: 0,
    moved: false,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const sync = () => {
      setSize({
        width: Math.max(300, Math.floor(el.clientWidth)),
        height: Math.max(420, Math.floor(el.clientHeight)),
      });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Fit active segment (with breathing room) inside the unobscured viewport zone above the bottom sheet */
  const fitActiveRoute = useCallback(
    (w: number, h: number, fromI: number, toI: number, currentDetent: SheetDetent) => {
      const topSafe = 122;
      const bottomSafe = currentDetent === 'peek' ? 214 : currentDetent === 'half' ? Math.round(h * 0.5) : 214;
      const availW = Math.max(220, w - 48);
      const availH = Math.max(160, h - topSafe - bottomSafe);

      const minI = Math.max(0, Math.min(fromI, toI) - 1);
      const maxI = Math.min(METRO_LINE_1_STATIONS.length - 1, Math.max(fromI, toI) + 1);

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let i = minI; i <= maxI; i++) {
        const st = METRO_LINE_1_STATIONS[i];
        if (st.mapX < minX) minX = st.mapX;
        if (st.mapX > maxX) maxX = st.mapX;
        if (st.mapY < minY) minY = st.mapY;
        if (st.mapY > maxY) maxY = st.mapY;
      }

      const spanX = Math.max(260, maxX - minX + 140);
      const spanY = Math.max(220, maxY - minY + 130);
      const rawScale = Math.min(availW / spanX, availH / spanY);
      const scale = Math.max(0.38, Math.min(1.05, rawScale));

      const midX = (minX + maxX) * 0.5;
      const midY = (minY + maxY) * 0.5;
      const viewCenterX = w * 0.5;
      const viewCenterY = topSafe + availH * 0.52;

      transformRef.current = {
        scale,
        tx: viewCenterX - midX * scale,
        ty: viewCenterY - midY * scale,
      };
      setRenderTick((t) => t + 1);
    },
    []
  );

  useEffect(() => {
    fitActiveRoute(size.width, size.height, fromIndex, toIndex, detent);
  }, [size.width, size.height, fromIndex, toIndex, detent, recenterNonce, fitActiveRoute]);

  const toScreen = useCallback((wx: number, wy: number) => {
    const { tx, ty, scale } = transformRef.current;
    return { x: wx * scale + tx, y: wy * scale + ty };
  }, []);

  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = size;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // 1. Hue-tinted mineral map base (warm architectural paper)
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(0, 0, width, height);

    const { tx, ty, scale } = transformRef.current;

    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);

    // 2. Subtle urban park patches (Công viên 23/9, Thảo Cầm Viên, Vinhomes Central Park, Khu du lịch Suối Tiên)
    ctx.fillStyle = '#E1E7DC';
    const parks: [number, number, number, number][] = [
      [50, 770, 115, 58],
      [230, 610, 68, 52],
      [355, 540, 62, 60],
      [835, 118, 92, 64],
    ];
    for (const [px, py, pw, ph] of parks) {
      drawRoundedRect(ctx, px, py, pw, ph, 18);
      ctx.fill();
    }

    // 3. Subtle city block arterial mesh
    ctx.strokeStyle = 'rgba(24, 23, 21, 0.055)';
    ctx.lineWidth = 1.5;
    for (let x = -200; x <= WORLD_W + 250; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, -160);
      ctx.lineTo(x - 120, WORLD_H + 220);
      ctx.stroke();
    }
    for (let y = -120; y <= WORLD_H + 200; y += 85) {
      ctx.beginPath();
      ctx.moveTo(-220, y + 60);
      ctx.lineTo(WORLD_W + 260, y - 80);
      ctx.stroke();
    }

    // 4. Organic Sông Sài Gòn river corridor (authentic bend past Ba Son, Tân Cảng & Thảo Điền)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(220, 960);
    ctx.bezierCurveTo(285, 815, 345, 725, 340, 645);
    ctx.bezierCurveTo(335, 560, 445, 565, 455, 480);
    ctx.bezierCurveTo(468, 385, 365, 360, 395, 250);
    ctx.bezierCurveTo(420, 150, 485, 80, 520, -100);
    ctx.strokeStyle = '#C9D8DD';
    ctx.lineWidth = 58;
    ctx.stroke();
    ctx.strokeStyle = '#DCE6EA';
    ctx.lineWidth = 48;
    ctx.stroke();

    // Rạch Chiếc tributary crossing between An Phú & Rạch Chiếc
    ctx.beginPath();
    ctx.moveTo(455, 480);
    ctx.quadraticCurveTo(565, 495, 650, 540);
    ctx.quadraticCurveTo(735, 585, 820, 645);
    ctx.strokeStyle = '#D5E1E5';
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.restore();

    // 5. Major road axis (Võ Nguyên Giáp / Xa lộ Hà Nội parallel corridor)
    ctx.save();
    ctx.strokeStyle = 'rgba(252, 251, 248, 0.85)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(80, 820);
    ctx.lineTo(310, 620);
    ctx.lineTo(445, 520);
    ctx.lineTo(745, 310);
    ctx.lineTo(940, 92);
    ctx.stroke();
    ctx.restore();

    // 6. Quiet geographical district labels
    ctx.save();
    ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = 'rgba(75, 72, 66, 0.42)';
    ctx.textAlign = 'center';
    ctx.fillText('QUẬN 1', 155, 855);
    ctx.fillText('BÌNH THẠNH', 270, 520);
    ctx.fillText('THẢO ĐIỀN', 525, 575);
    ctx.fillText('TP. THỦ ĐỨC', 735, 430);
    ctx.font = '500 15px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = 'rgba(72, 102, 114, 0.72)';
    ctx.fillText('Sông Sài Gòn', 392, 345);
    ctx.restore();

    // 7. Full Metro Line 1 corridor (underground dashed 0..2, elevated solid 2..13)
    const drawSegment = (startIdx: number, endIdx: number, dashed: boolean) => {
      ctx.save();
      ctx.beginPath();
      for (let i = startIdx; i <= endIdx; i++) {
        const st = METRO_LINE_1_STATIONS[i];
        if (i === startIdx) ctx.moveTo(st.mapX, st.mapY);
        else ctx.lineTo(st.mapX, st.mapY);
      }
      ctx.strokeStyle = '#FCFBF8';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = 'rgba(20, 23, 28, 0.34)';
      ctx.lineWidth = 7;
      if (dashed) ctx.setLineDash([12, 8]);
      ctx.stroke();
      ctx.restore();
    };

    drawSegment(0, 2, true);
    drawSegment(2, METRO_LINE_1_STATIONS.length - 1, false);

    // 8. Highlighted active passenger route (amber machined rail + direction ticks)
    const minIdx = Math.min(fromIndex, toIndex);
    const maxIdx = Math.max(fromIndex, toIndex);
    if (minIdx !== maxIdx) {
      ctx.save();
      ctx.beginPath();
      for (let i = minIdx; i <= maxIdx; i++) {
        const st = METRO_LINE_1_STATIONS[i];
        if (i === minIdx) ctx.moveTo(st.mapX, st.mapY);
        else ctx.lineTo(st.mapX, st.mapY);
      }
      ctx.strokeStyle = '#14171C';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = '#C97A2B';
      ctx.lineWidth = 7.5;
      ctx.stroke();

      // Static directional chevrons along the selected journey
      const dir = toIndex > fromIndex ? 1 : -1;
      ctx.strokeStyle = '#FCFBF8';
      ctx.lineWidth = 2.4;
      for (let i = minIdx; i < maxIdx; i++) {
        const a = METRO_LINE_1_STATIONS[i];
        const b = METRO_LINE_1_STATIONS[i + 1];
        const mx = (a.mapX + b.mapX) * 0.5;
        const my = (a.mapY + b.mapY) * 0.5;
        const angle = Math.atan2((b.mapY - a.mapY) * dir, (b.mapX - a.mapX) * dir);
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(-4, -3.5);
        ctx.lineTo(3, 0);
        ctx.lineTo(-4, 3.5);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();

    // 9. Screen-space crisp stations + non-overlapping human-outcome pins
    const quote = computeMetroQuote(fromIndex, toIndex);

    METRO_LINE_1_STATIONS.forEach((st, idx) => {
      const pos = toScreen(st.mapX, st.mapY);
      const isFrom = idx === fromIndex;
      const isTo = idx === toIndex;
      const inRange = idx >= minIdx && idx <= maxIdx;
      const isHover = idx === hoverIdx;

      if (pos.x < -40 || pos.x > width + 40 || pos.y < -40 || pos.y > height + 40) return;

      // Station marker dot
      if (isFrom || isTo) {
        ctx.beginPath();
        ctx.fillStyle = isFrom ? 'rgba(20, 23, 28, 0.16)' : 'rgba(201, 122, 43, 0.24)';
        ctx.arc(pos.x, pos.y, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = isFrom ? '#14171C' : '#C97A2B';
        ctx.strokeStyle = '#FCFBF8';
        ctx.lineWidth = 2.5;
        ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.fillStyle = isFrom ? '#E59A45' : '#14171C';
        ctx.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.fillStyle = isHover ? '#E59A45' : '#FCFBF8';
        ctx.strokeStyle = inRange ? '#14171C' : 'rgba(24, 23, 21, 0.45)';
        ctx.lineWidth = inRange ? 2.2 : 1.6;
        ctx.arc(pos.x, pos.y, inRange ? 5.5 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Quiet intermediate station labels on hover or key landmarks when zoomed enough
      const isKeyLandmark = idx === 0 || idx === 2 || idx === 4 || idx === 5 || idx === 11 || idx === 13;
      if (!isFrom && !isTo && (isHover || (isKeyLandmark && scale >= 0.44))) {
        ctx.save();
        ctx.font = `${isHover ? '600' : '500'} 11.5px "Be Vietnam Pro", sans-serif`;
        const text = st.shortName;
        const tw = ctx.measureText(text).width;
        const lx = pos.x + 10;
        const ly = pos.y + 4;
        if (lx + tw < width - 14 && ly > 116 && ly < height - 196) {
          ctx.fillStyle = 'rgba(252, 251, 248, 0.90)';
          drawRoundedRect(ctx, lx - 5, ly - 11, tw + 10, 18, 5);
          ctx.fill();
          ctx.fillStyle = '#181715';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, lx, ly - 2);
        }
        ctx.restore();
      }
    });

    // 10. Draw human-outcome callout pills for Origin & Destination on top of everything
    const drawCalloutPin = (
      stIdx: number,
      label: string,
      bg: string,
      fg: string,
      border: string,
      preferAbove: boolean
    ) => {
      const st = METRO_LINE_1_STATIONS[stIdx];
      const pos = toScreen(st.mapX, st.mapY);
      ctx.save();
      ctx.font = '600 12px "Be Vietnam Pro", sans-serif';
      const padX = 10;
      const pillH = 28;
      const tw = ctx.measureText(label).width;
      const pillW = tw + padX * 2;

      let bx = pos.x - pillW / 2;
      let by = preferAbove ? pos.y - pillH - 13 : pos.y + 13;
      if (by < 118) by = pos.y + 13;
      if (by + pillH > height - 208) by = pos.y - pillH - 13;
      // Keep clear of the right-edge map control buttons (x: width-58..width-14, y: 120..224)
      const rightPad = by < 232 && by + pillH > 114 ? 68 : 12;
      bx = Math.max(12, Math.min(width - pillW - rightPad, bx));

      drawRoundedRect(ctx, bx, by, pillW, pillH, 9);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + pillW / 2, by + pillH / 2 + 0.5);
      ctx.restore();
    };

    const fromSt = METRO_LINE_1_STATIONS[fromIndex];
    const toSt = METRO_LINE_1_STATIONS[toIndex];
    const fromIsLower = fromSt.mapY >= toSt.mapY;

    drawCalloutPin(
      fromIndex,
      `Đi · ${fromSt.shortName}`,
      '#14171C',
      '#F4F5F7',
      'rgba(255,255,255,0.16)',
      !fromIsLower
    );

    const destOutcome =
      quote.stops > 0
        ? `${toSt.shortName} · ${quote.minutes}p · ${formatVndPlain(quote.fareVnd)}`
        : `${toSt.shortName}`;

    drawCalloutPin(
      toIndex,
      destOutcome,
      '#C97A2B',
      '#14171C',
      'rgba(20, 23, 28, 0.25)',
      fromIsLower
    );
  }, [fromIndex, toIndex, size, hoverIdx, renderTick, toScreen]);

  useEffect(() => {
    drawMap();
  }, [drawMap]);

  const hitStationIndex = (clientX: number, clientY: number): number | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;

    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < METRO_LINE_1_STATIONS.length; i++) {
      const p = toScreen(METRO_LINE_1_STATIONS[i].mapX, METRO_LINE_1_STATIONS[i].mapY);
      const d = Math.hypot(lx - p.x, ly - p.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestDist <= 28 ? bestIdx : null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origTx: transformRef.current.tx,
      origTy: transformRef.current.ty,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.active && dragRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 6) {
        dragRef.current.moved = true;
      }
      transformRef.current = {
        ...transformRef.current,
        tx: dragRef.current.origTx + dx,
        ty: dragRef.current.origTy + dy,
      };
      setRenderTick((t) => t + 1);
      return;
    }

    if (e.pointerType !== 'touch') {
      setHoverIdx(hitStationIndex(e.clientX, e.clientY));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already ended
    }
    if (!wasMoved) {
      const idx = hitStationIndex(e.clientX, e.clientY);
      if (idx !== null) {
        onSelectStation(idx);
      }
    }
  };

  const fromName = METRO_LINE_1_STATIONS[fromIndex].name;
  const toName = METRO_LINE_1_STATIONS[toIndex].name;

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => setHoverIdx(null)}
        role="img"
        aria-label={`Bản đồ Metro Tuyến 1 TP.HCM từ ga ${fromName} đến ga ${toName}. Chạm vào ga trên bản đồ để chọn ${
          selectionTarget === 'from' ? 'ga đi' : 'ga đến'
        }.`}
        className="block w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />
    </div>
  );
};
