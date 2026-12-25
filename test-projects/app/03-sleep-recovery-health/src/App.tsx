import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BluetoothOff,
  Moon,
  RefreshCw,
  Sun,
  User,
  Watch,
} from 'lucide-react';
import {
  DEFAULT_HABITS,
  DEVICE_PROFILE,
  NIGHT_RECORDS,
  type BiometricAnomaly,
  type NavTab,
  type SyncState,
} from './data/biometrics';
import { AnomalyDetailSheet, JournalSheet } from './components/sheets/BiometricSheets';
import { HeartTab } from './components/tabs/HeartTab';
import { ProfileTab } from './components/tabs/ProfileTab';
import { SleepTab } from './components/tabs/SleepTab';
import { TodayTab } from './components/tabs/TodayTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { Button, type ButtonActionState } from './components/ui/Button';
import { Combobox, type ComboboxOption } from './components/ui/Combobox';
import { PageTransition } from './components/ui/PageTransition';
import { SyncingFeedSkeleton } from './components/ui/Skeleton';
import { ToastHost, type ToastPayload } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

const SYNC_OPTIONS: ComboboxOption<SyncState>[] = [
  { value: 'synced', label: 'Đã đồng bộ', dotColor: '#58B894' },
  { value: 'syncing', label: 'Đang đồng bộ', dotColor: '#D9A45B' },
  { value: 'unworn', label: 'Chưa đeo thiết bị', dotColor: '#9CA6B5' },
  { value: 'ble_error', label: 'Mất kết nối BLE', dotColor: '#E26D6D' },
];

const NAV_TABS: { id: NavTab; label: string; Icon: typeof Sun }[] = [
  { id: 'today', label: 'Hôm nay', Icon: Sun },
  { id: 'sleep', label: 'Giấc ngủ', Icon: Moon },
  { id: 'heart', label: 'Nhịp tim', Icon: Activity },
  { id: 'profile', label: 'Hồ sơ', Icon: User },
];

function buildInitialHabits(): Record<string, boolean> {
  return DEFAULT_HABITS.reduce<Record<string, boolean>>((acc, item) => {
    acc[item.id] = item.defaultDone;
    return acc;
  }, {});
}

function buildInitialJournals(): Record<string, string> {
  return NIGHT_RECORDS.reduce<Record<string, string>>((acc, n) => {
    acc[n.id] = n.defaultNote;
    return acc;
  }, {});
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [selectedNightId, setSelectedNightId] = useState<string>(NIGHT_RECORDS[0].id);
  const [syncState, setSyncState] = useState<SyncState>('synced');
  const [privacyLocked, setPrivacyLocked] = useState<boolean>(false);

  const [habitMap, setHabitMap] = useState<Record<string, boolean>>(buildInitialHabits);
  const [journals, setJournals] = useState<Record<string, string>>(buildInitialJournals);
  const [journalDraft, setJournalDraft] = useState<string>(NIGHT_RECORDS[0].defaultNote);
  const [journalOpen, setJournalOpen] = useState<boolean>(false);
  const [selectedAnomaly, setSelectedAnomaly] = useState<BiometricAnomaly | null>(null);

  const [retryState, setRetryState] = useState<ButtonActionState>('idle');
  const [toast, setToast] = useState<ToastPayload | null>(null);

  const feedRef = useRef<HTMLElement>(null);
  const retryTimerRef = useRef<number | null>(null);

  useSmoothScroll(feedRef);

  const night = useMemo(
    () => NIGHT_RECORDS.find((n) => n.id === selectedNightId) ?? NIGHT_RECORDS[0],
    [selectedNightId]
  );

  const nightOptions = useMemo<ComboboxOption<string>[]>(
    () =>
      NIGHT_RECORDS.map((n) => ({
        value: n.id,
        label: n.selectorLabel,
        dotColor:
          n.readinessTone === 'sage'
            ? '#58B894'
            : n.readinessTone === 'danger'
              ? '#E26D6D'
              : '#D9A45B',
      })),
    []
  );

  useEffect(() => {
    setJournalDraft(journals[night.id] ?? '');
  }, [night.id, journals]);

  useEffect(() => {
    return () => {
      if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
    };
  }, []);

  const handleTabChange = (next: NavTab) => {
    setActiveTab(next);
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleToggleHabit = useCallback((id: string) => {
    setHabitMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleResetHabits = useCallback(() => {
    const snapshot = { ...habitMap };
    const cleared = Object.keys(snapshot).reduce<Record<string, boolean>>((acc, k) => {
      acc[k] = false;
      return acc;
    }, {});
    setHabitMap(cleared);
    setToast({
      id: Date.now(),
      message: 'Đã đặt lại thói quen hôm nay.',
      actionLabel: 'Hoàn tác',
      onAction: () => setHabitMap(snapshot),
    });
  }, [habitMap]);

  const handleSaveJournal = useCallback((nightId: string, value: string) => {
    setJournals((prev) => ({ ...prev, [nightId]: value }));
  }, []);

  const handleRetryBle = useCallback(() => {
    if (retryState === 'loading') return;
    setRetryState('loading');
    retryTimerRef.current = window.setTimeout(() => {
      setRetryState('success');
      retryTimerRef.current = window.setTimeout(() => {
        setSyncState('synced');
        setRetryState('idle');
      }, 650);
    }, 520);
  }, [retryState]);

  const showFeedPlaceholder = activeTab !== 'profile' && (syncState === 'syncing' || syncState === 'unworn');

  return (
    <div className="min-h-[100dvh] w-full bg-studio sm:flex sm:items-center sm:justify-center sm:p-4 overflow-x-clip">
      {/* Calibrated Mobile Phone Shell: full-bleed 100dvh on <640px, centered 430x844 frame on >=640px */}
      <div className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas text-ink overflow-hidden flex flex-col relative">
        {/* Compact Sticky Top Bar */}
        <header className="relative z-30 flex-none bg-surface border-b border-line specular-top px-3.5 pb-2.5 safe-top-bar">
          <div className="flex items-center justify-between gap-2">
            <BrandLogo />
            <div className="flex items-center gap-1.5 font-mono text-[11.5px] tabular-nums text-ink-3">
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    syncState === 'synced'
                      ? '#58B894'
                      : syncState === 'ble_error'
                        ? '#E26D6D'
                        : '#D9A45B',
                }}
                aria-hidden="true"
              />
              <span>Pin {DEVICE_PROFILE.batteryPct}%</span>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <Combobox
              value={selectedNightId}
              options={nightOptions}
              onChange={(next) => {
                setSelectedNightId(next);
                if (syncState === 'unworn') setSyncState('synced');
              }}
              ariaLabel="Chọn đêm theo dõi"
              className="flex-1 min-w-0"
            />
            <Combobox
              value={syncState}
              options={SYNC_OPTIONS}
              onChange={setSyncState}
              ariaLabel="Trạng thái đồng bộ thiết bị"
              align="right"
              className="flex-1 min-w-0"
            />
          </div>
        </header>

        {/* Scrollable Biometric Feed */}
        <main
          ref={feedRef}
          className="relative z-10 flex-1 overflow-y-auto overscroll-contain px-3.5 pt-3.5 pb-6 phone-feed-scroll"
        >
          {/* Error / BLE Offline Banner (<= 15 words, preserves local journal draft + inline Retry) */}
          {syncState === 'ble_error' && (
            <div
              role="alert"
              className="mb-3.5 rounded-2xl bg-danger/10 border border-danger-line p-3.5 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <BluetoothOff
                  className="h-4 w-4 text-danger shrink-0 mt-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="text-[13px] leading-[1.45] text-ink">
                  Mất kết nối BLE với Band S2. Bản nháp nhật ký vẫn được giữ.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  compact
                  actionState={retryState}
                  icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />}
                  onClick={handleRetryBle}
                  className="flex-1"
                >
                  {retryState === 'loading'
                    ? 'Đang kết nối…'
                    : retryState === 'success'
                      ? 'Đã kết nối lại'
                      : 'Thử lại BLE'}
                </Button>
                <Button
                  variant="ghost"
                  compact
                  onClick={() => setJournalOpen(true)}
                >
                  Mở nháp
                </Button>
              </div>
            </div>
          )}

          {showFeedPlaceholder && syncState === 'syncing' ? (
            <SyncingFeedSkeleton />
          ) : showFeedPlaceholder && syncState === 'unworn' ? (
            <section
              aria-label="Chưa đeo thiết bị"
              className="rounded-2xl bg-surface border border-line specular-top px-5 py-9 text-center space-y-4"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-elevated border border-line-strong">
                <Watch className="h-5 w-5 text-accent" strokeWidth={1.45} aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-[16px] font-semibold leading-[1.35] text-ink">
                  Chưa ghi nhận tín hiệu đeo
                </h2>
                <p className="text-[13px] leading-[1.5] text-ink-3 max-w-[260px] mx-auto">
                  Đeo Nhịp Sâu Band S2 trước khi ngủ để thu giản đồ và HRV đêm.
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    setSelectedNightId('2026-12-23');
                    setSyncState('synced');
                  }}
                >
                  Xem dữ liệu đêm 23/12
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => setSyncState('synced')}
                >
                  Đồng bộ lại thiết bị
                </Button>
              </div>
            </section>
          ) : (
            <PageTransition viewKey={`${activeTab}-${night.id}`}>
              {activeTab === 'today' && (
                <TodayTab
                  night={night}
                  habits={DEFAULT_HABITS}
                  habitMap={habitMap}
                  onToggleHabit={handleToggleHabit}
                  onResetHabits={handleResetHabits}
                  journalText={journals[night.id] ?? ''}
                  onOpenJournal={() => setJournalOpen(true)}
                  privacyLocked={privacyLocked}
                  onUnlockPrivacy={() => setPrivacyLocked(false)}
                />
              )}
              {activeTab === 'sleep' && (
                <SleepTab
                  night={night}
                  privacyLocked={privacyLocked}
                  onUnlockPrivacy={() => setPrivacyLocked(false)}
                />
              )}
              {activeTab === 'heart' && (
                <HeartTab
                  night={night}
                  privacyLocked={privacyLocked}
                  onUnlockPrivacy={() => setPrivacyLocked(false)}
                  onSelectAnomaly={setSelectedAnomaly}
                />
              )}
              {activeTab === 'profile' && (
                <ProfileTab
                  night={night}
                  syncState={syncState}
                  privacyLocked={privacyLocked}
                  onTogglePrivacy={() => setPrivacyLocked((prev) => !prev)}
                />
              )}
            </PageTransition>
          )}
        </main>

        {/* 4-Tab Bottom Navigation Bar */}
        <nav
          aria-label="Điều hướng chính"
          className="relative z-20 flex-none min-h-[56px] bg-surface border-t border-line specular-top px-2 pt-1.5 safe-bottom-bar"
        >
          <div className="grid grid-cols-4 gap-1">
            {NAV_TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleTabChange(id)}
                  className={[
                    'relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5',
                    'transition-[color,background-color,transform] duration-150 active:scale-[0.97] touch-manipulation',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
                    active ? 'text-accent bg-elevated/70' : 'text-ink-3 hover:text-ink-2',
                  ].join(' ')}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-6 rounded-full bg-accent"
                    />
                  )}
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.45} aria-hidden="true" />
                  <span className="text-[11px] font-medium leading-[1.4]">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Content-Retaining Bottom Sheets & Undo Toast strictly inside phone shell */}
        <JournalSheet
          night={journalOpen ? night : null}
          draft={journalDraft}
          onDraftChange={setJournalDraft}
          onSave={handleSaveJournal}
          onClose={() => setJournalOpen(false)}
          bleDisconnected={syncState === 'ble_error'}
        />

        <AnomalyDetailSheet
          anomaly={selectedAnomaly}
          privacyLocked={privacyLocked}
          onClose={() => setSelectedAnomaly(null)}
        />

        <ToastHost toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </div>
  );
}
