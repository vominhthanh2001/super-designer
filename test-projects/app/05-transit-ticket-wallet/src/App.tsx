import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Map,
  Plus,
  Ticket,
  WalletCards,
} from 'lucide-react';
import {
  INITIAL_PASSES,
  PastTrip,
  TabKey,
  TransitPass,
  WalletNetworkState,
} from './data/transitData';
import { AddBookingSheet } from './components/AddBookingSheet';
import { HistoryTab } from './components/HistoryTab';
import { JourneyTab } from './components/JourneyTab';
import { MetroTab } from './components/MetroTab';
import { QrPassPayload, QrPassSheet } from './components/QrPassSheet';
import { TripReceiptSheet } from './components/TripReceiptSheet';
import { WalletTab } from './components/WalletTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { Button } from './components/ui/Button';
import { PageTransition } from './components/ui/PageTransition';
import { PassFlightPacket, SpatialPassFlight } from './components/ui/SpatialPassFlight';
import { ToastHost, ToastNotice } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

function toQrPayload(pass: TransitPass, savedOffline: boolean): QrPassPayload {
  return {
    id: pass.id,
    title:
      pass.mode === 'flight'
        ? 'BOARDING PASS'
        : pass.mode === 'metro'
        ? 'METRO LINE 1 PASS'
        : 'RAIL E-TICKET',
    routeLine: `${pass.originCode} → ${pass.destCode}`,
    operator: pass.operator,
    code: pass.routeCode,
    pnr: pass.pnr,
    gateTitle: pass.gateTitle,
    gateValue: pass.gateLabel,
    seatTitle: pass.seatTitle,
    seatValue: pass.seatLabel,
    timeTitle: pass.boardingTitle,
    timeValue: pass.boardingTime,
    passenger: pass.passengerName,
    qrData: pass.qrPayload,
    offlineReady: savedOffline,
  };
}

export const App: React.FC = () => {
  const [passes, setPasses] = useState<TransitPass[]>(INITIAL_PASSES);
  const [activePassId, setActivePassId] = useState<string>(INITIAL_PASSES[0].id);
  const [isDeviceOnline, setIsDeviceOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [activeTab, setActiveTab] = useState<TabKey>('journey');
  const [biometricLocked, setBiometricLocked] = useState(false);

  const [qrPass, setQrPass] = useState<QrPassPayload | null>(null);
  const [selectedReceiptTrip, setSelectedReceiptTrip] = useState<PastTrip | null>(null);
  const [savedOfflineIds, setSavedOfflineIds] = useState<Record<string, boolean>>({
    dl412: true,
    'metro-m1': true,
    'acela-2173': true,
  });
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const [flights, setFlights] = useState<PassFlightPacket[]>([]);
  const [arrivalPulseKey, setArrivalPulseKey] = useState(0);
  const [newlyArrivedPassId, setNewlyArrivedPassId] = useState<string | null>(null);
  const [passesBadgePulse, setPassesBadgePulse] = useState(0);
  const [walletBadgePulse, setWalletBadgePulse] = useState(0);

  const [phoneShellEl, setPhoneShellEl] = useState<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLElement>(null);
  const passesNavRef = useRef<HTMLButtonElement>(null);
  const walletNavRef = useRef<HTMLButtonElement>(null);
  const activePassCardRef = useRef<HTMLElement>(null);
  const walletStackRef = useRef<HTMLDivElement>(null);
  const addPassBtnRef = useRef<HTMLButtonElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  useSmoothScroll(scrollContainerRef);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const launchPassFlight = useCallback(
    (
      pass: Pick<TransitPass, 'mode' | 'routeCode'>,
      sourceRect: DOMRect | undefined,
      targetEl: HTMLElement | null
    ) => {
      if (!targetEl) return;
      const fallbackSrc =
        sourceRect ?? addPassBtnRef.current?.getBoundingClientRect();
      if (!fallbackSrc) return;
      const targetRect = targetEl.getBoundingClientRect();
      const id = `flt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setFlights((prev) => [
        ...prev,
        {
          id,
          mode: pass.mode,
          label: pass.routeCode,
          fromX: fallbackSrc.left + fallbackSrc.width * 0.5,
          fromY: fallbackSrc.top + fallbackSrc.height * 0.5,
          toX: targetRect.left + targetRect.width * 0.5,
          toY:
            targetEl === activePassCardRef.current
              ? targetRect.top + Math.min(72, targetRect.height * 0.35)
              : targetRect.top + targetRect.height * 0.45,
        },
      ]);
    },
    []
  );

  const handleFlightComplete = useCallback((id: string) => {
    setFlights((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsDeviceOnline(true);
    const handleOffline = () => setIsDeviceOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const networkState: WalletNetworkState =
    passes.length === 0 ? 'empty' : isDeviceOnline ? 'online' : 'offline';

  const activePass = useMemo(() => {
    if (passes.length === 0) return null;
    return passes.find((p) => p.id === activePassId) ?? passes[0] ?? null;
  }, [passes, activePassId]);

  const handleTabChange = useCallback(
    (next: TabKey) => {
      if (next === activeTab) return;
      setActiveTab(next);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [activeTab]
  );

  const handleSelectPass = useCallback(
    (id: string, jumpToJourney = false, sourceRect?: DOMRect) => {
      const targetPass = passes.find((p) => p.id === id);
      const isChanging = id !== activePassId || jumpToJourney;
      setActivePassId(id);

      if (isChanging && targetPass) {
        setNewlyArrivedPassId(id);
        setArrivalPulseKey((n) => n + 1);
        setPassesBadgePulse((n) => n + 1);
        setWalletBadgePulse((n) => n + 1);

        if (jumpToJourney) {
          launchPassFlight(targetPass, sourceRect, passesNavRef.current);
          handleTabChange('journey');
        } else {
          launchPassFlight(
            targetPass,
            sourceRect,
            activePassCardRef.current ?? walletNavRef.current
          );
        }
      } else if (jumpToJourney) {
        handleTabChange('journey');
      }
    },
    [passes, activePassId, handleTabChange, launchPassFlight]
  );

  const handleOpenTransitQr = useCallback(
    (pass: TransitPass) => {
      setQrPass(toQrPayload(pass, Boolean(savedOfflineIds[pass.id])));
    },
    [savedOfflineIds]
  );

  const handleSavedOffline = useCallback((id: string) => {
    setSavedOfflineIds((prev) => ({ ...prev, [id]: true }));
    setQrPass((curr) => (curr && curr.id === id ? { ...curr, offlineReady: true } : curr));
  }, []);

  const handleAddPass = useCallback(
    (newPass: TransitPass, sourceRect?: DOMRect) => {
      const prevActiveId = activePassId;
      setPasses((prev) => [newPass, ...prev]);
      setActivePassId(newPass.id);
      setSavedOfflineIds((prev) => ({ ...prev, [newPass.id]: true }));
      setNewlyArrivedPassId(newPass.id);
      setArrivalPulseKey((n) => n + 1);
      setWalletBadgePulse((n) => n + 1);
      setPassesBadgePulse((n) => n + 1);

      const receiverEl =
        activeTab === 'wallet' && walletStackRef.current
          ? walletStackRef.current
          : walletNavRef.current;
      launchPassFlight(newPass, sourceRect, receiverEl);

      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({
        id: `added-${newPass.id}`,
        message: `Added ${newPass.shortChipLabel} (${newPass.pnr}) to Wallet`,
        undoLabel: 'Undo',
        onUndo: () => {
          setPasses((prev) => prev.filter((p) => p.id !== newPass.id));
          setActivePassId(prevActiveId);
          setWalletBadgePulse((n) => n + 1);
        },
      });
      toastTimerRef.current = window.setTimeout(() => setToast(null), 5000);
    },
    [activePassId, activeTab, launchPassFlight]
  );

  const handleRestoreDefaults = useCallback(() => {
    setPasses(INITIAL_PASSES);
    setActivePassId(INITIAL_PASSES[0].id);
    setToast(null);
  }, []);

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    {
      key: 'journey',
      label: 'Passes',
      icon: <Ticket className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      key: 'metro',
      label: 'Metro Map',
      icon: <Map className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      key: 'history',
      label: 'History',
      icon: <Clock className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      key: 'wallet',
      label: 'Wallet',
      icon: <WalletCards className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />,
    },
  ];

  const isMapTab = activeTab === 'metro';

  return (
    <div
      data-audience="consumer"
      data-surface-mode="operate"
      data-motion-style="industrial-mechanical"
      className="min-h-[100dvh] w-full bg-backdrop sm:flex sm:items-center sm:justify-center sm:p-4"
    >
      {/* Mobile Phone Shell: full-bleed < 640px, calibrated 430x844 frame >= 640px */}
      <div
        ref={setPhoneShellEl}
        className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas text-ink overflow-hidden flex flex-col relative"
      >
        {/* 1-ROW COMPACT HEADER (Omitted on full-bleed Metro spatial map) */}
        {!isMapTab && (
          <header className="shrink-0 relative z-30 bg-canvas border-b border-line px-3.5 pt-safe-top pb-2 flex items-center justify-between gap-3">
            {activeTab === 'journey' ? (
              <BrandLogo />
            ) : (
              <h1 className="h-11 flex items-center text-[17px] font-bold tracking-[-0.02em] text-ink leading-[1.35]">
                {activeTab === 'history' ? 'Trip History' : 'My Wallet'}
              </h1>
            )}

            <Button
              ref={addPassBtnRef}
              variant="secondary"
              icon={<Plus className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />}
              onClick={() => setAddSheetOpen(true)}
              className="px-3 text-[13px] font-semibold shrink-0"
            >
              Add Pass
            </Button>
          </header>
        )}

        {/* PRIMARY STAGE: Full-bleed spatial map OR scrollable utility feed */}
        {isMapTab ? (
          <main className="flex-1 relative overflow-hidden z-10">
            <PageTransition transitionKey="metro" className="w-full h-full">
              <MetroTab onOpenMetroQr={setQrPass} />
            </PageTransition>
          </main>
        ) : (
          <main
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-2.5 phone-scroll relative z-10"
          >
            <PageTransition transitionKey={activeTab}>
              {activeTab === 'journey' && (
                <JourneyTab
                  passes={passes}
                  activePass={activePass}
                  activePassId={activePassId}
                  networkState={networkState}
                  biometricLocked={biometricLocked}
                  arrivalPulseKey={arrivalPulseKey}
                  activePassCardRef={activePassCardRef}
                  onSelectPass={(id, rect) => handleSelectPass(id, false, rect)}
                  onUnlockBiometric={() => setBiometricLocked(false)}
                  onOpenQr={handleOpenTransitQr}
                  onOpenAddBooking={() => setAddSheetOpen(true)}
                  onRetrySync={() => setIsDeviceOnline(typeof navigator !== 'undefined' ? navigator.onLine : true)}
                />
              )}

              {activeTab === 'history' && (
                <HistoryTab onSelectTrip={setSelectedReceiptTrip} />
              )}

              {activeTab === 'wallet' && (
                <WalletTab
                  passes={passes}
                  activePassId={activePassId}
                  biometricLocked={biometricLocked}
                  newlyArrivedPassId={newlyArrivedPassId}
                  arrivalPulseKey={arrivalPulseKey}
                  passStackRef={walletStackRef}
                  onToggleBiometric={setBiometricLocked}
                  onSelectPass={handleSelectPass}
                  onOpenQr={handleOpenTransitQr}
                  onOpenAddBooking={() => setAddSheetOpen(true)}
                />
              )}
            </PageTransition>
          </main>
        )}

        {/* 4-TAB BOTTOM NAVIGATION BAR (min-h-[56px], every button min-h-[48px], safe-area bottom) */}
        <nav
          aria-label="Primary navigation"
          className="shrink-0 relative z-20 bg-card border-t border-line-strong px-2 pt-1.5 pb-safe-bottom min-h-[56px]"
        >
          <div className="grid grid-cols-4 gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.key;
              const isPassesTab = item.key === 'journey';
              const isWalletTab = item.key === 'wallet';
              const badgeText = isWalletTab
                ? String(passes.length)
                : isPassesTab && activePass
                ? activePass.mode === 'flight'
                  ? 'AIR'
                  : activePass.mode === 'metro'
                  ? 'M1'
                  : 'RL'
                : null;
              const pulseKey = isWalletTab
                ? walletBadgePulse
                : isPassesTab
                ? passesBadgePulse
                : 0;
              return (
                <button
                  key={item.key}
                  ref={isPassesTab ? passesNavRef : isWalletTab ? walletNavRef : undefined}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  aria-label={
                    isWalletTab
                      ? `Wallet, ${passes.length} saved passes`
                      : isPassesTab && activePass
                      ? `Passes, active ${activePass.shortChipLabel}`
                      : item.label
                  }
                  onClick={() => handleTabChange(item.key)}
                  className={[
                    'relative min-h-[48px] min-w-[44px] px-1 py-1.5 rounded-[10px]',
                    'flex flex-col items-center justify-center gap-0.5',
                    'transition-[background-color,color,transform] duration-150 active:scale-[0.97]',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    active
                      ? 'bg-subtle text-ink font-semibold'
                      : 'text-ink-muted hover:text-ink hover:bg-subtle/50 font-medium',
                  ].join(' ')}
                >
                  {active && (
                    <span
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-[2.5px] bg-accent"
                      aria-hidden="true"
                    />
                  )}
                  <span className={active ? 'text-ink' : 'text-ink-muted'}>{item.icon}</span>
                  <span className="text-[11.5px] leading-[1.35] whitespace-nowrap">
                    {item.label}
                  </span>
                  {badgeText !== null && (
                    <span
                      key={`${item.key}-badge-${pulseKey}`}
                      aria-hidden="true"
                      className={[
                        'pointer-events-none absolute top-1 left-[calc(50%+10px)] min-w-[18px] h-[16px] px-1 rounded-full',
                        'inline-flex items-center justify-center font-mono text-[9.5px] font-bold leading-none tabular-nums',
                        active
                          ? 'bg-graphite text-accent-bright border border-white/15'
                          : 'bg-accent text-[#12151A]',
                        pulseKey > 0 ? 'mech-badge-pop' : '',
                      ].join(' ')}
                    >
                      {badgeText}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* UNDO-ONLY TOAST HOST */}
        <ToastHost notice={toast} onDismiss={() => setToast(null)} />

        {/* HIGH-BRIGHTNESS QR PASS BOTTOM SHEET */}
        <QrPassSheet
          pass={qrPass}
          onClose={() => setQrPass(null)}
          isOffline={networkState === 'offline'}
          portalContainer={phoneShellEl}
          onSavedOffline={handleSavedOffline}
        />

        {/* PAST TRIP RECEIPT DETAIL BOTTOM SHEET */}
        <TripReceiptSheet
          trip={selectedReceiptTrip}
          onClose={() => setSelectedReceiptTrip(null)}
          portalContainer={phoneShellEl}
        />

        {/* ADD BOOKING BOTTOM SHEET */}
        <AddBookingSheet
          open={addSheetOpen}
          onClose={() => setAddSheetOpen(false)}
          portalContainer={phoneShellEl}
          onAddPass={handleAddPass}
          onRestoreDefaults={handleRestoreDefaults}
          showRestoreOption={passes.length < INITIAL_PASSES.length}
        />

        {/* GPU ACTION-TO-TARGET PASS FLIGHT LAYER */}
        <SpatialPassFlight flights={flights} onComplete={handleFlightComplete} />
      </div>
    </div>
  );
};

export default App;
