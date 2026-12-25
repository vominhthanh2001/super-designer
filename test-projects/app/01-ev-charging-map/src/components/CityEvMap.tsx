import { useCallback, useEffect, useRef, useState } from 'react';
import type { EvStation } from '../data/evData';

export type MapSheetDetent = 'peek' | 'half' | 'full';

interface CityEvMapProps {
  stations: EvStation[];
  matchedStationIds: Set<string>;
  selectedStationId: string | null;
  sheetDetent: MapSheetDetent;
  recenterTick: number;
  onSelectStation: (station: EvStation) => void;
  onTapMapBackground?: () => void;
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

function pinText(station: EvStation, isSelected: boolean): string {
  if (station.availablePorts === 0) {
    return isSelected ? `Hết chỗ · ${station.driveMinutes}p` : 'Hết chỗ';
  }
  if (station.availablePorts === 1) {
    return isSelected ? `Còn 1 chỗ · ${station.driveMinutes}p` : `Còn 1 · ${station.driveMinutes}p`;
  }
  return isSelected
    ? `Trống ${station.availablePorts} chỗ · ${station.driveMinutes}p`
    : `Trống ${station.availablePorts} · ${station.driveMinutes}p`;
}

export function CityEvMap({
  stations,
  matchedStationIds,
  selectedStationId,
  sheetDetent,
  recenterTick,
  onSelectStation,
  onTapMapBackground,
}: CityEvMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitBoxesRef = useRef<PinHitBox[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [recenterHighlight, setRecenterHighlight] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  useEffect(() => {
    if (recenterTick === 0) return;
    setPan({ x: 0, y: 0 });
    setRecenterHighlight(true);
    const timer = window.setTimeout(() => setRecenterHighlight(false), 950);
    return () => window.clearTimeout(timer);
  }, [recenterTick]);

  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width <= 0 || height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Frame the interactive city map strictly inside the visible window between
    // top floating search+chips (~120px) and bottom peek sheet.
    const topSafe = 122;
    const bottomSafe =
      sheetDetent === 'peek' ? 170 : sheetDetent === 'half' ? Math.round(height * 0.5) : 170;
    const safeH = Math.max(200, height - topSafe - bottomSafe);
    const safeTop = topSafe;

    const mapToScreenX = (nx: number) => width * (0.04 + nx * 0.92) + pan.x;
    const mapToScreenY = (ny: number) => safeTop + safeH * (0.06 + ny * 0.88) + pan.y;

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Mineral daylight base map ground (subtle botanical undertone, zero stark white)
    ctx.fillStyle = '#EAEFE9';
    ctx.fillRect(0, 0, width, height);

    // Subtle urban street blocks
    ctx.strokeStyle = 'rgba(19, 26, 24, 0.042)';
    ctx.lineWidth = 1;
    const gridStep = 34;
    const gxStart = ((pan.x % gridStep) + gridStep) % gridStep;
    const gyStart = ((pan.y % gridStep) + gridStep) % gridStep;
    for (let x = gxStart; x < width; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = gyStart; y < height; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 2. Botanical park patches (Tao Đàn, Thảo Cầm Viên, Công viên Sala, Hồ Bán Nguyệt)
    const parks = [
      { x: 0.27, y: 0.36, w: 0.12, h: 0.11, r: 10 },
      { x: 0.45, y: 0.25, w: 0.13, h: 0.13, r: 12 },
      { x: 0.67, y: 0.54, w: 0.18, h: 0.16, r: 14 },
      { x: 0.34, y: 0.72, w: 0.17, h: 0.14, r: 12 },
      { x: 0.07, y: 0.26, w: 0.12, h: 0.12, r: 10 },
    ];
    ctx.fillStyle = '#D5E5DB';
    for (const p of parks) {
      drawRoundedRect(
        ctx,
        mapToScreenX(p.x),
        mapToScreenY(p.y),
        p.w * width,
        p.h * safeH,
        p.r,
      );
      ctx.fill();
    }

    // 3. Saigon River corridor winding cleanly between Q1, Thủ Thiêm, Thảo Điền & Q7
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mapToScreenX(0.95), -20);
    ctx.bezierCurveTo(
      mapToScreenX(0.74),
      mapToScreenY(0.1),
      mapToScreenX(0.68),
      mapToScreenY(0.32),
      mapToScreenX(0.51),
      mapToScreenY(0.41),
    );
    ctx.bezierCurveTo(
      mapToScreenX(0.45),
      mapToScreenY(0.47),
      mapToScreenX(0.53),
      mapToScreenY(0.67),
      mapToScreenX(0.69),
      mapToScreenY(0.81),
    );
    ctx.bezierCurveTo(
      mapToScreenX(0.78),
      mapToScreenY(0.92),
      mapToScreenX(0.73),
      height - 10,
      mapToScreenX(0.66),
      height + 30,
    );
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#BBD5D0';
    ctx.lineWidth = 26;
    ctx.stroke();
    ctx.strokeStyle = '#CFE4E0';
    ctx.lineWidth = 20;
    ctx.stroke();
    ctx.restore();

    // Kênh Tẻ canal separating Q1/Q4 and Q7
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mapToScreenX(-0.08), mapToScreenY(0.66));
    ctx.quadraticCurveTo(
      mapToScreenX(0.31),
      mapToScreenY(0.63),
      mapToScreenX(0.58),
      mapToScreenY(0.69),
    );
    ctx.strokeStyle = '#CFE4E0';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();

    // 4. Arterial roads & bridges across TP.HCM
    const roads: [number, number, number, number, number][] = [
      // Trường Sơn -> Nam Kỳ Khởi Nghĩa -> Q1
      [0.12, 0.06, 0.42, 0.54, 2.8],
      // Đại lộ Võ Văn Kiệt -> Hầm Thủ Thiêm -> Mai Chí Thọ
      [-0.04, 0.53, 1.04, 0.49, 3.0],
      // Điện Biên Phủ -> Cầu Sài Gòn -> Xa lộ Hà Nội
      [0.12, 0.39, 1.02, 0.16, 2.6],
      // Cầu Ba Son -> Thủ Thiêm
      [0.37, 0.42, 0.65, 0.45, 2.2],
      // Nguyễn Hữu Thọ -> Nguyễn Văn Linh (Q7)
      [0.44, 0.51, 0.48, 1.04, 2.5],
      [0.06, 0.81, 0.92, 0.81, 2.4],
      // Nguyễn Cơ Thạch (Sala)
      [0.64, 0.32, 0.84, 0.78, 1.8],
    ];
    for (const [x1, y1, x2, y2, lw] of roads) {
      ctx.beginPath();
      ctx.moveTo(mapToScreenX(x1), mapToScreenY(y1));
      ctx.lineTo(mapToScreenX(x2), mapToScreenY(y2));
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(250, 251, 251, 0.94)';
      ctx.lineWidth = lw + 1.8;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(19, 26, 24, 0.13)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // 5. Calm neighborhood orientation labels (positioned in open land corridors clear of pins)
    ctx.font = '600 9.5px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = 'rgba(66, 82, 77, 0.72)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TÂN BÌNH', mapToScreenX(0.16), mapToScreenY(0.06));
    ctx.fillText('QUẬN 1', mapToScreenX(0.11), mapToScreenY(0.3));
    ctx.fillText('THẢO ĐIỀN', mapToScreenX(0.86), mapToScreenY(0.08));
    ctx.fillText('THỦ THIÊM', mapToScreenX(0.86), mapToScreenY(0.51));
    ctx.fillText('PHÚ MỸ HƯNG', mapToScreenX(0.19), mapToScreenY(0.9));

    // 6. User current vehicle location (Q1 near Bến Thành / Lê Lợi)
    const ux = mapToScreenX(0.2);
    const uy = mapToScreenY(0.6);

    // Draw subtle route preview curve from user car to selected station
    const selectedStation = stations.find((s) => s.id === selectedStationId);
    if (selectedStation) {
      const sx = mapToScreenX(selectedStation.mapX);
      const sy = mapToScreenY(selectedStation.mapY);
      const midX = (ux + sx) / 2;
      const midY = (uy + sy) / 2 - 14;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ux, uy);
      ctx.quadraticCurveTo(midX, midY, sx, sy);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(14, 122, 95, 0.52)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // Calibrated static aperture marker for user position (zero idle animation)
    ctx.beginPath();
    ctx.arc(ux, uy, recenterHighlight ? 20 : 14, 0, Math.PI * 2);
    ctx.fillStyle = recenterHighlight
      ? 'rgba(14, 122, 95, 0.22)'
      : 'rgba(14, 122, 95, 0.13)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ux, uy, 6.2, 0, Math.PI * 2);
    ctx.fillStyle = '#0E7A5F';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FAFBFB';
    ctx.stroke();

    // 7. Render interactive human-outcome station pins
    const boxes: PinHitBox[] = [];
    const ordered = [...stations].sort((a, b) => {
      if (a.id === selectedStationId) return 1;
      if (b.id === selectedStationId) return -1;
      return 0;
    });

    for (const st of ordered) {
      const cx = mapToScreenX(st.mapX);
      const cy = mapToScreenY(st.mapY);
      const isSelected = st.id === selectedStationId;
      const isHovered = st.id === hoveredId;
      const isMatched = matchedStationIds.has(st.id);
      const isFull = st.availablePorts === 0;

      const label = pinText(st, isSelected);
      ctx.font = isSelected
        ? '600 12px "Be Vietnam Pro", sans-serif'
        : '600 11px "Be Vietnam Pro", sans-serif';
      const textW = ctx.measureText(label).width;
      const pillW = Math.round(textW + (isSelected ? 30 : 26));
      const pillH = isSelected ? 30 : 26;
      const rawX = Math.round(cx - pillW / 2);
      const x = Math.max(10, Math.min(width - pillW - 10, rawX));
      const y = Math.round(cy - pillH - 6);
      const stemX = Math.max(x + 12, Math.min(x + pillW - 12, cx));

      boxes.push({
        station: st,
        cx: x + pillW / 2,
        cy: y + pillH / 2,
        w: Math.max(48, pillW + 14),
        h: Math.max(44, pillH + 18),
      });

      ctx.save();
      ctx.globalAlpha = isMatched || isSelected ? 1 : 0.36;

      // Focus aperture ring on active/hovered pin
      if (isSelected || isHovered) {
        drawRoundedRect(ctx, x - 4, y - 4, pillW + 8, pillH + 8, 18);
        ctx.fillStyle = isSelected
          ? 'rgba(14, 122, 95, 0.22)'
          : 'rgba(19, 26, 24, 0.10)';
        ctx.fill();
      }

      // Soft static drop shadow under pin capsule
      ctx.fillStyle = 'rgba(19, 26, 24, 0.14)';
      drawRoundedRect(ctx, x, y + 2, pillW, pillH, pillH / 2);
      ctx.fill();

      // Pin capsule body
      drawRoundedRect(ctx, x, y, pillW, pillH, pillH / 2);
      ctx.fillStyle = isSelected ? '#0E7A5F' : '#FAFBFB';
      ctx.fill();
      ctx.lineWidth = isSelected ? 1.5 : 1;
      ctx.strokeStyle = isSelected ? '#0A624C' : 'rgba(17, 24, 22, 0.20)';
      ctx.stroke();

      // Pointer stem triangle anchoring pin to exact map spot
      ctx.beginPath();
      ctx.moveTo(stemX - 5, y + pillH - 1);
      ctx.lineTo(stemX + 5, y + pillH - 1);
      ctx.lineTo(stemX, y + pillH + 5);
      ctx.closePath();
      ctx.fillStyle = isSelected ? '#0E7A5F' : '#FAFBFB';
      ctx.fill();

      // Anchor point dot
      ctx.beginPath();
      ctx.arc(stemX, cy, isSelected ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? '#0E7A5F' : 'rgba(19, 26, 24, 0.35)';
      ctx.fill();

      // Availability status dot inside pill
      const dotColor = isSelected
        ? '#A7F3D0'
        : isFull
          ? '#A62929'
          : st.availablePorts === 1
            ? '#B4690E'
            : '#0E7A5F';
      ctx.beginPath();
      ctx.arc(x + 11, y + pillH / 2, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      // Human outcome text
      ctx.fillStyle = isSelected ? '#FAFBFB' : '#131A18';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + 19, y + pillH / 2 + 0.5);

      // Selected station short name tag cleanly below anchor point
      if (isSelected) {
        ctx.font = '600 11px "Be Vietnam Pro", sans-serif';
        const nameW = ctx.measureText(st.shortName).width;
        const tagW = Math.round(nameW + 14);
        const tagH = 20;
        const tx = Math.max(10, Math.min(width - tagW - 10, Math.round(stemX - tagW / 2)));
        const ty = Math.round(cy + 6);
        drawRoundedRect(ctx, tx, ty, tagW, tagH, 10);
        ctx.fillStyle = 'rgba(250, 251, 251, 0.94)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(17, 24, 22, 0.14)';
        ctx.stroke();

        ctx.fillStyle = '#131A18';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.shortName, tx + tagW / 2, ty + tagH / 2 + 0.5);
      }

      ctx.restore();
    }

    hitBoxesRef.current = boxes;
    ctx.restore();
  }, [hoveredId, matchedStationIds, pan.x, pan.y, recenterHighlight, selectedStationId, sheetDetent, stations]);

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
    const boxes = hitBoxesRef.current;
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (Math.abs(x - b.cx) <= b.w / 2 && Math.abs(y - b.cy) <= b.h / 2) {
        return b.station;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        dragRef.current.moved = true;
      }
      if (dragRef.current.moved) {
        const nextX = Math.max(-96, Math.min(96, dragRef.current.originX + dx));
        const nextY = Math.max(-84, Math.min(84, dragRef.current.originY + dy));
        setPan({ x: nextX, y: nextY });
      }
      return;
    }

    if (e.pointerType === 'touch') return;
    const hit = findHitStation(e.clientX, e.clientY);
    const nextId = hit?.id ?? null;
    if (nextId !== hoveredId) {
      setHoveredId(nextId);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    dragRef.current.moved = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (wasMoved) return;

    const hit = findHitStation(e.clientX, e.clientY);
    if (hit) {
      onSelectStation(hit);
    } else {
      onTapMapBackground?.();
    }
  };

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current.active = false;
          dragRef.current.moved = false;
        }}
        onPointerLeave={() => {
          if (!dragRef.current.active) setHoveredId(null);
        }}
        aria-label="Bản đồ các trạm sạc xe điện quanh bạn tại TP.HCM — chạm ghim để xem cổng trống và bắt đầu sạc"
        className={`block w-full h-full touch-none ${
          hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        }`}
      />
    </div>
  );
}
