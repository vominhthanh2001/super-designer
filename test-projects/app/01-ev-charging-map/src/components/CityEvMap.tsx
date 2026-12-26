import { useEffect, useRef, useState } from 'react';
import type { EvStation } from '../data/evData';

export type MapSheetDetent = 'peek' | 'half' | 'full';

interface CityEvMapProps {
  stations: EvStation[];
  matchedStationIds: Set<string>;
  selectedStationId: string | null;
  activeSessionStationId?: string | null;
  pinSelectTick?: number;
  sheetDetent: MapSheetDetent;
  recenterTick: number;
  onSelectStation: (station: EvStation) => void;
  onTapMapBackground?: () => void;
}

function pinText(station: EvStation): string {
  if (station.availablePorts === 0) return 'Full';
  if (station.availablePorts === 1) return `1 left · ${station.driveMinutes}m`;
  return `${station.availablePorts} open · ${station.driveMinutes}m`;
}

export function CityEvMap({
  stations,
  matchedStationIds,
  selectedStationId,
  activeSessionStationId = null,
  pinSelectTick = 0,
  sheetDetent,
  recenterTick,
  onSelectStation,
  onTapMapBackground,
}: CityEvMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 375, height: 746 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [recenterHighlight, setRecenterHighlight] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    startedOnPin: boolean;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    startedOnPin: false,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const sync = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setSize({ width: el.clientWidth, height: el.clientHeight });
      }
    };
    sync();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (recenterTick === 0) return;
    setPan({ x: 0, y: 0 });
    setRecenterHighlight(true);
    const timer = window.setTimeout(() => setRecenterHighlight(false), 900);
    return () => window.clearTimeout(timer);
  }, [recenterTick]);

  const { width, height } = size;

  // Keep San Francisco cartography geometrically true at all detents;
  // glide the unified GPU map+pin layer smoothly upward when the half sheet opens.
  const topSafe = 118;
  const bottomSafe = 168;
  const safeH = Math.max(210, height - topSafe - bottomSafe);
  const detentShiftY = sheetDetent === 'half' ? -Math.round(Math.min(72, height * 0.1)) : 0;

  const sx = (nx: number) => width * (0.04 + nx * 0.92);
  const sy = (ny: number) => topSafe + safeH * (0.06 + ny * 0.88);
  const pt = (nx: number, ny: number) => `${sx(nx).toFixed(1)},${sy(ny).toFixed(1)}`;

  // User vehicle location near Market St & 2nd St (Financial District / SoMa edge)
  const ux = sx(0.44);
  const uy = sy(0.32);

  const selectedStation = stations.find((s) => s.id === selectedStationId) ?? null;
  const routePath = (() => {
    if (!selectedStation) return null;
    const tx = sx(selectedStation.mapX);
    const ty = sy(selectedStation.mapY);
    const midX = (ux + tx) / 2 + (tx >= ux ? -10 : 10);
    const midY = (uy + ty) / 2 - 16;
    return `M ${ux.toFixed(1)} ${uy.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
  })();

  // San Francisco Bay eastern shoreline + Mission Creek inlet
  const bayWaterPath = [
    `M ${sx(0.75).toFixed(1)} ${(-140).toFixed(1)}`,
    `L ${sx(0.78).toFixed(1)} ${sy(0.06).toFixed(1)}`,
    `C ${sx(0.81).toFixed(1)} ${sy(0.16).toFixed(1)}, ${sx(0.85).toFixed(1)} ${sy(0.25).toFixed(1)}, ${sx(0.87).toFixed(1)} ${sy(0.36).toFixed(1)}`,
    `C ${sx(0.89).toFixed(1)} ${sy(0.45).toFixed(1)}, ${sx(0.9).toFixed(1)} ${sy(0.51).toFixed(1)}, ${sx(0.87).toFixed(1)} ${sy(0.55).toFixed(1)}`,
    `L ${sx(0.76).toFixed(1)} ${sy(0.575).toFixed(1)}`,
    `C ${sx(0.74).toFixed(1)} ${sy(0.585).toFixed(1)}, ${sx(0.745).toFixed(1)} ${sy(0.605).toFixed(1)}, ${sx(0.77).toFixed(1)} ${sy(0.605).toFixed(1)}`,
    `L ${sx(0.88).toFixed(1)} ${sy(0.605).toFixed(1)}`,
    `C ${sx(0.9).toFixed(1)} ${sy(0.68).toFixed(1)}, ${sx(0.89).toFixed(1)} ${sy(0.77).toFixed(1)}, ${sx(0.87).toFixed(1)} ${sy(0.86).toFixed(1)}`,
    `L ${sx(0.85).toFixed(1)} ${sy(0.93).toFixed(1)}`,
    `L ${sx(0.89).toFixed(1)} ${(height + 160).toFixed(1)}`,
    `L ${(width + 160).toFixed(1)} ${(height + 160).toFixed(1)}`,
    `L ${(width + 160).toFixed(1)} ${(-140).toFixed(1)}`,
    'Z',
  ].join(' ');

  // Secondary arterial avenues
  const secondaryRoads = [
    // Van Ness / South Van Ness spine
    `M ${pt(0.15, -0.25)} L ${pt(0.15, 1.3)}`,
    // Octavia Blvd (Hayes Valley)
    `M ${pt(0.22, -0.22)} L ${pt(0.22, 0.42)}`,
    // 3rd Street (SoMa -> Mission Bay -> Dogpatch)
    `M ${pt(0.55, 0.14)} L ${pt(0.66, 0.56)} L ${pt(0.62, 1.3)}`,
    // 7th Street -> Owens St (Mission Bay)
    `M ${pt(0.32, 0.28)} L ${pt(0.52, 0.64)} L ${pt(0.72, 0.66)}`,
    // Folsom St (parallel to Market)
    `M ${pt(-0.1, 0.62)} L ${pt(0.5, 0.36)} L ${pt(0.86, 0.26)}`,
    // Townsend / Brannan SoMa corridor
    `M ${pt(0.08, 0.72)} L ${pt(0.46, 0.48)} L ${pt(0.88, 0.44)}`,
    // 16th St crosstown (Mission Bay / Dogpatch border)
    `M ${pt(-0.12, 0.68)} L ${pt(0.88, 0.68)}`,
    // 20th St / Mariposa (Dogpatch)
    `M ${pt(0.14, 0.85)} L ${pt(0.86, 0.85)}`,
    // Geary / Fell east-west (Hayes Valley)
    `M ${pt(-0.15, 0.24)} L ${pt(0.46, 0.24)}`,
    `M ${pt(-0.15, 0.08)} L ${pt(0.78, 0.08)}`,
  ];

  // Primary boulevards (Market St diagonal + Embarcadero waterfront)
  const primaryBoulevards = [
    `M ${pt(-0.18, 0.47)} L ${pt(0.42, 0.26)} L ${pt(0.86, 0.14)}`,
    `M ${pt(0.72, -0.24)} Q ${pt(0.82, 0.15)} ${pt(0.85, 0.42)} L ${pt(0.82, 0.54)}`,
  ];

  // Elevated freeways (I-80 Bay Bridge approach & I-280 southern sweep)
  const highways = [
    `M ${pt(-0.15, 0.67)} Q ${pt(0.34, 0.56)} ${pt(0.62, 0.4)} T ${pt(1.22, 0.22)}`,
    `M ${pt(0.28, 0.58)} Q ${pt(0.35, 0.74)} ${pt(0.34, 1.32)}`,
  ];

  // Local street fabric (authentic SF orthogonal west + angled SoMa grid)
  const localStreets = [
    // Hayes Valley / Civic orthogonal fabric
    `M ${pt(-0.1, 0.16)} L ${pt(0.42, 0.16)}`,
    `M ${pt(-0.1, 0.32)} L ${pt(0.31, 0.32)}`,
    `M ${pt(0.06, -0.18)} L ${pt(0.06, 0.44)}`,
    `M ${pt(0.3, -0.18)} L ${pt(0.3, 0.31)}`,
    `M ${pt(0.42, -0.18)} L ${pt(0.42, 0.26)}`,
    `M ${pt(0.56, -0.18)} L ${pt(0.56, 0.22)}`,
    // SoMa angled grid (parallel & perpendicular to Market)
    `M ${pt(0.18, 0.38)} L ${pt(0.42, 0.65)}`,
    `M ${pt(0.38, 0.29)} L ${pt(0.64, 0.57)}`,
    `M ${pt(0.48, 0.25)} L ${pt(0.75, 0.53)}`,
    `M ${pt(0.64, 0.19)} L ${pt(0.86, 0.41)}`,
    `M ${pt(0.18, 0.54)} L ${pt(0.76, 0.3)}`,
    `M ${pt(0.26, 0.63)} L ${pt(0.82, 0.38)}`,
    // Mission Bay & Dogpatch orthogonal grid
    `M ${pt(0.34, 0.76)} L ${pt(0.86, 0.76)}`,
    `M ${pt(0.34, 0.94)} L ${pt(0.86, 0.94)}`,
    `M ${pt(0.48, 0.62)} L ${pt(0.48, 1.25)}`,
    `M ${pt(0.74, 0.6)} L ${pt(0.74, 1.2)}`,
  ];

  // Subtle architectural land blocks for authentic urban texture
  const urbanBlocks = [
    { x: 0.08, y: 0.1, w: 0.055, h: 0.045, r: 3 },
    { x: 0.24, y: 0.1, w: 0.05, h: 0.045, r: 3 },
    { x: 0.45, y: 0.09, w: 0.08, h: 0.055, r: 4 },
    { x: 0.59, y: 0.09, w: 0.075, h: 0.055, r: 4 },
    { x: 0.38, y: 0.36, w: 0.07, h: 0.055, r: 4 },
    { x: 0.22, y: 0.46, w: 0.075, h: 0.055, r: 4 },
    { x: 0.52, y: 0.47, w: 0.075, h: 0.05, r: 4 },
    { x: 0.42, y: 0.61, w: 0.08, h: 0.05, r: 4 },
    { x: 0.52, y: 0.72, w: 0.075, h: 0.055, r: 4 },
    { x: 0.37, y: 0.78, w: 0.08, h: 0.055, r: 4 },
    { x: 0.65, y: 0.72, w: 0.07, h: 0.06, r: 4 },
    { x: 0.5, y: 0.88, w: 0.085, h: 0.055, r: 4 },
  ];

  // Soft muted sage SF parks (Patricia's Green, Yerba Buena, South Park, Mission Creek, Crane Cove)
  const parks = [
    { x: 0.07, y: 0.18, w: 0.12, h: 0.075, r: 7 },
    { x: 0.47, y: 0.25, w: 0.1, h: 0.085, r: 8 },
    { x: 0.61, y: 0.42, w: 0.085, h: 0.055, r: 10 },
    { x: 0.64, y: 0.535, w: 0.14, h: 0.04, r: 6 },
    { x: 0.1, y: 0.55, w: 0.13, h: 0.095, r: 9 },
    { x: 0.7, y: 0.79, w: 0.13, h: 0.09, r: 9 },
  ];

  const orderedStations = [...stations].sort((a, b) => {
    if (a.id === selectedStationId) return 1;
    if (b.id === selectedStationId) return -1;
    return 0;
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const onPin = Boolean(target?.closest('[data-map-pin="true"]'));
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      startedOnPin: onPin,
    };
    if (!onPin) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.startedOnPin) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.moved && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      dragRef.current.moved = true;
      setIsDragging(true);
    }
    if (dragRef.current.moved) {
      const nextX = Math.max(-88, Math.min(88, dragRef.current.originX + dx));
      const nextY = Math.max(-76, Math.min(76, dragRef.current.originY + dy));
      setPan({ x: nextX, y: nextY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const { moved, startedOnPin } = dragRef.current;
    dragRef.current.active = false;
    dragRef.current.moved = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!moved && !startedOnPin) {
      onTapMapBackground?.();
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        dragRef.current.active = false;
        dragRef.current.moved = false;
        setIsDragging(false);
      }}
      role="region"
      aria-label="San Francisco EV charging map — tap any station pin to view open bays and start charging"
      className={[
        'absolute inset-0 w-full h-full select-none overflow-hidden bg-[#F1F3F0] touch-none',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
      ].join(' ')}
    >
      {/* Unified GPU-composited spatial map + pin layer (glides smoothly with sheet detent) */}
      <div
        style={{ transform: `translate3d(${pan.x}px, ${pan.y + detentShiftY}px, 0)` }}
        className={[
          'absolute inset-0 w-full h-full',
          isDragging ? '' : 'transition-transform duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)]',
        ].join(' ')}
      >
        {/* Crisp Apple Maps / Rivian SVG San Francisco Cartography Backdrop */}
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block w-full h-full overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          {/* 1. Mineral Alabaster Land Base (oversized for seamless pan bleed) */}
          <rect
            x={-160}
            y={-160}
            width={width + 320}
            height={height + 320}
            fill="#F1F3F0"
          />

          {/* 2. Subtle Urban Block Parcels */}
          <g fill="#E8ECE7">
            {urbanBlocks.map((b, idx) => (
              <rect
                key={idx}
                x={sx(b.x)}
                y={sy(b.y)}
                width={b.w * width}
                height={b.h * safeH}
                rx={b.r}
              />
            ))}
          </g>

          {/* 3. Soft Muted Sage Parks */}
          <g fill="#D8E8DC" stroke="#C5DACB" strokeWidth={0.9}>
            {parks.map((p, idx) => (
              <rect
                key={idx}
                x={sx(p.x)}
                y={sy(p.y)}
                width={p.w * width}
                height={p.h * safeH}
                rx={p.r}
              />
            ))}
          </g>

          {/* 4. San Francisco Bay Waterway + Coastal Contour + Embarcadero Piers */}
          <path d={bayWaterPath} fill="#D9ECF4" />
          <path
            d={bayWaterPath}
            fill="none"
            stroke="#C7E2EE"
            strokeWidth={6}
            strokeLinejoin="round"
            opacity={0.65}
          />
          <path
            d={bayWaterPath}
            fill="none"
            stroke="#B6D7E6"
            strokeWidth={1.2}
            strokeLinejoin="round"
          />

          {/* Architectural Embarcadero Pier Slips */}
          <g fill="#EEF1EE" stroke="#BEDAE7" strokeWidth={0.9}>
            <polygon
              points={`${pt(0.81, 0.14)} ${pt(0.91, 0.1)} ${pt(0.925, 0.125)} ${pt(0.825, 0.165)}`}
            />
            <polygon
              points={`${pt(0.85, 0.27)} ${pt(0.95, 0.235)} ${pt(0.962, 0.26)} ${pt(0.862, 0.295)}`}
            />
            <polygon
              points={`${pt(0.875, 0.44)} ${pt(0.975, 0.415)} ${pt(0.985, 0.44)} ${pt(0.885, 0.465)}`}
            />
            <polygon
              points={`${pt(0.87, 0.87)} ${pt(0.97, 0.865)} ${pt(0.97, 0.895)} ${pt(0.865, 0.9)}`}
            />
          </g>

          {/* 5. Local Street Hierarchy (casing + crisp white surface) */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {localStreets.map((d, idx) => (
              <path key={`lc-${idx}`} d={d} stroke="#DCE2DC" strokeWidth={2.3} />
            ))}
            {localStreets.map((d, idx) => (
              <path key={`lf-${idx}`} d={d} stroke="#FFFFFF" strokeWidth={1.35} />
            ))}
          </g>

          {/* 6. Secondary Avenues (refined casing + white fill) */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {secondaryRoads.map((d, idx) => (
              <path key={`sc-${idx}`} d={d} stroke="#CFD8D2" strokeWidth={4.6} />
            ))}
            {secondaryRoads.map((d, idx) => (
              <path key={`sf-${idx}`} d={d} stroke="#FFFFFF" strokeWidth={2.9} />
            ))}
          </g>

          {/* 7. Primary Boulevards (Market St & The Embarcadero) */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {primaryBoulevards.map((d, idx) => (
              <path key={`pc-${idx}`} d={d} stroke="#C7D2CB" strokeWidth={6.6} />
            ))}
            {primaryBoulevards.map((d, idx) => (
              <path key={`pf-${idx}`} d={d} stroke="#FFFFFF" strokeWidth={4.6} />
            ))}
          </g>

          {/* 8. Elevated Highways (I-80 & I-280 with subtle elevation offset & warm cream fill) */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {highways.map((d, idx) => (
              <path
                key={`hs-${idx}`}
                d={d}
                transform="translate(0, 1.8)"
                stroke="rgba(19, 26, 24, 0.085)"
                strokeWidth={8.6}
              />
            ))}
            {highways.map((d, idx) => (
              <path key={`hc-${idx}`} d={d} stroke="#C5CEC7" strokeWidth={7.8} />
            ))}
            {highways.map((d, idx) => (
              <path key={`hf-${idx}`} d={d} stroke="#F7F3E6" strokeWidth={5.6} />
            ))}
            {highways.map((d, idx) => (
              <path
                key={`hd-${idx}`}
                d={d}
                stroke="#E4DCC4"
                strokeWidth={0.75}
                strokeDasharray="6 4"
              />
            ))}
          </g>

          {/* 9. Quiet Cartographic Neighborhood Labels (positioned cleanly clear of pins) */}
          <g
            fontFamily='"Plus Jakarta Sans", -apple-system, sans-serif'
            fontSize={9}
            fontWeight={600}
            letterSpacing="0.11em"
            textAnchor="middle"
            fill="#5D6F68"
            stroke="#F1F3F0"
            strokeWidth={3}
            paintOrder="stroke"
          >
            <text x={sx(0.16)} y={sy(0.11)}>
              HAYES VALLEY
            </text>
            <text x={sx(0.67)} y={sy(0.035)}>
              EMBARCADERO
            </text>
            <text x={sx(0.49)} y={sy(0.4)}>
              SOMA
            </text>
            <text x={sx(0.56)} y={sy(0.75)}>
              MISSION BAY
            </text>
            <text x={sx(0.7)} y={sy(0.93)}>
              DOGPATCH
            </text>
          </g>

          {/* Water body cartographic label */}
          <g
            fontFamily='"Plus Jakarta Sans", -apple-system, sans-serif'
            fontSize={8.5}
            fontWeight={600}
            letterSpacing="0.14em"
            textAnchor="middle"
            fill="#5C8598"
          >
            <text x={sx(0.955)} y={sy(0.69)}>
              S.F.
            </text>
            <text x={sx(0.955)} y={sy(0.725)}>
              BAY
            </text>
          </g>

          {/* 10. Active Route Preview Curve */}
          {routePath && (
            <g fill="none" strokeLinecap="round">
              <path d={routePath} stroke="rgba(250, 251, 251, 0.9)" strokeWidth={4.8} />
              <path
                d={routePath}
                stroke="#0E7A5F"
                strokeWidth={2.2}
                strokeDasharray="5 5"
                opacity={0.78}
              />
            </g>
          )}

          {/* 11. Calibrated User Vehicle Beacon (GPU SVG ring on recenter, zero idle pulse) */}
          <g>
            <circle cx={ux} cy={uy} r={14} fill="rgba(14, 122, 95, 0.13)" />
            {recenterHighlight && (
              <circle
                key={`recenter-${recenterTick}`}
                cx={ux}
                cy={uy}
                r={14}
                fill="none"
                stroke="#0E7A5F"
                strokeWidth={2}
                className="recenter-beacon-ring"
              />
            )}
            <circle cx={ux} cy={uy + 1.5} r={7} fill="rgba(19, 26, 24, 0.14)" />
            <circle cx={ux} cy={uy} r={6.5} fill="#0E7A5F" stroke="#FFFFFF" strokeWidth={2.4} />
          </g>
        </svg>

        {/* 12. Interactive Human-Outcome Station Pin Layer (44px+ touch targets, crisp soft shadows) */}
        <div className="absolute inset-0 pointer-events-none">
          {orderedStations.map((st) => {
            const isSelected = st.id === selectedStationId;
            const isActiveCharging = st.id === activeSessionStationId;
            const isMatched = matchedStationIds.has(st.id);
            const isFull = st.availablePorts === 0;
            const label = pinText(st);
            const px = sx(st.mapX);
            const py = sy(st.mapY);

            const dotClass = isSelected
              ? 'bg-[#A7F3D0]'
              : isFull
                ? 'bg-status-bad'
                : st.availablePorts === 1
                  ? 'bg-[#B4690E]'
                  : 'bg-accent';

            return (
              <button
                key={st.id}
                type="button"
                data-map-pin="true"
                aria-pressed={isSelected}
                aria-label={`${st.name} — ${label}${isActiveCharging ? ' (currently charging)' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStation(st);
                }}
                style={{
                  left: `${px}px`,
                  top: `${py}px`,
                  transform: 'translate3d(-50%, -100%, 0)',
                }}
                className={[
                  'pointer-events-auto absolute min-h-[44px] min-w-[44px] pb-1.5 flex flex-col items-center justify-end',
                  'group focus-visible:outline-none',
                  isSelected ? 'z-20' : 'z-10',
                  isMatched || isSelected ? 'opacity-100' : 'opacity-35',
                ].join(' ')}
              >
                {/* Capsule Pill */}
                <span
                  key={isSelected && pinSelectTick > 0 ? `cap-${st.id}-${pinSelectTick}` : undefined}
                  className={[
                    'relative inline-flex items-center gap-1.5 rounded-full whitespace-nowrap tabular-nums',
                    'transition-[transform,background-color,border-color,color] duration-150 group-active:scale-[0.96]',
                    'group-focus-visible:ring-2 group-focus-visible:ring-accent/50',
                    isSelected && pinSelectTick > 0 ? 'pin-capsule-spring' : '',
                    isSelected
                      ? 'h-[31px] px-3 bg-accent text-[#FAFBFB] border border-accent-strong shadow-pin-active ring-4 ring-accent/20 text-[12px] font-semibold'
                      : 'h-[27px] px-2.5 bg-[#FFFFFF] text-ink border border-[#131A18]/12 shadow-pin hover:border-accent/40 text-[11.5px] font-semibold',
                  ].join(' ')}
                >
                  <span className="relative inline-flex w-[6.5px] h-[6.5px] shrink-0" aria-hidden="true">
                    {isActiveCharging && (
                      <span
                        className={`live-badge-pulse absolute inset-0 rounded-full ${dotClass}`}
                      />
                    )}
                    <span className={`relative w-[6.5px] h-[6.5px] rounded-full ${dotClass}`} />
                  </span>
                  <span className="leading-[1.2]">{label}</span>

                  {/* Crisp downward caret anchoring pin to exact street spot */}
                  <span
                    aria-hidden="true"
                    className={[
                      'absolute left-1/2 -bottom-[4.5px] -translate-x-1/2 w-2 h-2 rotate-45',
                      isSelected
                        ? 'bg-accent border-r border-b border-accent-strong'
                        : 'bg-[#FFFFFF] border-r border-b border-[#131A18]/12',
                    ].join(' ')}
                  />
                </span>

                {/* Anchor ground dot + active GPU spring ring */}
                <span className="relative mt-[5px] inline-flex items-center justify-center" aria-hidden="true">
                  {isSelected && (
                    <span
                      key={`ring-${st.id}-${pinSelectTick}`}
                      className="pin-spring-ring pointer-events-none absolute left-1/2 top-1/2 w-5 h-5 rounded-full border-2 border-accent"
                    />
                  )}
                  <span
                    className={[
                      'relative rounded-full',
                      isSelected
                        ? 'w-2 h-2 bg-accent ring-2 ring-[#FFFFFF]'
                        : 'w-1.5 h-1.5 bg-[#131A18]/35',
                    ].join(' ')}
                  />
                </span>

                {/* Active station name callout cleanly below anchor dot */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-full mt-0.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#FFFFFF]/95 border border-[#131A18]/12 shadow-chip text-[11px] font-semibold text-ink whitespace-nowrap leading-[1.35]"
                  >
                    {st.shortName}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
