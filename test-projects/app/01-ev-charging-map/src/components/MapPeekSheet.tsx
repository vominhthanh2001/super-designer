import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, RotateCcw } from 'lucide-react';
import { formatAvailabilityCue, type EvStation } from '../data/evData';
import type { MapSheetDetent } from './CityEvMap';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

interface MapPeekSheetProps {
  stations: EvStation[];
  highlightedStationId: string | null;
  pinSelectTick?: number;
  detent: MapSheetDetent;
  onDetentChange: (next: MapSheetDetent) => void;
  onSelectStation: (station: EvStation) => void;
  onResetFilters: () => void;
  hasActiveFilter: boolean;
}

const PEEK_HEIGHT_PX = 166;
const HEADER_HEIGHT_PX = 58;
const TOP_CLEARANCE_PX = 120;

function stationTone(station: EvStation): 'ok' | 'warn' | 'bad' {
  if (station.availablePorts === 0) return 'bad';
  if (station.availablePorts === 1) return 'warn';
  return 'ok';
}

export function MapPeekSheet({
  stations,
  highlightedStationId,
  pinSelectTick = 0,
  detent,
  onDetentChange,
  onSelectStation,
  onResetFilters,
  hasActiveFilter,
}: MapPeekSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lastHeightRef = useRef<number>(660);
  const [stageHeight, setStageHeight] = useState(660);
  const [dragOffsetPx, setDragOffsetPx] = useState<number | null>(null);
  const [animateTransition, setAnimateTransition] = useState(false);
  const prevDetentRef = useRef<MapSheetDetent>(detent);

  const dragStateRef = useRef<{
    active: boolean;
    startY: number;
    baseTranslate: number;
  }>({
    active: false,
    startY: 0,
    baseTranslate: 0,
  });

  const touchHandoffRef = useRef<{
    tracking: boolean;
    startY: number;
  }>({
    tracking: false,
    startY: 0,
  });

  useLayoutEffect(() => {
    const parent = sheetRef.current?.parentElement;
    if (!parent) return;
    const sync = () => {
      const nextH = parent.clientHeight;
      if (nextH > 0 && nextH !== lastHeightRef.current) {
        lastHeightRef.current = nextH;
        setAnimateTransition(false);
        setStageHeight(nextH);
      }
    };
    sync();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(sync);
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (prevDetentRef.current !== detent) {
      prevDetentRef.current = detent;
      setAnimateTransition(true);
    }
  }, [detent]);

  const maxSheetHeight = Math.max(280, stageHeight - TOP_CLEARANCE_PX);
  const halfVisibleHeight = Math.max(
    PEEK_HEIGHT_PX + 72,
    Math.min(maxSheetHeight - 40, Math.round(stageHeight * 0.52)),
  );

  const detentToTranslate = (d: MapSheetDetent): number => {
    if (d === 'full') return 0;
    if (d === 'half') return Math.max(0, maxSheetHeight - halfVisibleHeight);
    return Math.max(0, maxSheetHeight - PEEK_HEIGHT_PX);
  };

  const settledTranslate = detentToTranslate(detent);
  const currentTranslate = dragOffsetPx ?? settledTranslate;

  const visibleHeight =
    detent === 'peek'
      ? PEEK_HEIGHT_PX
      : detent === 'half'
        ? halfVisibleHeight
        : maxSheetHeight;
  const listMaxHeight = Math.max(110, visibleHeight - HEADER_HEIGHT_PX);

  const featuredStation =
    stations.find((s) => s.id === highlightedStationId) ?? stations[0] ?? null;

  const openStationsCount = stations.filter((s) => s.availablePorts > 0).length;

  const verdictLine = (() => {
    if (stations.length === 0) return 'No matching stations';
    if (detent === 'peek' && featuredStation) {
      if (featuredStation.availablePorts === 0) {
        return `Full now · ${openStationsCount} other stations open`;
      }
      return `${formatAvailabilityCue(featuredStation)} · ${featuredStation.driveMinutes} min away`;
    }
    if (openStationsCount === 0) return 'All listed stations are full';
    return `${openStationsCount} open stations nearby`;
  })();

  const handleDragStart = (clientY: number) => {
    dragStateRef.current = {
      active: true,
      startY: clientY,
      baseTranslate: detentToTranslate(detent),
    };
    setDragOffsetPx(detentToTranslate(detent));
  };

  const handleDragMove = (clientY: number) => {
    if (!dragStateRef.current.active) return;
    const delta = clientY - dragStateRef.current.startY;
    const minT = 0;
    const maxT = detentToTranslate('peek');
    const clamped = Math.max(minT, Math.min(maxT, dragStateRef.current.baseTranslate + delta));
    setDragOffsetPx(clamped);
  };

  const handleDragEnd = (clientY: number) => {
    if (!dragStateRef.current.active) return;
    const delta = clientY - dragStateRef.current.startY;
    const finalT = dragOffsetPx ?? dragStateRef.current.baseTranslate;
    dragStateRef.current.active = false;
    setAnimateTransition(true);
    setDragOffsetPx(null);

    // Quick swipe gesture bias
    if (Math.abs(delta) > 36) {
      if (delta < 0) {
        onDetentChange(detent === 'peek' ? 'half' : 'full');
        return;
      }
      onDetentChange(detent === 'full' ? 'half' : 'peek');
      return;
    }

    // Snap to closest detent
    const candidates: MapSheetDetent[] = ['full', 'half', 'peek'];
    let closest: MapSheetDetent = detent;
    let bestDist = Infinity;
    for (const c of candidates) {
      const dist = Math.abs(finalT - detentToTranslate(c));
      if (dist < bestDist) {
        bestDist = dist;
        closest = c;
      }
    }
    onDetentChange(closest);
  };

  const handleCycleDetent = () => {
    if (detent === 'peek') onDetentChange('half');
    else if (detent === 'half') onDetentChange('full');
    else onDetentChange('peek');
  };

  const visibleCards = detent === 'peek' ? (featuredStation ? [featuredStation] : []) : stations;

  return (
    <section
      ref={sheetRef}
      aria-label="Nearby EV charging stations"
      style={{
        height: `${maxSheetHeight}px`,
        transform: `translate3d(0, ${currentTranslate}px, 0)`,
      }}
      className={[
        'absolute inset-x-0 bottom-0 z-20 rounded-t-[24px] bg-surface border-t border-line shadow-sheet flex flex-col',
        dragOffsetPx !== null || !animateTransition ? 'detent-sheet-dragging' : 'detent-sheet',
      ].join(' ')}
    >
      {/* Subtle top handle + 1-line human verdict + detent toggle */}
      <div
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          handleDragStart(e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragStateRef.current.active) handleDragMove(e.clientY);
        }}
        onPointerUp={(e) => {
          if (dragStateRef.current.active) {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            handleDragEnd(e.clientY);
          }
        }}
        className="shrink-0 px-4 pt-2.5 pb-1 border-b border-line select-none touch-none cursor-grab active:cursor-grabbing"
      >
        <div className="flex justify-center pb-1">
          <span className="w-9 h-[4px] rounded-full bg-ink/20" aria-hidden="true" />
        </div>

        <div className="flex items-center justify-between gap-2 min-h-[44px]">
          <p className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink leading-[1.4] truncate tabular-nums">
            {verdictLine}
          </p>

          <button
            type="button"
            onClick={handleCycleDetent}
            aria-label={
              detent === 'full' ? 'Collapse list back to map' : 'Expand charging stations list'
            }
            className="min-h-[44px] min-w-[44px] px-2.5 -mr-1.5 rounded-xl inline-flex items-center justify-center gap-1 text-[12.5px] font-semibold leading-[1.4] text-accent hover:bg-surface-hover transition-colors duration-150 shrink-0 tabular-nums"
          >
            <span>
              {detent === 'peek'
                ? `${stations.length} ${stations.length === 1 ? 'station' : 'stations'}`
                : detent === 'half'
                  ? 'Show all'
                  : 'Map'}
            </span>
            {detent === 'full' ? (
              <ChevronDown className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <ChevronUp className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Sheet Body: 1 featured peek card in peek mode, scrollable 3-cue cards in half/full */}
      <div
        ref={listRef}
        data-native-scroll="true"
        style={{ maxHeight: `${listMaxHeight}px` }}
        onTouchStart={(e) => {
          const el = listRef.current;
          if (!el || el.scrollTop > 0 || e.touches.length !== 1) return;
          touchHandoffRef.current = { tracking: true, startY: e.touches[0].clientY };
        }}
        onTouchMove={(e) => {
          if (!touchHandoffRef.current.tracking || e.touches.length !== 1) return;
          const el = listRef.current;
          const cy = e.touches[0].clientY;
          const dy = cy - touchHandoffRef.current.startY;
          if (el && el.scrollTop <= 0 && dy > 10) {
            if (!dragStateRef.current.active) {
              handleDragStart(touchHandoffRef.current.startY);
            }
            handleDragMove(cy);
          } else if (dy < -6) {
            touchHandoffRef.current.tracking = false;
          }
        }}
        onTouchEnd={(e) => {
          touchHandoffRef.current.tracking = false;
          if (dragStateRef.current.active) {
            const endY = e.changedTouches[0]?.clientY ?? dragStateRef.current.startY;
            handleDragEnd(endY);
          }
        }}
        className="overflow-y-auto overscroll-contain no-scrollbar px-3.5 py-2.5 space-y-2"
      >
        {stations.length === 0 ? (
          <div className="rounded-2xl border border-line bg-canvas p-4 text-center space-y-2.5">
            <p className="text-[13.5px] font-medium text-ink leading-[1.4]">
              No stations match these filters
            </p>
            {hasActiveFilter && (
              <Button
                variant="secondary"
                icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
                onClick={onResetFilters}
              >
                Show all stations
              </Button>
            )}
          </div>
        ) : (
          visibleCards.map((station) => {
            const isHighlighted = station.id === highlightedStationId;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => onSelectStation(station)}
                className={[
                  'relative overflow-hidden w-full min-h-[76px] text-left rounded-2xl border px-3.5 py-3 flex items-center justify-between gap-3',
                  'transition-[transform,background-color,border-color] duration-150 active:scale-[0.99]',
                  isHighlighted && detent !== 'peek'
                    ? 'bg-accent-soft/45 border-accent'
                    : 'bg-canvas border-line hover:border-line-strong hover:bg-surface-hover',
                ].join(' ')}
              >
                {isHighlighted && pinSelectTick > 0 && (
                  <span
                    key={`peek-arrival-${station.id}-${pinSelectTick}`}
                    aria-hidden="true"
                    className="arrival-highlight-overlay pointer-events-none absolute inset-0 rounded-2xl bg-accent/15"
                  />
                )}
                {/* Strictly 3 scannable human cues: (1) Station name, (2) Availability, (3) Drive + charge outcome */}
                <div className="min-w-0 space-y-1.5">
                  <div className="text-[15px] font-semibold tracking-[-0.01em] text-ink leading-[1.35] truncate">
                    {station.name}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge
                      tone={stationTone(station)}
                      label={formatAvailabilityCue(station)}
                    />
                    <span className="text-[12.5px] font-medium text-ink-muted leading-[1.4] tabular-nums">
                      {station.driveMinutes} min · {station.speedSummary}
                    </span>
                  </div>
                </div>

                <ChevronRight
                  className="w-4 h-4 shrink-0 text-ink-subtle"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
