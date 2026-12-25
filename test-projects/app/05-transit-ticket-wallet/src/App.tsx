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
import { ToastHost, ToastNotice } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

function toQrPayload(pass: TransitPass, savedOffline: boolean): QrPassPayload {
  return {
    id: pass.id,
    title:
      pass.mode === 'flight'
        ? 'THẺ LÊN MÁY BAY'
        : pass.mode === 'metro'
        ? 'VÉ METRO TUYẾN 1'
        : 'VÉ TÀU HỎA ĐIỆN TỬ',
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
  const [simulatedState, setSimulatedState] = useState<WalletNetworkState | 'auto'>('auto');
  const [activeTab, setActiveTab] = useState<TabKey>('journey');
  const [biometricLocked, setBiometricLocked] = useState(false);

  const [qrPass, setQrPass] = useState<QrPassPayload | null>(null);
  const [selectedReceiptTrip, setSelectedReceiptTrip] = useState<PastTrip | null>(null);
  const [savedOfflineIds, setSavedOfflineIds] = useState<Record<string, boolean>>({
    vn245: true,
    'metro-m1': true,
    'se2-rail': true,
  });
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const [phoneShellEl, setPhoneShellEl] = useState<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLElement>(null);

  useSmoothScroll(scrollContainerRef);

  // Passive real connectivity detection (no QA simulator chrome in consumer header)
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
    simulatedState === 'auto' ? (isDeviceOnline ? 'online' : 'offline') : simulatedState;

  const activePass = useMemo(() => {
    if (networkState === 'empty') return null;
    return passes.find((p) => p.id === activePassId) ?? passes[0] ?? null;
  }, [passes, activePassId, networkState]);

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
    (id: string, jumpToJourney = false) => {
      setActivePassId(id);
      if (simulatedState === 'empty') setSimulatedState('auto');
      if (jumpToJourney) {
        handleTabChange('journey');
      }
    },
    [handleTabChange, simulatedState]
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

  const handleAddPass = useCallback((newPass: TransitPass) => {
    setPasses((prev) => [newPass, ...prev]);
    setActivePassId(newPass.id);
    setSavedOfflineIds((prev) => ({ ...prev, [newPass.id]: true }));
    setSimulatedState('auto');
  }, []);

  const handleRestoreDefaults = useCallback(() => {
    setPasses(INITIAL_PASSES);
    setActivePassId(INITIAL_PASSES[0].id);
    setSimulatedState('auto');
  }, []);

  const handleSimulatedStateChange = useCallback((next: WalletNetworkState | 'auto') => {
    setSimulatedState((prev) => {
      if (next === 'empty' && prev !== 'empty') {
        setToast({
          id: `empty-${Date.now()}`,
          message: 'Đang xem thử trạng thái ví trống.',
          undoLabel: 'Hoàn tác',
          onUndo: () => setSimulatedState(prev),
        });
      } else {
        setToast(null);
      }
      return next;
    });
  }, []);

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    {
      key: 'journey',
      label: 'Vé ngay',
      icon: <Ticket className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      key: 'metro',
      label: 'Bản đồ M1',
      icon: <Map className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      key: 'history',
      label: 'Lịch sử',
      icon: <Clock className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      key: 'wallet',
      label: 'Ví vé',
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
        {/* ONE-TITLE, ONE-ACTION COMPACT HEADER (Omitted on full-bleed Metro spatial map!) */}
        {!isMapTab && (
          <header className="shrink-0 relative z-30 bg-canvas border-b border-line px-3.5 pt-safe-top pb-2.5 flex items-center justify-between gap-3">
            {activeTab === 'journey' ? (
              <BrandLogo />
            ) : (
              <h1 className="h-11 flex items-center text-[17px] font-bold tracking-[-0.015em] text-ink leading-[1.35]">
                {activeTab === 'history' ? 'Lịch sử đi lại' : 'Ví vé của tôi'}
              </h1>
            )}

            <Button
              variant="secondary"
              icon={<Plus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />}
              onClick={() => setAddSheetOpen(true)}
              className="px-3 text-[13px] shrink-0"
            >
              Thêm vé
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
            className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3.5 phone-scroll relative z-10"
          >
            <PageTransition transitionKey={activeTab}>
              {activeTab === 'journey' && (
                <JourneyTab
                  passes={networkState === 'empty' ? [] : passes}
                  activePass={activePass}
                  activePassId={activePassId}
                  networkState={networkState}
                  biometricLocked={biometricLocked}
                  onSelectPass={(id) => handleSelectPass(id, false)}
                  onUnlockBiometric={() => setBiometricLocked(false)}
                  onOpenQr={handleOpenTransitQr}
                  onOpenAddBooking={() => setAddSheetOpen(true)}
                  onRetrySync={() => setSimulatedState('auto')}
                />
              )}

              {activeTab === 'history' && (
                <HistoryTab onSelectTrip={setSelectedReceiptTrip} />
              )}

              {activeTab === 'wallet' && (
                <WalletTab
                  passes={networkState === 'empty' ? [] : passes}
                  activePassId={activePassId}
                  biometricLocked={biometricLocked}
                  simulatedState={simulatedState}
                  onChangeSimulatedState={handleSimulatedStateChange}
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
          aria-label="Điều hướng chính"
          className="shrink-0 relative z-20 bg-card border-t border-line-strong px-2 pt-1.5 pb-safe-bottom min-h-[56px]"
        >
          <div className="grid grid-cols-4 gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleTabChange(item.key)}
                  className={[
                    'relative min-h-[48px] px-1 py-1.5 rounded-[10px]',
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
                  <span className="text-[11.5px] leading-[1.38] whitespace-nowrap">
                    {item.label}
                  </span>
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
          showRestoreOption={networkState === 'empty' || passes.length < INITIAL_PASSES.length}
        />
      </div>
    </div>
  );
};

export default App;
