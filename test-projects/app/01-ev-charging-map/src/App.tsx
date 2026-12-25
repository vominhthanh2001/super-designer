import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CarFront,
  ChevronRight,
  Map as MapIcon,
  MapPin,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  DISTRICT_OPTIONS,
  EV_STATIONS,
  FILTER_CHIPS,
  formatVnd,
  INITIAL_ACTIVE_SESSION,
  INITIAL_RECEIPTS,
  SYSTEM_STATE_OPTIONS,
  VEHICLE_PROFILE,
  type ActiveChargeSession,
  type ChargingReceipt,
  type DistrictId,
  type EvStation,
  type FilterChipId,
  type StationConnector,
  type SystemState,
} from './data/evData';
import { ChargingSessionTab } from './components/ChargingSessionTab';
import { CityEvMap } from './components/CityEvMap';
import { HistoryTab } from './components/HistoryTab';
import { StationSheet } from './components/StationSheet';
import { VehicleTab } from './components/VehicleTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { Button, type ButtonActionState } from './components/ui/Button';
import { Combobox, type ComboboxOption } from './components/ui/Combobox';
import { PhonePortalContext } from './components/ui/OverlaySurface';
import { PageTransition } from './components/ui/PageTransition';
import { SkeletonBlock } from './components/ui/Skeleton';
import { StatusBadge } from './components/ui/StatusBadge';
import { ToastHost, type ToastNotice } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

type TabId = 'map' | 'session' | 'history' | 'vehicle';

const NAV_TABS: { id: TabId; label: string; icon: typeof MapIcon }[] = [
  { id: 'map', label: 'Bản đồ', icon: MapIcon },
  { id: 'session', label: 'Phiên sạc', icon: Zap },
  { id: 'history', label: 'Lịch sử', icon: ReceiptText },
  { id: 'vehicle', label: 'Xe của tôi', icon: CarFront },
];

const SYSTEM_COMBO_OPTIONS: ComboboxOption<SystemState>[] = SYSTEM_STATE_OPTIONS.map((item) => ({
  value: item.value,
  label: item.label,
  dotClass:
    item.tone === 'ok'
      ? 'bg-status-ok'
      : item.tone === 'warn'
        ? 'bg-[#B4690E]'
        : item.tone === 'bad'
          ? 'bg-status-bad'
          : 'bg-ink-subtle',
}));

function renderLoadingSkeleton(tab: TabId) {
  if (tab === 'map') {
    return (
      <div className="px-3.5 py-3 space-y-3" aria-label="Đang tải danh sách trạm sạc">
        <div className="rounded-2xl border border-line bg-surface overflow-hidden">
          <SkeletonBlock className="h-[240px] w-full rounded-none" />
          <div className="px-3 py-2.5 flex items-center justify-between">
            <SkeletonBlock className="h-4 w-44" />
            <SkeletonBlock className="h-4 w-16" />
          </div>
        </div>
        <div className="flex items-center gap-2 overflow-hidden">
          <SkeletonBlock className="h-11 w-20 rounded-full shrink-0" />
          <SkeletonBlock className="h-11 w-36 rounded-full shrink-0" />
          <SkeletonBlock className="h-11 w-32 rounded-full shrink-0" />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-line bg-surface p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <SkeletonBlock className="h-4 w-48" />
              <SkeletonBlock className="h-6 w-24 rounded-full" />
            </div>
            <SkeletonBlock className="h-3.5 w-56" />
            <div className="flex items-center justify-between pt-2 border-t border-line">
              <SkeletonBlock className="h-3.5 w-32" />
              <SkeletonBlock className="h-3.5 w-20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="px-3.5 py-3 space-y-3" aria-label="Đang tải dữ liệu">
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
        <SkeletonBlock className="h-5 w-48" />
        <SkeletonBlock className="h-10 w-28" />
        <SkeletonBlock className="h-3 w-full rounded-full" />
        <div className="grid grid-cols-3 gap-2 pt-2">
          <SkeletonBlock className="h-10 w-full" />
          <SkeletonBlock className="h-10 w-full" />
          <SkeletonBlock className="h-10 w-full" />
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-2.5">
        <SkeletonBlock className="h-4 w-40" />
        <SkeletonBlock className="h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('map');
  const [district, setDistrict] = useState<DistrictId>('all');
  const [systemState, setSystemState] = useState<SystemState>('online');
  const [activeChip, setActiveChip] = useState<FilterChipId>('all');

  const [selectedStation, setSelectedStation] = useState<EvStation | null>(null);
  const [highlightedStationId, setHighlightedStationId] = useState<string | null>(
    EV_STATIONS[0].id,
  );
  const [activeSession, setActiveSession] = useState<ActiveChargeSession | null>(
    INITIAL_ACTIVE_SESSION,
  );
  const [lastStoppedSummary, setLastStoppedSummary] = useState<{
    stationName: string;
    kwh: number;
    totalVnd: number;
  } | null>(null);
  const [receipts, setReceipts] = useState<ChargingReceipt[]>(INITIAL_RECEIPTS);

  const [faceIdLockEnabled, setFaceIdLockEnabled] = useState(true);
  const [guestMode, setGuestMode] = useState(false);

  const [retryState, setRetryState] = useState<ButtonActionState>('idle');
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);

  const feedRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  useSmoothScroll(feedRef);

  // Deterministic live telemetry ticker while charging (stops when idle/target reached)
  useEffect(() => {
    if (!activeSession || systemState !== 'online') return;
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
    }, 2600);

    return () => window.clearInterval(id);
  }, [activeSession?.sessionCode, activeSession?.targetPercent, systemState]);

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
    return EV_STATIONS.filter((st) => {
      if (district !== 'all' && st.district !== district) return false;
      if (activeChip === 'fast120' && st.maxPowerKw < 120) return false;
      if (activeChip === 'available' && st.availablePorts === 0) return false;
      if (activeChip === 'freeParking' && !st.freeParking) return false;
      return true;
    });
  }, [activeChip, district]);

  const matchedIds = useMemo(
    () => new Set(filteredStations.map((st) => st.id)),
    [filteredStations],
  );

  const isRoleLocked = guestMode && faceIdLockEnabled;

  const handleOpenStation = (station: EvStation) => {
    setHighlightedStationId(station.id);
    setSelectedStation(station);
  };

  const handleStartSession = (
    station: EvStation,
    connector: StationConnector,
    manualCode?: string,
  ) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const nextSession: ActiveChargeSession = {
      sessionCode: manualCode ? `PS-${manualCode}` : `PS-202612-${String(Math.floor(100 + Math.random() * 899))}`,
      stationId: station.id,
      stationName: station.name,
      stationCode: station.code,
      connectorId: connector.id,
      connectorLabel: connector.label,
      targetPercent: 80,
      startPercent: 36,
      currentPercent: 38,
      powerKw: Math.min(connector.powerKw, VEHICLE_PROFILE.maxDcKw, 118.4),
      kwhDelivered: 1.8,
      pricePerKwh: connector.pricePerKwh,
      elapsedMinutes: 1,
      startedAt: `${hh}:${mm}`,
      paymentMethod: VEHICLE_PROFILE.defaultPayment,
    };
    setActiveSession(nextSession);
    setSelectedStation(null);
    setActiveTab('session');
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleStopSession = () => {
    if (!activeSession) return;
    const snapshot = activeSession;
    const totalVnd = Math.round(snapshot.kwhDelivered * snapshot.pricePerKwh);
    const createdReceiptId = `rc-live-${Date.now()}`;
    const newReceipt: ChargingReceipt = {
      id: createdReceiptId,
      receiptCode: `HD-202612-${snapshot.sessionCode.slice(-3)}9`,
      stationName: snapshot.stationName,
      stationCode: snapshot.stationCode,
      connectorLabel: snapshot.connectorLabel,
      dateLabel: `Hôm nay · ${snapshot.startedAt}`,
      monthKey: '2026-12',
      durationMin: snapshot.elapsedMinutes,
      kwh: snapshot.kwhDelivered,
      energyCost: totalVnd,
      parkingFee: 0,
      promoDiscount: 0,
      totalVnd,
      paymentMethod: snapshot.paymentMethod,
      status: totalVnd === 0 ? 'promo_zero' : 'settled',
    };

    setLastStoppedSummary({
      stationName: snapshot.stationName,
      kwh: snapshot.kwhDelivered,
      totalVnd,
    });
    setReceipts((prev) => [newReceipt, ...prev]);
    setActiveSession(null);

    showToast({
      id: createdReceiptId,
      tone: 'undo',
      message: `Đã dừng sạc (${formatVnd(totalVnd)})`,
      undoLabel: 'Hoàn tác',
      onUndo: () => {
        setActiveSession(snapshot);
        setReceipts((prev) => prev.filter((r) => r.id !== createdReceiptId));
        setLastStoppedSummary(null);
      },
    });
  };

  const handleRetryConnection = () => {
    if (retryState !== 'idle') return;
    setRetryState('loading');
    window.setTimeout(() => {
      setRetryState('success');
      window.setTimeout(() => {
        setSystemState('online');
        setRetryState('idle');
      }, 420);
    }, 520);
  };

  const handleTabSwitch = (nextTab: TabId) => {
    setActiveTab(nextTab);
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  return (
    <div
      data-surface-mode="operate"
      data-motion-style="optical-spatial"
      className="min-h-[100dvh] w-full bg-canvas sm:bg-studio sm:flex sm:items-center sm:justify-center sm:p-4"
    >
      <PhonePortalContext.Provider value={portalRoot}>
        {/* Mobile Phone Viewport Container (Full-bleed <640px, calibrated 430x844 frame >=640px) */}
        <div className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas overflow-hidden flex flex-col relative">
          {/* Compact Mobile Top Bar */}
          <header className="shrink-0 relative z-30 bg-surface border-b border-line safe-top-pad px-3 pb-2 space-y-2">
            {/* Row 1: BrandLogo + System State Combobox (exact h-11 parity) */}
            <div className="flex items-center justify-between gap-2">
              <div className="h-11 flex items-center">
                <BrandLogo />
              </div>

              <Combobox
                value={systemState}
                options={SYSTEM_COMBO_OPTIONS}
                onChange={setSystemState}
                ariaLabel="Trạng thái kết nối hệ thống"
                align="right"
                className="w-[144px] shrink-0"
                menuMinWidthClass="min-w-[164px]"
              />
            </div>

            {/* Row 2: District Combobox + Live Charging/Station Action (exact h-11 parity) */}
            <div className="flex items-center gap-2">
              <Combobox
                value={district}
                options={DISTRICT_OPTIONS}
                onChange={(val) => {
                  setDistrict(val);
                  if (activeTab !== 'map') setActiveTab('map');
                }}
                ariaLabel="Lọc khu vực TP.HCM"
                leadingIcon={<MapPin className="w-4 h-4" strokeWidth={1.5} />}
                className="flex-1 min-w-0"
                menuMinWidthClass="min-w-[228px]"
              />

              <Button
                variant={activeSession ? 'primary' : 'secondary'}
                onClick={() => handleTabSwitch(activeSession ? 'session' : 'map')}
                icon={<Zap className="w-4 h-4" strokeWidth={1.6} />}
                className="shrink-0 px-3"
                aria-label={activeSession ? 'Xem phiên sạc đang chạy' : 'Danh sách trạm sạc'}
              >
                <span className="font-mono tabular-nums text-[13px]">
                  {activeSession ? `${activeSession.currentPercent}%` : `${filteredStations.length} trạm`}
                </span>
              </Button>
            </div>
          </header>

          {/* Main Scrollable Phone Viewport */}
          <main
            ref={feedRef}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain relative z-10"
          >
            {/* Offline banner (<= 15 words, preserves local cached data + Retry) */}
            {systemState === 'offline' && (
              <div className="px-3.5 pt-3">
                <div className="rounded-2xl border border-status-bad/25 bg-status-bad-bg px-3.5 py-2.5 flex items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2 min-w-0">
                    <WifiOff
                      className="w-4 h-4 shrink-0 text-status-bad mt-0.5"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <p className="text-[12.5px] font-medium text-ink leading-[1.4]">
                      Mất kết nối máy chủ. Dữ liệu cục bộ vẫn được giữ nguyên.
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    actionState={retryState}
                    icon={<RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />}
                    onClick={handleRetryConnection}
                    className="shrink-0 px-3"
                  >
                    Thử lại
                  </Button>
                </div>
              </div>
            )}

            <PageTransition
              viewKey={`${activeTab}-${systemState === 'loading' || systemState === 'empty' ? systemState : 'content'}`}
            >
              {systemState === 'loading' ? (
                renderLoadingSkeleton(activeTab)
              ) : systemState === 'empty' ? (
                <div className="px-3.5 py-8">
                  <div className="rounded-2xl border border-line-strong bg-surface p-5 text-center space-y-3 shadow-card">
                    <MapPin className="w-5 h-5 text-ink-subtle mx-auto" strokeWidth={1.5} />
                    <div className="space-y-1">
                      <h2 className="text-[15.5px] font-semibold text-ink leading-[1.35]">
                        Chưa có trạm khả dụng trong vùng chọn
                      </h2>
                      <p className="text-[13px] text-ink-muted leading-[1.45]">
                        Hệ thống đang ở trạng thái trống để kiểm thử giao diện.
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
                      onClick={() => {
                        setSystemState('online');
                        setDistrict('all');
                        setActiveChip('all');
                      }}
                    >
                      Khôi phục 6 trạm TP.HCM
                    </Button>
                  </div>
                </div>
              ) : activeTab === 'map' ? (
                <div className="px-3.5 py-3 space-y-3">
                  {/* Interactive HiDPI TP.HCM EV Map */}
                  <CityEvMap
                    stations={EV_STATIONS}
                    matchedStationIds={matchedIds}
                    selectedStationId={selectedStation?.id ?? highlightedStationId}
                    onSelectStation={handleOpenStation}
                  />

                  {/* Horizontal swipe-scroll connector filter pills (every pill min-h-[44px]) */}
                  <div
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                    role="group"
                    aria-label="Bộ lọc nhanh trụ sạc"
                  >
                    {FILTER_CHIPS.map((chip) => {
                      const active = activeChip === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setActiveChip(chip.id)}
                          className={[
                            'min-h-[44px] px-3.5 py-2 rounded-full border text-[13px] font-medium leading-[1.4] whitespace-nowrap shrink-0',
                            'transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98]',
                            active
                              ? 'bg-accent text-surface border-accent'
                              : 'bg-surface text-ink-muted border-line-strong hover:bg-surface-hover hover:text-ink',
                          ].join(' ')}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Station List Header */}
                  <div className="flex items-center justify-between pt-0.5">
                    <h1 className="text-[14px] font-semibold text-ink leading-[1.4]">
                      Trạm sạc gần bạn
                    </h1>
                    <span className="text-[12.5px] font-mono tabular-nums text-ink-muted leading-[1.4]">
                      {filteredStations.length}/{EV_STATIONS.length} trạm
                    </span>
                  </div>

                  {/* Filtered Station Cards or Zero-Result */}
                  {filteredStations.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-surface p-5 text-center space-y-3">
                      <div className="text-[14px] font-semibold text-ink leading-[1.4]">
                        Không có trạm khớp bộ lọc hiện tại
                      </div>
                      <p className="text-[12.5px] text-ink-muted leading-[1.45]">
                        Thử mở rộng khu vực hoặc bỏ điều kiện công suất.
                      </p>
                      <Button
                        variant="secondary"
                        icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
                        onClick={() => {
                          setDistrict('all');
                          setActiveChip('all');
                        }}
                      >
                        Đặt lại bộ lọc
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 pb-1">
                      {filteredStations.map((station) => {
                        const isSelected = station.id === highlightedStationId;
                        const statusTone =
                          station.availablePorts === 0
                            ? 'bad'
                            : station.availablePorts === 1
                              ? 'warn'
                              : 'ok';
                        return (
                          <button
                            key={station.id}
                            type="button"
                            onClick={() => handleOpenStation(station)}
                            className={[
                              'w-full text-left rounded-2xl border bg-surface p-3.5 shadow-card',
                              'transition-[transform,background-color,border-color] duration-150 active:scale-[0.99]',
                              isSelected
                                ? 'border-accent bg-surface'
                                : 'border-line hover:border-line-strong hover:bg-surface-hover',
                            ].join(' ')}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-[14.5px] font-semibold text-ink leading-[1.35]">
                                  {station.name}
                                </div>
                                <div className="text-[12.5px] text-ink-muted leading-[1.4] mt-0.5 truncate">
                                  {station.address}
                                </div>
                              </div>
                              <StatusBadge
                                tone={statusTone}
                                label={`${station.availablePorts}/${station.totalPorts} cổng trống`}
                              />
                            </div>

                            <div className="mt-2.5 pt-2.5 border-t border-line flex items-center justify-between gap-2">
                              <div className="flex items-center gap-3 text-[12.5px] font-mono tabular-nums text-ink-muted leading-[1.4]">
                                <span className="font-medium text-ink">
                                  {station.distanceKm.toFixed(1)} km
                                </span>
                                <span>{formatVnd(station.pricePerKwh)}/kWh</span>
                                {station.freeParking && (
                                  <span className="font-sans text-[12px] text-accent font-medium">
                                    Miễn phí xe
                                  </span>
                                )}
                              </div>
                              <ChevronRight
                                className="w-4 h-4 shrink-0 text-ink-subtle"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : activeTab === 'session' ? (
                <ChargingSessionTab
                  session={activeSession}
                  lastStoppedSummary={lastStoppedSummary}
                  onChangeTarget={(target) =>
                    setActiveSession((prev) => (prev ? { ...prev, targetPercent: target } : null))
                  }
                  onStopSession={handleStopSession}
                  onOpenMap={() => handleTabSwitch('map')}
                />
              ) : activeTab === 'history' ? (
                <HistoryTab receipts={receipts} />
              ) : (
                <VehicleTab
                  faceIdLockEnabled={faceIdLockEnabled}
                  onToggleFaceIdLock={() => setFaceIdLockEnabled((v) => !v)}
                  guestMode={guestMode}
                  onChangeGuestMode={setGuestMode}
                />
              )}
            </PageTransition>
          </main>

          {/* 4-Tab iOS Bottom Navigation Bar (min-h-[56px], every tab min-h-[48px], safe-area bottom) */}
          <nav
            aria-label="Điều hướng chính"
            className="shrink-0 relative z-20 bg-surface border-t border-line safe-bottom-pad px-2 pt-1.5 min-h-[56px]"
          >
            <div className="grid grid-cols-4 gap-1">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                const showLiveDot = tab.id === 'session' && Boolean(activeSession);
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
                    <span className="relative inline-flex">
                      <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 1.85 : 1.5} aria-hidden="true" />
                      {showLiveDot && (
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
          <div ref={setPortalRoot} className="pointer-events-none absolute inset-0 z-40" />
        </div>

        {/* Station Detail & Hardware Handshake Bottom Sheet */}
        <StationSheet
          station={selectedStation}
          systemState={systemState}
          guestLocked={isRoleLocked}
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
