import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  CalendarDays,
  ChevronDown,
  Moon,
  RefreshCw,
  Sun,
  User,
  Watch,
  WifiOff,
} from 'lucide-react';
import {
  DEFAULT_HABITS,
  NIGHT_RECORDS,
  type HeartHighlight,
  type NavTab,
  type SyncState,
} from './data/biometrics';
import {
  HighlightDetailSheet,
  JournalSheet,
  MetricsExplainerSheet,
  NightPickerSheet,
} from './components/sheets/BiometricSheets';
import { HeartTab } from './components/tabs/HeartTab';
import { ProfileTab } from './components/tabs/ProfileTab';
import { SleepTab } from './components/tabs/SleepTab';
import { TodayTab } from './components/tabs/TodayTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { Button, type ButtonActionState } from './components/ui/Button';
import { PageTransition } from './components/ui/PageTransition';
import { SyncingFeedSkeleton } from './components/ui/Skeleton';
import { ToastHost, type ToastPayload } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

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
  const [isBrowserOffline, setIsBrowserOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [privacyLocked, setPrivacyLocked] = useState<boolean>(false);

  const [habitMap, setHabitMap] = useState<Record<string, boolean>>(buildInitialHabits);
  const [journals, setJournals] = useState<Record<string, string>>(buildInitialJournals);
  const [journalDraft, setJournalDraft] = useState<string>(NIGHT_RECORDS[0].defaultNote);

  const [nightPickerOpen, setNightPickerOpen] = useState<boolean>(false);
  const [metricsSheetOpen, setMetricsSheetOpen] = useState<boolean>(false);
  const [journalOpen, setJournalOpen] = useState<boolean>(false);
  const [selectedHighlight, setSelectedHighlight] = useState<HeartHighlight | null>(null);

  const [retryState, setRetryState] = useState<ButtonActionState>('idle');
  const [toast, setToast] = useState<ToastPayload | null>(null);

  const feedRef = useRef<HTMLElement>(null);
  const retryTimerRef = useRef<number | null>(null);

  useSmoothScroll(feedRef);

  const night = useMemo(
    () => NIGHT_RECORDS.find((n) => n.id === selectedNightId) ?? NIGHT_RECORDS[0],
    [selectedNightId]
  );

  // Passive real connectivity listener (zero fake QA dropdowns in consumer header)
  useEffect(() => {
    const onOnline = () => setIsBrowserOffline(false);
    const onOffline = () => setIsBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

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

  const handleRetryConnection = useCallback(() => {
    if (retryState === 'loading') return;
    setRetryState('loading');
    retryTimerRef.current = window.setTimeout(() => {
      setRetryState('success');
      retryTimerRef.current = window.setTimeout(() => {
        setSyncState('synced');
        setIsBrowserOffline(typeof navigator !== 'undefined' ? !navigator.onLine : false);
        setRetryState('idle');
      }, 650);
    }, 520);
  }, [retryState]);

  const showOfflineBanner = isBrowserOffline || syncState === 'disconnected';
  const showFeedPlaceholder =
    activeTab !== 'profile' && (syncState === 'syncing' || syncState === 'unworn');

  return (
    <div className="min-h-[100dvh] w-full bg-studio sm:flex sm:items-center sm:justify-center sm:p-4 overflow-x-clip">
      {/* Mobile Phone Shell: full-bleed 100dvh on <640px, centered 430x844 frame on >=640px */}
      <div className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas text-ink overflow-hidden flex flex-col relative">
        {/* Clean 1-Title, 1-Action Consumer Mobile Top Bar */}
        <header className="relative z-30 flex-none bg-surface border-b border-line specular-top px-3.5 pb-2.5 safe-top-bar">
          <div className="flex items-center justify-between gap-2">
            <BrandLogo compact />
            <button
              type="button"
              onClick={() => setNightPickerOpen(true)}
              aria-label={`Chọn đêm muốn xem, đang xem ${night.selectorLabel}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-elevated border border-line-strong specular-top-subtle px-3 py-1.5 text-[13px] font-medium leading-[1.4] text-ink hover:bg-hover active:scale-[0.98] transition-[transform,background-color] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
            >
              <CalendarDays
                className="h-3.5 w-3.5 text-accent shrink-0"
                strokeWidth={1.55}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{night.shortPillLabel}</span>
              <ChevronDown
                className="h-3.5 w-3.5 text-ink-3 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          </div>
        </header>

        {/* Scrollable Consumer Feed */}
        <main
          ref={feedRef}
          className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 pt-3.5 pb-6 phone-feed-scroll"
        >
          {/* Safety-First Recovery Banner (<= 15 words, draft preserved, natural language) */}
          {showOfflineBanner && (
            <div
              role="alert"
              className="mb-3.5 rounded-2xl bg-danger/10 border border-danger-line p-3.5 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <WifiOff
                  className="h-4 w-4 text-danger shrink-0 mt-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="text-[13px] leading-[1.45] text-ink">
                  Chưa kết nối được vòng tay. Ghi chú của bạn vẫn an toàn trên máy.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  compact
                  actionState={retryState}
                  icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />}
                  onClick={handleRetryConnection}
                  className="flex-1"
                >
                  {retryState === 'loading'
                    ? 'Đang kết nối…'
                    : retryState === 'success'
                      ? 'Đã kết nối lại'
                      : 'Kết nối lại'}
                </Button>
                <Button
                  variant="ghost"
                  compact
                  onClick={() => setJournalOpen(true)}
                >
                  Xem ghi chú
                </Button>
              </div>
            </div>
          )}

          {showFeedPlaceholder && syncState === 'syncing' ? (
            <SyncingFeedSkeleton />
          ) : showFeedPlaceholder && syncState === 'unworn' ? (
            <section
              aria-label="Chưa đeo vòng tay đêm qua"
              className="rounded-2xl bg-surface border border-line specular-top px-5 py-9 text-center space-y-4"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-elevated border border-line-strong">
                <Watch className="h-5 w-5 text-accent" strokeWidth={1.45} aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h1 className="font-display text-[17px] font-semibold leading-[1.35] text-ink">
                  Đêm qua bạn chưa đeo vòng tay
                </h1>
                <p className="text-[13px] leading-[1.52] text-ink-3 max-w-[265px] mx-auto">
                  Đeo Nhịp Sâu trước khi ngủ để sáng mai xem sức phục hồi và giấc ngủ của bạn.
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
                  Xem lại đêm 23/12
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => setSyncState('synced')}
                >
                  Cập nhật lại dữ liệu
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
                  onOpenMetricsExplainer={() => setMetricsSheetOpen(true)}
                  onGoToSleepTab={() => handleTabChange('sleep')}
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
                  onSelectHighlight={setSelectedHighlight}
                  onOpenMetricsExplainer={() => setMetricsSheetOpen(true)}
                />
              )}
              {activeTab === 'profile' && (
                <ProfileTab
                  night={night}
                  syncState={syncState}
                  onChangeSyncState={setSyncState}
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
        <NightPickerSheet
          open={nightPickerOpen}
          nights={NIGHT_RECORDS}
          selectedNightId={night.id}
          privacyLocked={privacyLocked}
          onSelect={(nextId) => {
            setSelectedNightId(nextId);
            if (syncState === 'unworn') setSyncState('synced');
          }}
          onClose={() => setNightPickerOpen(false)}
        />

        <MetricsExplainerSheet
          night={metricsSheetOpen ? night : null}
          privacyLocked={privacyLocked}
          onUnlockPrivacy={() => setPrivacyLocked(false)}
          onClose={() => setMetricsSheetOpen(false)}
        />

        <JournalSheet
          night={journalOpen ? night : null}
          draft={journalDraft}
          onDraftChange={setJournalDraft}
          onSave={handleSaveJournal}
          onClose={() => setJournalOpen(false)}
          offlineOrDisconnected={showOfflineBanner}
        />

        <HighlightDetailSheet
          highlight={selectedHighlight}
          privacyLocked={privacyLocked}
          onClose={() => setSelectedHighlight(null)}
        />

        <ToastHost toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </div>
  );
}
