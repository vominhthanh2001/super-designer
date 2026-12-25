import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Navigation,
  Ticket,
  TramFront,
  WalletCards,
} from 'lucide-react';
import {
  INITIAL_PASSES,
  TabKey,
  TransitPass,
  WalletNetworkState,
} from './data/transitData';
import { AddBookingSheet } from './components/AddBookingSheet';
import { HistoryTab } from './components/HistoryTab';
import { JourneyTab } from './components/JourneyTab';
import { MetroTab } from './components/MetroTab';
import { QrPassPayload, QrPassSheet } from './components/QrPassSheet';
import { WalletTab } from './components/WalletTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { Combobox, ComboboxOption } from './components/ui/Combobox';
import { PageTransition } from './components/ui/PageTransition';
import { ToastHost, ToastNotice } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

const NETWORK_OPTIONS: ComboboxOption<WalletNetworkState>[] = [
  {
    value: 'online',
    label: 'Trực tuyến',
    meta: 'Cập nhật cửa & giờ bay trực tiếp',
    dotColor: '#1C7C54',
  },
  {
    value: 'loading',
    label: 'Đang cập nhật cổng',
    meta: 'Đồng bộ bảng điện tử nhà ga',
    dotColor: '#C97A2B',
  },
  {
    value: 'empty',
    label: 'Chưa có vé',
    meta: 'Trạng thái ví trống ban đầu',
    dotColor: '#5E5A53',
  },
  {
    value: 'offline',
    label: 'Chế độ máy bay',
    meta: 'Đọc vé & mã QR từ bộ nhớ máy',
    dotColor: '#9E2A2B',
  },
];

function toQrPayload(pass: TransitPass, savedOffline: boolean): QrPassPayload {
  return {
    id: pass.id,
    title:
      pass.mode === 'flight'
        ? 'THẺ LÊN MÁY BAY ĐIỆN TỬ'
        : pass.mode === 'metro'
        ? 'VÉ METRO TUYẾN 1 TP.HCM'
        : 'THẺ LÊN TÀU ĐƯỜNG SẮT VN',
    routeLine: `${pass.originCode} → ${pass.destCode} · ${pass.originName}`,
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
  const [networkState, setNetworkState] = useState<WalletNetworkState>('online');
  const [activeTab, setActiveTab] = useState<TabKey>('journey');
  const [biometricLocked, setBiometricLocked] = useState(false);

  const [qrPass, setQrPass] = useState<QrPassPayload | null>(null);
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

  const activePass = useMemo(() => {
    if (networkState === 'empty') return null;
    return passes.find((p) => p.id === activePassId) ?? passes[0] ?? null;
  }, [passes, activePassId, networkState]);

  const tripOptions = useMemo<ComboboxOption<string>[]>(() => {
    if (passes.length === 0) {
      return [{ value: '__none__', label: 'Chưa có hành trình', meta: 'Thêm mã đặt chỗ mới' }];
    }
    return passes.map((p) => ({
      value: p.id,
      label: p.selectorLabel,
      meta: `${p.operator} · ${p.dateLabel} · ${p.departureTime}`,
      dotColor: p.id === activePassId ? '#C97A2B' : '#5E5A53',
    }));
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

  const handleSelectTrip = useCallback((nextId: string) => {
    if (nextId === '__none__') {
      setAddSheetOpen(true);
      return;
    }
    setActivePassId(nextId);
    setNetworkState((prev) => (prev === 'empty' ? 'online' : prev));
  }, []);

  const handleSelectPassFromWallet = useCallback(
    (id: string, jumpToJourney = false) => {
      setActivePassId(id);
      setNetworkState((prev) => (prev === 'empty' ? 'online' : prev));
      if (jumpToJourney) {
        handleTabChange('journey');
      }
    },
    [handleTabChange]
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
    setNetworkState('online');
  }, []);

  const handleRestoreDefaults = useCallback(() => {
    setPasses(INITIAL_PASSES);
    setActivePassId(INITIAL_PASSES[0].id);
    setNetworkState('online');
  }, []);

  const handleNetworkChange = useCallback((next: WalletNetworkState) => {
    setNetworkState((prev) => {
      if (next === 'empty' && prev !== 'empty') {
        setToast({
          id: `empty-${Date.now()}`,
          message: 'Đã chuyển sang trạng thái chưa có vé.',
          undoLabel: 'Hoàn tác',
          onUndo: () => setNetworkState(prev),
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
      label: 'Hành trình',
      icon: <Navigation className="w-5 h-5" strokeWidth={1.45} aria-hidden="true" />,
    },
    {
      key: 'metro',
      label: 'Vé Metro',
      icon: <TramFront className="w-5 h-5" strokeWidth={1.45} aria-hidden="true" />,
    },
    {
      key: 'history',
      label: 'Lịch sử',
      icon: <Clock className="w-5 h-5" strokeWidth={1.45} aria-hidden="true" />,
    },
    {
      key: 'wallet',
      label: 'Ví vé',
      icon: <WalletCards className="w-5 h-5" strokeWidth={1.45} aria-hidden="true" />,
    },
  ];

  return (
    <div
      data-surface-mode="operate"
      data-motion-style="industrial-mechanical"
      className="min-h-[100dvh] w-full bg-backdrop sm:flex sm:items-center sm:justify-center sm:p-4"
    >
      {/* Mobile Phone Shell Contract: full-bleed < 640px, calibrated 430x844 frame >= 640px */}
      <div
        ref={setPhoneShellEl}
        className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas text-ink overflow-hidden flex flex-col relative"
      >
        {/* COMPACT STICKY TOP BAR */}
        <header className="shrink-0 relative z-30 bg-canvas border-b border-line px-3.5 pt-safe-top pb-2.5">
          {/* Row 1: BrandLogo + Network/Wallet State Combobox (exact h-11 parity) */}
          <div className="flex items-center justify-between gap-2">
            <BrandLogo />
            <Combobox
              ariaLabel="Trạng thái kết nối và ví vé"
              value={networkState}
              options={NETWORK_OPTIONS}
              onChange={handleNetworkChange}
              align="right"
              className="w-[196px] sm:w-[208px] shrink-0"
              menuMinWidth="min-w-[236px]"
            />
          </div>

          {/* Row 2: Active Trip Selector Combobox (h-11, generous width, zero truncation) */}
          <div className="mt-2 flex items-center gap-2">
            <Combobox
              ariaLabel="Chọn hành trình đang theo dõi"
              value={networkState === 'empty' ? '__none__' : activePassId}
              options={
                networkState === 'empty'
                  ? [{ value: '__none__', label: 'Chưa có vé hành trình', meta: 'Chạm để thêm mã đặt chỗ' }]
                  : tripOptions
              }
              onChange={handleSelectTrip}
              prefixIcon={<Ticket className="w-4 h-4" strokeWidth={1.45} aria-hidden="true" />}
              className="flex-1 min-w-0"
              menuMinWidth="min-w-full"
            />
          </div>
        </header>

        {/* SCROLLABLE MOBILE VIEWPORT BODY */}
        <main
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3.5 phone-scroll relative z-10"
        >
          <PageTransition transitionKey={activeTab}>
            {activeTab === 'journey' && (
              <JourneyTab
                pass={activePass}
                networkState={networkState}
                biometricLocked={biometricLocked}
                onUnlockBiometric={() => setBiometricLocked(false)}
                onOpenQr={handleOpenTransitQr}
                onOpenAddBooking={() => setAddSheetOpen(true)}
                onRetrySync={() => setNetworkState('online')}
              />
            )}

            {activeTab === 'metro' && <MetroTab onOpenMetroQr={setQrPass} />}

            {activeTab === 'history' && <HistoryTab />}

            {activeTab === 'wallet' && (
              <WalletTab
                passes={networkState === 'empty' ? [] : passes}
                activePassId={activePassId}
                biometricLocked={biometricLocked}
                onToggleBiometric={setBiometricLocked}
                onSelectPass={handleSelectPassFromWallet}
                onOpenQr={handleOpenTransitQr}
                onOpenAddBooking={() => setAddSheetOpen(true)}
              />
            )}
          </PageTransition>
        </main>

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

        {/* UNDO-ONLY TOAST HOST (contained inside phone viewport) */}
        <ToastHost notice={toast} onDismiss={() => setToast(null)} />

        {/* FULL-BRIGHTNESS QR PASS BOTTOM SHEET (strictly inside phone viewport) */}
        <QrPassSheet
          pass={qrPass}
          onClose={() => setQrPass(null)}
          isOffline={networkState === 'offline'}
          portalContainer={phoneShellEl}
          onSavedOffline={handleSavedOffline}
        />

        {/* ADD BOOKING BOTTOM SHEET (strictly inside phone viewport) */}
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
