import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CarFront,
  Crosshair,
  Map as MapIcon,
  MapPin,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {
  EV_STATIONS,
  FILTER_CHIPS,
  formatUsd,
  INITIAL_ACTIVE_SESSION,
  INITIAL_RECEIPTS,
  rangeMiFromPercent,
  VEHICLE_PROFILE,
  type ActiveChargeSession,
  type ChargingReceipt,
  type EvStation,
  type FilterChipId,
  type PreviewMode,
  type StationConnector,
} from './data/evData';
import { ChargingSessionTab } from './components/ChargingSessionTab';
import { CityEvMap, type MapSheetDetent } from './components/CityEvMap';
import { HistoryTab } from './components/HistoryTab';
import { MapPeekSheet } from './components/MapPeekSheet';
import { StationSheet } from './components/StationSheet';
import { VehicleTab } from './components/VehicleTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { Button, type ButtonActionState } from './components/ui/Button';
import { PhonePortalContext } from './components/ui/OverlaySurface';
import { PageTransition } from './components/ui/PageTransition';
import { SkeletonBlock } from './components/ui/Skeleton';
import { ToastHost, type ToastNotice } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

type TabId = 'map' | 'session' | 'history' | 'vehicle';

const NAV_TABS: { id: TabId; label: string; icon: typeof MapIcon }[] = [
  { id: 'map', label: 'Map', icon: MapIcon },
  { id: 'session', label: 'Charging', icon: Zap },
  { id: 'history', label: 'History', icon: ReceiptText },
  { id: 'vehicle', label: 'My EV', icon: CarFront },
];

const TAB_TITLES: Record<Exclude<TabId, 'map'>, string> = {
  session: 'Charging',
  history: 'Charging History',
  vehicle: 'My EV',
};

function formatClockTime(date: Date): string {
  const rawHours = date.getHours();
  const suffix = rawHours >= 12 ? 'PM' : 'AM';
  const hours = rawHours % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} ${suffix}`;
}

function renderTabSkeleton(tab: Exclude<TabId, 'map'>) {
  if (tab === 'history') {
    return (
      <div className="px-4 py-3.5 space-y-3.5" aria-label="Loading charging history">
        <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
          <SkeletonBlock className="h-5 w-56" />
          <SkeletonBlock className="h-3.5 w-44" />
          <div className="grid grid-cols-4 gap-3 items-end h-[110px] pt-3">
            <SkeletonBlock className="h-16 w-full rounded-t-xl" />
            <SkeletonBlock className="h-20 w-full rounded-t-xl" />
            <SkeletonBlock className="h-24 w-full rounded-t-xl" />
            <SkeletonBlock className="h-18 w-full rounded-t-xl" />
          </div>
        </div>
        <SkeletonBlock className="h-11 w-full rounded-xl" />
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-line bg-surface p-3.5 flex justify-between"
          >
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-40" />
              <SkeletonBlock className="h-3.5 w-24" />
            </div>
            <SkeletonBlock className="h-4 w-20" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="px-4 py-3.5 space-y-3.5" aria-label="Loading session data">
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
        <SkeletonBlock className="h-4 w-40" />
        <SkeletonBlock className="h-6 w-60" />
        <SkeletonBlock className="h-10 w-32" />
        <SkeletonBlock className="h-3.5 w-full rounded-full" />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <SkeletonBlock className="h-11 w-full" />
          <SkeletonBlock className="h-11 w-full" />
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-2.5">
        <SkeletonBlock className="h-4 w-44" />
        <SkeletonBlock className="h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('map');
  const [mapQuery, setMapQuery] = useState('');
  const [activeChip, setActiveChip] = useState<FilterChipId>('all');
  const [sheetDetent, setSheetDetent] = useState<MapSheetDetent>('peek');
  const [recenterTick, setRecenterTick] = useState(0);

  // Passive real connectivity detection
  const [browserOffline, setBrowserOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [previewMode, setPreviewMode] = useState<PreviewMode>('normal');

  const [selectedStation, setSelectedStation] = useState<EvStation | null>(null);
  const [highlightedStationId, setHighlightedStationId] = useState<string | null>(
    EV_STATIONS[0].id,
  );
  const [activeSession, setActiveSession] = useState<ActiveChargeSession | null>(
    INITIAL_ACTIVE_SESSION,
  );
  const [lastStoppedSummary, setLastStoppedSummary] = useState<{
    stationName: string;
    addedMi: number;
    totalUsd: number;
  } | null>(null);
  const [receipts, setReceipts] = useState<ChargingReceipt[]>(INITIAL_RECEIPTS);

  const [faceIdLockEnabled, setFaceIdLockEnabled] = useState(true);
  const [guestMode, setGuestMode] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>(VEHICLE_PROFILE.defaultPayment);

  // Spatial causality ticks & arrival tracking
  const [pinSelectTick, setPinSelectTick] = useState(0);
  const [sessionPulseTick, setSessionPulseTick] = useState(0);
  const [historyPulseTick, setHistoryPulseTick] = useState(0);
  const [latestReceiptId, setLatestReceiptId] = useState<string | null>(null);
  const [hasUnseenReceipt, setHasUnseenReceipt] = useState(false);

  const [retryState, setRetryState] = useState<ButtonActionState>('idle');
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);

  const feedRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  useSmoothScroll(feedRef);

  useEffect(() => {
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const isOffline = browserOffline || previewMode === 'offline';
  const isLoading = previewMode === 'loading';
  const isForcedEmpty = previewMode === 'empty';

  // Deterministic live charging progression (stops automatically when idle/target reached)
  useEffect(() => {
    if (!activeSession || isOffline || isLoading) return;
    if (activeSession.currentPercent >= activeSession.targetPercent) return;

    const id = window.setInterval(() => {
      setActiveSession((prev) => {
        if (!prev || prev.currentPercent >= prev.targetPercent) return prev;
        const nextKwh = Number((prev.kwhDelivered + 0.3).toFixed(1));
        const addedPct = Math.floor((nextKwh / VEHICLE_PROFILE.batteryKwh) * 100);
        const nextPct = Math.min(prev.targetPercent, prev.startPercent + addedPct);
        return {
          ...prev,
          kwhDelivered: nextKwh,
          currentPercent: Math.max(prev.currentPercent, nextPct),
        };
      });
    }, 2800);

    return () => window.clearInterval(id);
  }, [activeSession?.sessionCode, activeSession?.targetPercent, isOffline, isLoading]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (notice: ToastNotice, durationMs = 5200) => {
    setToast(notice);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), durationMs);
  };

  const filteredStations = useMemo(() => {
    const q = mapQuery.trim().toLowerCase();
    return EV_STATIONS.filter((st) => {
      if (activeChip === 'available' && st.availablePorts === 0) return false;
      if (activeChip === 'fast20' && st.fastChargeMinutes > 20) return false;
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.address.toLowerCase().includes(q) ||
        st.districtName.toLowerCase().includes(q)
      );
    });
  }, [activeChip, mapQuery]);

  const matchedIds = useMemo(
    () => new Set(filteredStations.map((st) => st.id)),
    [filteredStations],
  );

  // Keep highlighted station synced with search/filter results
  useEffect(() => {
    if (filteredStations.length === 0) return;
    if (!highlightedStationId || !matchedIds.has(highlightedStationId)) {
      setHighlightedStationId(filteredStations[0].id);
    }
  }, [filteredStations, highlightedStationId, matchedIds]);

  const isRoleLocked = guestMode && faceIdLockEnabled;

  const handleOpenStation = (station: EvStation) => {
    setHighlightedStationId(station.id);
    setPinSelectTick((t) => t + 1);
    setSelectedStation(station);
  };

  const handleStartSession = (
    station: EvStation,
    connector: StationConnector,
    manualCode?: string,
  ) => {
    const startedAt = formatClockTime(new Date());
    const nextSession: ActiveChargeSession = {
      sessionCode: manualCode
        ? `VW-${manualCode}`
        : `VW-2612-${String(Math.floor(100 + Math.random() * 899))}`,
      stationId: station.id,
      stationName: station.name,
      stationCode: station.code,
      connectorId: connector.id,
      bayName: connector.bayName,
      humanSpeedLabel: connector.powerKw >= 120 ? 'Fast charging' : 'Steady charging',
      techSpec: `${connector.standard} · ${connector.powerKw} kW`,
      targetPercent: 80,
      startPercent: 34,
      currentPercent: 36,
      powerKw: Math.min(connector.powerKw, VEHICLE_PROFILE.maxDcKw, 148.0),
      kwhDelivered: 1.6,
      pricePerKwh: connector.pricePerKwh,
      elapsedMinutes: 1,
      startedAt,
      paymentMethod,
    };
    setActiveSession(nextSession);
    setSessionPulseTick((t) => t + 1);
    setSelectedStation(null);
    setActiveTab('session');
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleStopSession = () => {
    if (!activeSession) return;
    const snapshot = activeSession;
    const totalUsd = Number((snapshot.kwhDelivered * snapshot.pricePerKwh).toFixed(2));
    const addedMi = Math.max(
      3,
      rangeMiFromPercent(snapshot.currentPercent) - rangeMiFromPercent(snapshot.startPercent),
    );
    const createdReceiptId = `rc-live-${Date.now()}`;
    const newReceipt: ChargingReceipt = {
      id: createdReceiptId,
      receiptCode: `RC-2612-${snapshot.sessionCode.slice(-3)}9`,
      stationName: snapshot.stationName,
      stationCode: snapshot.stationCode,
      speedSummary: snapshot.humanSpeedLabel,
      techSpec: `${snapshot.bayName} · ${snapshot.techSpec}`,
      dateLabel: `Today · ${snapshot.startedAt}`,
      monthKey: '2026-12',
      durationMin: snapshot.elapsedMinutes,
      kwh: snapshot.kwhDelivered,
      energyCost: totalUsd,
      parkingFee: 0,
      promoDiscount: 0,
      totalUsd,
      paymentMethod: snapshot.paymentMethod,
      status: totalUsd === 0 ? 'promo_zero' : 'settled',
    };

    setLastStoppedSummary({
      stationName: snapshot.stationName,
      addedMi,
      totalUsd,
    });
    setReceipts((prev) => [newReceipt, ...prev]);
    setLatestReceiptId(createdReceiptId);
    setHasUnseenReceipt(true);
    setHistoryPulseTick((t) => t + 1);
    setActiveSession(null);

    showToast({
      id: createdReceiptId,
      tone: 'undo',
      message: `Charging stopped (${formatUsd(totalUsd)})`,
      undoLabel: 'Undo',
      onUndo: () => {
        setActiveSession(snapshot);
        setReceipts((prev) => prev.filter((r) => r.id !== createdReceiptId));
        setLastStoppedSummary(null);
        setLatestReceiptId((cur) => (cur === createdReceiptId ? null : cur));
        setHasUnseenReceipt(false);
      },
    });
  };

  const handleRetryConnection = () => {
    if (retryState !== 'idle') return;
    setRetryState('loading');
    window.setTimeout(() => {
      setRetryState('success');
      window.setTimeout(() => {
        setPreviewMode('normal');
        setBrowserOffline(typeof navigator !== 'undefined' ? !navigator.onLine : false);
        setRetryState('idle');
      }, 420);
    }, 500);
  };

  const handleTabSwitch = (nextTab: TabId) => {
    setActiveTab(nextTab);
    if (nextTab === 'history') {
      setHasUnseenReceipt(false);
    }
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleHighlightConsumed = useCallback(() => {
    setLatestReceiptId(null);
  }, []);

  const hasActiveFilter = activeChip !== 'all' || mapQuery.trim().length > 0;

  return (
    <div
      data-audience="consumer"
      data-surface-mode="operate"
      data-motion-style="optical-spatial"
      className="min-h-[100dvh] w-full bg-canvas sm:bg-studio sm:flex sm:items-center sm:justify-center sm:p-4"
    >
      <PhonePortalContext.Provider value={portalRoot}>
        {/* Mobile Phone Viewport Container (Full-bleed <640px, calibrated 430x844 frame >=640px) */}
        <div className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas overflow-hidden flex flex-col relative">
          {/* Calm safety-first offline strip (appears ONLY when truly offline) */}
          {isOffline && (
            <div className="shrink-0 relative z-30 bg-status-bad-bg border-b border-status-bad/25 safe-top-pad px-3.5 pb-2 flex items-center justify-between gap-2.5">
              <div className="flex items-start gap-2 min-w-0">
                <WifiOff
                  className="w-4 h-4 shrink-0 text-status-bad mt-0.5"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <p className="text-[12.5px] font-medium text-ink leading-[1.4]">
                  You are offline — your session and charging data remain safe.
                </p>
              </div>
              <Button
                variant="secondary"
                actionState={retryState}
                icon={<RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />}
                onClick={handleRetryConnection}
                className="shrink-0 px-3"
              >
                Retry
              </Button>
            </div>
          )}

          {/* Map Tab: Full-Bleed Edge-to-Edge Spatial Canvas + 1 Floating Search Pill + 3-Detent Peek Sheet */}
          {activeTab === 'map' ? (
            <main className="flex-1 min-h-0 relative overflow-hidden z-10">
              {/* Full-bleed interactive San Francisco EV map */}
              <CityEvMap
                stations={isForcedEmpty ? [] : EV_STATIONS}
                matchedStationIds={matchedIds}
                selectedStationId={selectedStation?.id ?? highlightedStationId}
                activeSessionStationId={activeSession?.stationId ?? null}
                pinSelectTick={pinSelectTick}
                sheetDetent={sheetDetent}
                recenterTick={recenterTick}
                onSelectStation={(st) => {
                  setHighlightedStationId(st.id);
                  setPinSelectTick((t) => t + 1);
                  if (sheetDetent !== 'peek') setSheetDetent('peek');
                  setSelectedStation(st);
                }}
                onTapMapBackground={() => {
                  if (sheetDetent !== 'peek') setSheetDetent('peek');
                }}
              />

              {/* Floating Top Overlay: 1 Search Pill + 1 GPS Action + 3 Unclipped Filter Chips */}
              <div
                className={[
                  'absolute inset-x-0 top-0 z-20 px-3 pb-1 space-y-1.5 pointer-events-none',
                  isOffline ? 'pt-2.5' : 'safe-top-pad',
                ].join(' ')}
              >
                <div className="pointer-events-auto flex items-center gap-1.5">
                  {/* Single floating search pill with bespoke VoltWay emblem */}
                  <div className="flex-1 min-w-0 h-11 min-h-[44px] rounded-full bg-[#FFFFFF] border border-[#131A18]/10 shadow-search pl-2 pr-2 flex items-center gap-1.5 focus-within:ring-2 focus-within:ring-accent/40">
                    <BrandLogo iconOnly size={24} />
                    <input
                      type="search"
                      value={mapQuery}
                      onChange={(e) => {
                        setMapQuery(e.target.value);
                        if (e.target.value.trim() && sheetDetent === 'peek') {
                          setSheetDetent('half');
                        }
                      }}
                      aria-label="Search EV chargers, streets, or districts in San Francisco"
                      placeholder="Search chargers or streets..."
                      className="flex-1 min-w-0 bg-transparent text-base tracking-[-0.02em] text-ink placeholder:text-ink-subtle focus:outline-none"
                    />
                    {mapQuery && (
                      <button
                        type="button"
                        onClick={() => setMapQuery('')}
                        aria-label="Clear station search"
                        className="w-11 h-11 min-h-[44px] -mr-2 rounded-full inline-flex items-center justify-center text-ink-subtle hover:text-ink shrink-0"
                      >
                        <X className="w-4 h-4" strokeWidth={1.6} />
                      </button>
                    )}
                  </div>

                  {/* Single contextual map action: Locate my vehicle (exact h-11 parity) */}
                  <button
                    type="button"
                    onClick={() => {
                      setRecenterTick((t) => t + 1);
                      setSheetDetent('peek');
                    }}
                    aria-label="Center map on current vehicle location"
                    className="w-11 h-11 min-h-[44px] rounded-full bg-[#FFFFFF] border border-[#131A18]/10 shadow-search inline-flex items-center justify-center text-accent hover:bg-surface-hover active:scale-[0.96] transition-[transform,background-color] duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                  >
                    <Crosshair className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>

                {/* 3 compact 1-tap human filter chips — generous room on 375px with zero clipping */}
                <div
                  className="pointer-events-auto flex items-center gap-2"
                  role="group"
                  aria-label="Quick charger filters"
                >
                  {FILTER_CHIPS.map((chip) => {
                    const active = activeChip === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setActiveChip(chip.id)}
                        className="group min-h-[44px] min-w-[44px] inline-flex items-center justify-center shrink-0 focus-visible:outline-none"
                      >
                        <span
                          className={[
                            'h-[35px] min-w-[44px] px-3.5 rounded-full border text-[13px] font-medium leading-[1.35] whitespace-nowrap inline-flex items-center justify-center shadow-chip',
                            'transition-[transform,background-color,border-color,color] duration-150 group-active:scale-[0.97]',
                            'group-focus-visible:ring-2 group-focus-visible:ring-accent/40',
                            active
                              ? 'bg-accent text-[#FAFBFB] border-accent'
                              : 'bg-[#FFFFFF] text-ink border-[#131A18]/10 group-hover:bg-surface-hover',
                          ].join(' ')}
                        >
                          {chip.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Map Loading / Empty / 3-Detent Peek Sheet */}
              {isLoading ? (
                <div
                  aria-label="Loading nearby chargers"
                  className="absolute inset-x-0 bottom-0 z-20 rounded-t-[24px] bg-surface border-t border-line shadow-sheet p-4 space-y-3"
                >
                  <div className="flex justify-center">
                    <span className="w-9 h-[4px] rounded-full bg-ink/20" aria-hidden="true" />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <SkeletonBlock className="h-4 w-44" />
                    <button
                      type="button"
                      onClick={() => setPreviewMode('normal')}
                      className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl text-[12px] font-semibold text-accent leading-[1.4] hover:bg-surface-hover"
                    >
                      Done
                    </button>
                  </div>
                  <div className="rounded-2xl border border-line bg-canvas p-3.5 space-y-2">
                    <SkeletonBlock className="h-4 w-44" />
                    <div className="flex items-center gap-2">
                      <SkeletonBlock className="h-6 w-24 rounded-full" />
                      <SkeletonBlock className="h-4 w-36" />
                    </div>
                  </div>
                </div>
              ) : isForcedEmpty ? (
                <div className="absolute inset-x-3.5 bottom-4 z-20 rounded-2xl border border-line-strong bg-surface p-5 text-center space-y-3 shadow-popover">
                  <MapPin
                    className="w-5 h-5 text-ink-subtle mx-auto"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h1 className="text-[15.5px] font-semibold text-ink leading-[1.35]">
                      No chargers in this area
                    </h1>
                    <p className="text-[13px] text-ink-muted leading-[1.45]">
                      Reset your map view to see open stations across San Francisco.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
                    onClick={() => {
                      setPreviewMode('normal');
                      setMapQuery('');
                      setActiveChip('all');
                    }}
                  >
                    Show all 6 SF stations
                  </Button>
                </div>
              ) : (
                <MapPeekSheet
                  stations={filteredStations}
                  highlightedStationId={highlightedStationId}
                  pinSelectTick={pinSelectTick}
                  detent={sheetDetent}
                  onDetentChange={setSheetDetent}
                  onSelectStation={handleOpenStation}
                  onResetFilters={() => {
                    setMapQuery('');
                    setActiveChip('all');
                  }}
                  hasActiveFilter={hasActiveFilter}
                />
              )}
            </main>
          ) : (
            <>
              {/* Clean 1-Title, 1-Action Consumer Mobile Header (ZERO Comboboxes, ZERO QA Chrome) */}
              <header
                className={[
                  'shrink-0 relative z-20 bg-surface border-b border-line px-4 pb-2.5 flex items-center justify-between gap-3',
                  isOffline ? 'pt-2.5' : 'safe-top-pad',
                ].join(' ')}
              >
                <div className="h-11 flex items-center min-w-0">
                  <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-ink leading-[1.35] truncate">
                    {TAB_TITLES[activeTab]}
                  </h1>
                </div>

                {activeSession && activeTab !== 'session' ? (
                  <Button
                    variant="primary"
                    icon={<Zap className="w-4 h-4" strokeWidth={1.6} />}
                    onClick={() => handleTabSwitch('session')}
                    className="shrink-0 px-3"
                    aria-label="Open active charging session"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="relative inline-flex w-1.5 h-1.5" aria-hidden="true">
                        <span className="live-badge-pulse absolute inset-0 rounded-full bg-[#A7F3D0]" />
                        <span className="relative w-1.5 h-1.5 rounded-full bg-[#A7F3D0]" />
                      </span>
                      <span className="font-mono tabular-nums text-[13px]">
                        {activeSession.currentPercent}%
                      </span>
                    </span>
                  </Button>
                ) : (
                  <div className="h-11 flex items-center shrink-0">
                    <BrandLogo compact size={24} />
                  </div>
                )}
              </header>

              {/* Scrollable Content Viewport for Session / History / Vehicle */}
              <main
                ref={feedRef}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar relative z-10"
              >
                <PageTransition
                  viewKey={`${activeTab}-${isLoading ? 'loading' : isForcedEmpty ? 'empty' : 'content'}`}
                >
                  {isLoading ? (
                    <div className="space-y-3 pb-4">
                      {renderTabSkeleton(activeTab)}
                      <div className="px-4 flex justify-center">
                        <Button
                          variant="secondary"
                          icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
                          onClick={() => setPreviewMode('normal')}
                        >
                          Done loading
                        </Button>
                      </div>
                    </div>
                  ) : isForcedEmpty && activeTab !== 'vehicle' ? (
                    <div className="px-4 py-8">
                      <div className="rounded-2xl border border-line-strong bg-surface p-5 text-center space-y-3 shadow-card">
                        <MapPin
                          className="w-5 h-5 text-ink-subtle mx-auto"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <h2 className="text-[15.5px] font-semibold text-ink leading-[1.35]">
                            No charging activity yet
                          </h2>
                          <p className="text-[13px] text-ink-muted leading-[1.45]">
                            Start a session from the map to track live progress and receipts here.
                          </p>
                        </div>
                        <Button
                          variant="primary"
                          icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
                          onClick={() => {
                            setPreviewMode('normal');
                            handleTabSwitch('map');
                          }}
                        >
                          Open charger map
                        </Button>
                      </div>
                    </div>
                  ) : activeTab === 'session' ? (
                    <ChargingSessionTab
                      session={activeSession}
                      arrivalTick={sessionPulseTick}
                      lastStoppedSummary={lastStoppedSummary}
                      onChangeTarget={(target) =>
                        setActiveSession((prev) =>
                          prev ? { ...prev, targetPercent: target } : null,
                        )
                      }
                      onStopSession={handleStopSession}
                      onOpenMap={() => handleTabSwitch('map')}
                    />
                  ) : activeTab === 'history' ? (
                    <HistoryTab
                      receipts={receipts}
                      highlightedReceiptId={latestReceiptId}
                      onHighlightConsumed={handleHighlightConsumed}
                    />
                  ) : (
                    <VehicleTab
                      faceIdLockEnabled={faceIdLockEnabled}
                      onToggleFaceIdLock={() => setFaceIdLockEnabled((v) => !v)}
                      guestMode={guestMode}
                      onChangeGuestMode={setGuestMode}
                      paymentMethod={paymentMethod}
                      onChangePaymentMethod={setPaymentMethod}
                    />
                  )}
                </PageTransition>
              </main>
            </>
          )}

          {/* 4-Tab Mobile Bottom Navigation Bar (min-h-[48px] touch targets, safe-area bottom) */}
          <nav
            aria-label="Primary navigation"
            className="shrink-0 relative z-30 bg-surface border-t border-line safe-bottom-pad px-2 pt-1.5 min-h-[56px]"
          >
            <div className="grid grid-cols-4 gap-1">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                const showLiveDot = tab.id === 'session' && Boolean(activeSession);
                const showHistoryDot = tab.id === 'history' && hasUnseenReceipt;
                const receiverBounceKey =
                  tab.id === 'session' && sessionPulseTick > 0
                    ? `nav-session-${sessionPulseTick}`
                    : tab.id === 'history' && historyPulseTick > 0
                      ? `nav-history-${historyPulseTick}`
                      : undefined;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handleTabSwitch(tab.id)}
                    className={[
                      'relative min-h-[48px] py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5',
                      'transition-[transform,background-color,color] duration-150 active:scale-[0.97]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                      active
                        ? 'bg-accent-soft/80 text-accent font-semibold'
                        : 'text-ink-muted hover:text-ink hover:bg-surface-hover font-medium',
                    ].join(' ')}
                  >
                    {active && (
                      <span
                        className="absolute top-0.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      key={receiverBounceKey}
                      className={[
                        'relative inline-flex',
                        receiverBounceKey ? 'receiver-spring-pop' : '',
                      ].join(' ')}
                    >
                      <Icon
                        className="w-[18px] h-[18px]"
                        strokeWidth={active ? 1.85 : 1.5}
                        aria-hidden="true"
                      />
                      {showLiveDot && (
                        <span
                          className="absolute -top-0.5 -right-1.5 inline-flex w-2 h-2"
                          aria-hidden="true"
                        >
                          <span className="live-badge-pulse absolute inset-0 rounded-full bg-accent" />
                          <span className="relative w-2 h-2 rounded-full bg-accent border border-surface" />
                        </span>
                      )}
                      {showHistoryDot && (
                        <span
                          className="absolute -top-0.5 -right-1.5 w-2 h-2 rounded-full bg-accent border border-surface"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="text-[11.5px] leading-[1.4] whitespace-nowrap">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Phone-contained portal mount for Bottom Sheets & Undo Toasts */}
          <div
            ref={setPortalRoot}
            className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
          />
        </div>

        {/* Station Detail & Start-Charging Bottom Sheet */}
        <StationSheet
          station={selectedStation}
          isOffline={isOffline}
          guestLocked={isRoleLocked}
          paymentMethod={paymentMethod}
          onChangePaymentMethod={setPaymentMethod}
          onClose={() => setSelectedStation(null)}
          onStartSession={handleStartSession}
          onOpenSecurityTab={() => handleTabSwitch('vehicle')}
        />

        {/* Undo / Critical-Error Toast Host (strictly contained in phone frame) */}
        <ToastHost toast={toast} onDismiss={() => setToast(null)} />
      </PhonePortalContext.Provider>
    </div>
  );
}
