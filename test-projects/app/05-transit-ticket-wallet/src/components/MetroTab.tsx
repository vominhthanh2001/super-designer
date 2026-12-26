import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Crosshair,
  MapPin,
  QrCode,
  Search,
  TramFront,
  X,
} from 'lucide-react';
import {
  computeMetroQuote,
  formatUsdPlain,
  METRO_LINE_1_STATIONS,
} from '../data/transitData';
import { MetroSpatialMap, SheetDetent } from './MetroSpatialMap';
import { QrPassPayload } from './QrPassSheet';
import { Button } from './ui/Button';

interface MetroTabProps {
  onOpenMetroQr: (payload: QrPassPayload) => void;
}

const QUICK_DEST_INDICES = [5, 4, 11, 13, 0];

export const MetroTab: React.FC<MetroTabProps> = ({ onOpenMetroQr }) => {
  const [fromIdx, setFromIdx] = useState(0); // Central Station
  const [toIdx, setToIdx] = useState(5); // Eastwood
  const [selectionTarget, setSelectionTarget] = useState<'from' | 'to'>('to');
  const [detent, setDetent] = useState<SheetDetent>('peek');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [recenterNonce, setRecenterNonce] = useState(0);
  const [dropdownRect, setDropdownRect] = useState<{
    left: number;
    top: number;
    width: number;
    maxHeight: number;
  } | null>(null);

  const searchBarRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchMenuRef = useRef<HTMLDivElement>(null);
  const sheetDragStartY = useRef<number | null>(null);

  const isSearchDropdownOpen = searchFocused && searchQuery.trim().length > 0;

  const syncSearchDropdownRect = useCallback(() => {
    const bar = searchBarRef.current;
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    const pad = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(r.width, vw - pad * 2);
    const left = Math.max(pad, Math.min(vw - width - pad, r.left));
    const top = r.bottom + 6;
    const maxHeight = Math.max(120, Math.min(260, vh - top - 16));
    setDropdownRect({ left, top, width, maxHeight });
  }, []);

  useEffect(() => {
    if (!isSearchDropdownOpen) return;
    syncSearchDropdownRect();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !searchBarRef.current?.contains(target) &&
        !searchMenuRef.current?.contains(target)
      ) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('resize', syncSearchDropdownRect);
    window.addEventListener('scroll', syncSearchDropdownRect, true);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('resize', syncSearchDropdownRect);
      window.removeEventListener('scroll', syncSearchDropdownRect, true);
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isSearchDropdownOpen, syncSearchDropdownRect]);

  const fromStation = METRO_LINE_1_STATIONS[fromIdx];
  const toStation = METRO_LINE_1_STATIONS[toIdx];
  const quote = useMemo(() => computeMetroQuote(fromIdx, toIdx), [fromIdx, toIdx]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return METRO_LINE_1_STATIONS.filter(
      (st) =>
        st.name.toLowerCase().includes(q) ||
        st.district.toLowerCase().includes(q) ||
        st.landmark.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSelectStation = (idx: number, explicitTarget?: 'from' | 'to') => {
    const target = explicitTarget ?? selectionTarget;
    if (target === 'from') {
      setFromIdx(idx);
      if (idx === toIdx) {
        setToIdx(idx === METRO_LINE_1_STATIONS.length - 1 ? idx - 1 : idx + 1);
      }
      setSelectionTarget('to');
    } else {
      if (idx === fromIdx) {
        setFromIdx(idx === 0 ? 1 : idx - 1);
      }
      setToIdx(idx);
    }
    setSearchQuery('');
    setSearchFocused(false);
  };

  const handleSwap = () => {
    setFromIdx(toIdx);
    setToIdx(fromIdx);
  };

  const handleCycleDetent = () => {
    setDetent((curr) => (curr === 'peek' ? 'half' : curr === 'half' ? 'full' : 'peek'));
  };

  const handleSheetHandlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    sheetDragStartY.current = e.clientY;
  };

  const handleSheetHandlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (sheetDragStartY.current === null) return;
    const dy = e.clientY - sheetDragStartY.current;
    sheetDragStartY.current = null;
    if (Math.abs(dy) < 24) return;
    if (dy < 0) {
      setDetent((curr) => (curr === 'peek' ? 'half' : 'full'));
    } else {
      setDetent((curr) => (curr === 'full' ? 'half' : 'peek'));
    }
  };

  const handleOpenTapPass = () => {
    const code = `M1-${String(fromIdx + 1).padStart(2, '0')}${String(toIdx + 1).padStart(2, '0')}`;
    const direction = toIdx >= fromIdx ? 'Eastbound' : 'Westbound';
    onOpenMetroQr({
      id: `metro-${fromStation.code}-${toStation.code}`,
      title: 'METRO LINE 1 PASS',
      routeLine: `${fromStation.shortName} → ${toStation.shortName}`,
      operator: 'Metro Line 1',
      code,
      pnr: `M1${fromStation.code}${toStation.code}`,
      gateTitle: 'Direction',
      gateValue: direction,
      seatTitle: 'Trip',
      seatValue: `${quote.stops} stops · ~${quote.minutes}m`,
      timeTitle: 'Fare',
      timeValue: formatUsdPlain(quote.fareUsd),
      passenger: 'Next train in ~4 min · Scan at entry & exit gates',
      qrData: `WAYPASS|METRO-L1|${fromStation.code}-${toStation.code}|STOPS:${quote.stops}|USD:${quote.fareUsd.toFixed(2)}`,
      offlineReady: true,
    });
  };

  const directionLabel = toIdx >= fromIdx ? 'Eastbound' : 'Westbound';

  // GPU-only translate3d positions for the 3 detents
  const sheetTransformStyle =
    detent === 'full'
      ? 'translate3d(0, 0%, 0)'
      : detent === 'half'
      ? 'translate3d(0, 44%, 0)'
      : 'translate3d(0, calc(100% - 188px), 0)';

  const undergroundStations = METRO_LINE_1_STATIONS.filter((s) => s.type === 'underground');
  const elevatedStations = METRO_LINE_1_STATIONS.filter((s) => s.type === 'elevated');

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#EFECE4]">
      {/* LAYER 0: FULL-BLEED EDGE-TO-EDGE SPATIAL MAP */}
      <MetroSpatialMap
        fromIndex={fromIdx}
        toIndex={toIdx}
        selectionTarget={selectionTarget}
        detent={detent}
        recenterNonce={recenterNonce}
        onSelectStation={(idx) => handleSelectStation(idx)}
      />

      {/* LAYER 1: SINGLE FLOATING SEARCH PILL + 1-TAP DESTINATION CHIPS */}
      <div className="absolute top-0 left-0 right-0 z-30 px-3.5 pt-safe-top pointer-events-none">
        <div className="pointer-events-auto relative">
          <div
            ref={searchBarRef}
            className="h-11 min-h-[44px] rounded-full bg-card border border-line-strong shadow-popover px-3.5 flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && isSearchDropdownOpen) {
                  e.preventDefault();
                  e.stopPropagation();
                  setSearchFocused(false);
                }
              }}
              placeholder="Search Line 1 stations..."
              aria-label="Search Metro Line 1 stations"
              className="flex-1 min-w-0 h-full min-h-[44px] bg-transparent text-base text-ink placeholder:text-ink-muted/85 leading-[1.4] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear station search"
                className="h-11 w-11 -mr-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-ink-muted hover:text-ink"
              >
                <X className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              </button>
            ) : (
              <span className="font-mono text-[11px] font-semibold text-accent-ink px-2 py-1 rounded-full bg-accent-soft leading-[1.4] shrink-0">
                14 stops
              </span>
            )}
          </div>

          {/* Viewport-clamped portaled station search dropdown */}
          {isSearchDropdownOpen &&
            dropdownRect &&
            typeof document !== 'undefined' &&
            createPortal(
              <div
                ref={searchMenuRef}
                role="listbox"
                data-popover="station-search"
                aria-label="Metro station search results"
                style={{
                  position: 'fixed',
                  left: `${dropdownRect.left}px`,
                  top: `${dropdownRect.top}px`,
                  width: `${dropdownRect.width}px`,
                  maxHeight: `${dropdownRect.maxHeight}px`,
                }}
                className="z-[90] rounded-[14px] bg-card border border-line-strong shadow-popover p-1.5 overflow-y-auto overscroll-contain"
              >
                {searchMatches.length === 0 ? (
                  <p className="px-3 py-3 text-[13px] text-ink-muted leading-[1.45]">
                    No matching stations. Try Eastwood, River Crossing, or Tech District.
                  </p>
                ) : (
                  searchMatches.map((st) => {
                    const est = computeMetroQuote(fromIdx, st.index);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        role="option"
                        aria-selected={st.index === toIdx}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelectStation(st.index, 'to')}
                        className="w-full min-h-[44px] min-w-[44px] px-3 py-2 rounded-[10px] text-left flex items-center justify-between gap-2 hover:bg-subtle transition-colors duration-100"
                      >
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold text-ink leading-[1.4] truncate">
                            {st.name}
                          </div>
                          <div className="text-[12px] text-ink-muted leading-[1.4] truncate">
                            {st.landmark}
                          </div>
                        </div>
                        <span className="font-mono text-[12px] font-semibold text-accent-ink tabular-nums shrink-0 leading-[1.4]">
                          {st.index === fromIdx ? 'Origin' : `${est.minutes}m · ${formatUsdPlain(est.fareUsd)}`}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>,
              document.body
            )}
        </div>

        {/* 1-tap quick destination chips */}
        <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1 pointer-events-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {QUICK_DEST_INDICES.map((idx) => {
            const st = METRO_LINE_1_STATIONS[idx];
            if (idx === fromIdx) return null;
            const est = computeMetroQuote(fromIdx, idx);
            const active = idx === toIdx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  handleSelectStation(idx, 'to');
                  if (detent === 'full') setDetent('peek');
                }}
                className={[
                  'h-11 min-h-[44px] px-3 py-1.5 rounded-full border shrink-0',
                  'inline-flex items-center gap-1.5 text-[12.5px] font-semibold leading-[1.4] whitespace-nowrap',
                  'transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.98]',
                  active
                    ? 'bg-graphite text-graphite-ink border-graphite shadow-card'
                    : 'bg-card text-ink border-line-strong shadow-card hover:bg-subtle',
                ].join(' ')}
              >
                <span>{st.shortName}</span>
                <span
                  className={`font-mono text-[11.5px] tabular-nums ${
                    active ? 'text-accent-bright' : 'text-ink-muted'
                  }`}
                >
                  {est.minutes}m
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* LAYER 2: COMPACT RIGHT-EDGE MAP CONTROLS (Hidden in full sheet detent) */}
      {detent !== 'full' && (
        <div className="absolute right-3.5 top-[122px] z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setRecenterNonce((n) => n + 1)}
            aria-label="Center active route on map"
            title="Center route"
            className="h-11 w-11 min-h-[44px] min-w-[44px] rounded-[12px] bg-card border border-line-strong shadow-popover text-ink inline-flex items-center justify-center hover:bg-subtle active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            <Crosshair className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap origin and destination"
            title="Swap direction"
            className="h-11 w-11 min-h-[44px] min-w-[44px] rounded-[12px] bg-card border border-line-strong shadow-popover text-ink inline-flex items-center justify-center hover:bg-subtle active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            <ArrowUpDown className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* LAYER 3: 3-DETENT PEEKABLE BOTTOM SHEET (peek -> half -> full) */}
      <section
        aria-label="Metro Line 1 route summary"
        style={{
          height: 'calc(100% - 118px)',
          transform: sheetTransformStyle,
        }}
        className="peek-sheet absolute inset-x-0 bottom-0 z-20 bg-card border-t border-line-strong rounded-t-[22px] shadow-sheet flex flex-col overflow-hidden"
      >
        {/* Tactile grabber & detent switcher */}
        <div
          onPointerDown={handleSheetHandlePointerDown}
          onPointerUp={handleSheetHandlePointerUp}
          className="shrink-0 px-4 pt-2 pb-1 flex items-center justify-between gap-2 border-b border-line/70 cursor-grab active:cursor-grabbing"
        >
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-accent-ink leading-[1.4]">
            <TramFront className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Next train in ~4 min</span>
          </div>

          <button
            type="button"
            onClick={handleCycleDetent}
            aria-label={
              detent === 'peek'
                ? 'Expand route details'
                : detent === 'half'
                ? 'View all 14 stations'
                : 'Collapse sheet to map'
            }
            className="h-11 min-h-[44px] px-2.5 -my-1.5 rounded-[10px] inline-flex items-center gap-1 text-[12px] font-semibold text-ink-secondary hover:text-ink hover:bg-subtle transition-colors duration-150"
          >
            <span>
              {detent === 'peek' ? 'Details' : detent === 'half' ? 'All 14 stops' : 'Show map'}
            </span>
            {detent === 'full' ? (
              <ChevronDown className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <ChevronUp className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* ALWAYS-VISIBLE PEEK SUMMARY (3 cues + instant QR gate button) */}
        <div className="shrink-0 px-4 pt-3 pb-3.5 bg-card border-b border-line space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[16px] font-bold text-ink tracking-[-0.015em] leading-[1.35] truncate">
                {fromStation.shortName} → {toStation.shortName}
              </h2>
              <p className="text-[13px] text-ink-secondary leading-[1.45] mt-0.5 tabular-nums">
                {quote.stops} stops · ~{quote.minutes} min · {directionLabel}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-[16px] font-bold text-accent-ink tabular-nums leading-[1.35]">
                {formatUsdPlain(quote.fareUsd)}
              </div>
              <div className="text-[11.5px] text-ink-muted leading-[1.4]">Single ride</div>
            </div>
          </div>

          <Button
            variant="accent"
            fullWidth
            icon={<QrCode className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />}
            onClick={handleOpenTapPass}
          >
            Show Gate QR · {formatUsdPlain(quote.fareUsd)}
          </Button>
        </div>

        {/* EXPANDED BODY (visible in half & full detents) */}
        <div
          aria-hidden={detent === 'peek'}
          className={[
            'flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-4 phone-scroll',
            detent === 'peek' ? 'invisible pointer-events-none' : 'visible',
          ].join(' ')}
        >
          {/* From / To direct pick toggles */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectionTarget('from')}
              className={[
                'min-h-[44px] rounded-[12px] border px-3 py-2 text-left transition-colors duration-150',
                selectionTarget === 'from'
                  ? 'bg-graphite text-graphite-ink border-graphite'
                  : 'bg-subtle/70 text-ink border-line hover:bg-subtle',
              ].join(' ')}
            >
              <div
                className={`text-[11px] font-semibold uppercase tracking-[0.04em] leading-[1.4] ${
                  selectionTarget === 'from' ? 'text-accent-bright' : 'text-ink-muted'
                }`}
              >
                From {selectionTarget === 'from' ? '· Selecting' : ''}
              </div>
              <div className="text-[13.5px] font-bold leading-[1.4] truncate mt-0.5">
                {fromStation.name}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectionTarget('to')}
              className={[
                'min-h-[44px] rounded-[12px] border px-3 py-2 text-left transition-colors duration-150',
                selectionTarget === 'to'
                  ? 'bg-graphite text-graphite-ink border-graphite'
                  : 'bg-subtle/70 text-ink border-line hover:bg-subtle',
              ].join(' ')}
            >
              <div
                className={`text-[11px] font-semibold uppercase tracking-[0.04em] leading-[1.4] ${
                  selectionTarget === 'to' ? 'text-accent-bright' : 'text-ink-muted'
                }`}
              >
                To {selectionTarget === 'to' ? '· Selecting' : ''}
              </div>
              <div className="text-[13.5px] font-bold leading-[1.4] truncate mt-0.5">
                {toStation.name}
              </div>
            </button>
          </div>

          {/* Exit & shuttle guidance for chosen destination */}
          <div className="rounded-[12px] border border-line bg-canvas p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-ink leading-[1.4]">
                Arriving at {toStation.shortName}
              </span>
              <span className="font-mono text-[11.5px] font-semibold text-ink-muted tabular-nums leading-[1.4]">
                Every 8 min
              </span>
            </div>
            <div className="ml-1 pl-3 border-l border-line-strong space-y-1.5 text-[12.5px] text-ink-secondary leading-[1.45]">
              <p>
                <strong className="font-semibold text-ink">Exit:</strong> {toStation.exitHint}
              </p>
              <p>
                <strong className="font-semibold text-ink">Connections:</strong>{' '}
                {toStation.busConnections}
              </p>
            </div>
          </div>

          {/* Full 14-station list */}
          <div className="space-y-3 pb-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[13.5px] font-bold text-ink leading-[1.4]">
                Line 1 Stations (14 stops)
              </h3>
              <span className="text-[12px] text-accent-ink font-medium leading-[1.4]">
                Tap to set {selectionTarget === 'from' ? 'origin' : 'destination'}
              </span>
            </div>

            {[
              { title: 'Underground · Downtown Core (3 stops)', list: undergroundStations },
              { title: 'Elevated · Midtown & East Corridor (11 stops)', list: elevatedStations },
            ].map((group) => (
              <div key={group.title} className="space-y-1.5">
                <div className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-ink-muted leading-[1.4]">
                  {group.title}
                </div>
                <div className="ml-1.5 pl-3 border-l border-line-strong space-y-1.5">
                  {group.list.map((st) => {
                    const isFrom = st.index === fromIdx;
                    const isTo = st.index === toIdx;
                    const est = computeMetroQuote(fromIdx, st.index);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleSelectStation(st.index)}
                        className={[
                          'w-full min-h-[48px] px-3 py-2 rounded-[10px] border text-left',
                          'flex items-center justify-between gap-2.5 transition-colors duration-100',
                          isFrom || isTo
                            ? 'bg-graphite text-graphite-ink border-graphite'
                            : 'bg-canvas text-ink border-line hover:bg-subtle',
                        ].join(' ')}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <MapPin
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isTo
                                ? 'text-accent-bright'
                                : isFrom
                                ? 'text-graphite-ink'
                                : 'text-ink-muted'
                            }`}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-semibold leading-[1.4] truncate">
                              {st.name}
                            </div>
                            <div
                              className={`text-[12px] leading-[1.4] truncate ${
                                isFrom || isTo ? 'text-graphite-muted' : 'text-ink-muted'
                              }`}
                            >
                              {st.landmark}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`font-mono text-[12px] font-semibold tabular-nums shrink-0 leading-[1.4] ${
                            isTo
                              ? 'text-accent-bright'
                              : isFrom
                              ? 'text-graphite-ink'
                              : 'text-ink-secondary'
                          }`}
                        >
                          {isFrom ? 'Origin' : isTo ? `${est.minutes}m · Dest` : `${est.minutes}m`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
