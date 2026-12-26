import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AutomationsTab } from './components/AutomationsTab';
import { BottomNav } from './components/BottomNav';
import { DeviceControlSheet } from './components/DeviceControlSheet';
import { DevicesTab } from './components/DevicesTab';
import { EnergyTab } from './components/EnergyTab';
import { HomeTab } from './components/HomeTab';
import {
  EmptyHubState,
  HubSyncSkeleton,
  OfflineBanner,
} from './components/HubStatusStates';
import { TopBar } from './components/TopBar';
import type { ButtonActionState } from './components/ui/Button';
import { PageTransition } from './components/ui/PageTransition';
import { ToastHost } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';
import {
  BLENDED_RATE_USD,
  computeTotalWatts,
  getHourlyCostUsd,
  INITIAL_HUBS,
} from './data/smartHomeData';
import type {
  EnergyFeedbackEvent,
  HubState,
  NavTab,
  RectSnapshot,
  RoomFilter,
  SceneId,
  SmartDevice,
  SmartHubProfile,
  TimerPreset,
  ToastItem,
} from './types';

const INITIAL_SCENE_STATES: Record<SceneId, ButtonActionState> = {
  leave: 'idle',
  arrive: 'idle',
  sleep: 'idle',
  eco: 'idle',
};

function snapshotRect(el?: HTMLElement | null): RectSnapshot | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function applySceneToDevices(
  list: SmartDevice[],
  scene: SceneId,
  guestLocked: boolean
): SmartDevice[] {
  return list.map((d) => {
    const locked = Boolean(guestLocked && d.guestLockable);
    if (scene === 'leave') {
      if (d.kind === 'curtain') return { ...d, isOn: false, value: 0 };
      return { ...d, isOn: false };
    }
    if (scene === 'arrive') {
      if (d.kind === 'ac') return { ...d, isOn: true, value: 72 };
      if (d.kind === 'light') return { ...d, isOn: true, value: 80 };
      if (d.kind === 'purifier') return { ...d, isOn: true, value: 55 };
      if (d.kind === 'curtain') return { ...d, isOn: true, value: 70 };
      return d;
    }
    if (scene === 'sleep') {
      if (d.kind === 'ac') return { ...d, isOn: true, value: 74 };
      if (d.kind === 'light') return { ...d, isOn: false };
      if (d.kind === 'purifier') return { ...d, isOn: true, value: 30 };
      if (d.kind === 'curtain') return { ...d, isOn: false, value: 0 };
      if (!locked && d.kind === 'outlet') return { ...d, isOn: false };
      return d;
    }
    // eco: Eco Save
    if (d.kind === 'ac') return { ...d, isOn: true, value: 76 };
    if (d.kind === 'light') return { ...d, isOn: true, value: 45 };
    if (d.kind === 'purifier') return { ...d, isOn: true, value: 30 };
    if (d.kind === 'heater' || d.kind === 'outlet') {
      return { ...d, isOn: false };
    }
    return d;
  });
}

export function App() {
  const [hubs, setHubs] = useState<SmartHubProfile[]>(INITIAL_HUBS);
  const [activeHubId, setActiveHubId] = useState<string>(INITIAL_HUBS[0].id);
  const [hubState, setHubState] = useState<HubState>(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false
      ? 'offline'
      : 'stable'
  );
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [roomFilter, setRoomFilter] = useState<RoomFilter>('all');
  const [guestLocked, setGuestLocked] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [activeScene, setActiveScene] = useState<SceneId | null>(null);
  const [sceneStates, setSceneStates] =
    useState<Record<SceneId, ButtonActionState>>(INITIAL_SCENE_STATES);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [retryingOffline, setRetryingOffline] = useState(false);
  const [energyFeedback, setEnergyFeedback] =
    useState<EnergyFeedbackEvent | null>(null);

  const scrollRef = useRef<HTMLElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const feedbackSeqRef = useRef<number>(0);
  const feedbackClearTimerRef = useRef<number | null>(null);
  useSmoothScroll(scrollRef);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (feedbackClearTimerRef.current !== null) {
        window.clearTimeout(feedbackClearTimerRef.current);
      }
    };
  }, []);

  // Automatic real browser connectivity detection (zero QA chrome)
  useEffect(() => {
    const handleOnline = () => {
      setHubState((prev) => (prev === 'offline' ? 'stable' : prev));
    };
    const handleOffline = () => {
      setHubState('offline');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const activeHub = useMemo(
    () => hubs.find((h) => h.id === activeHubId) ?? hubs[0],
    [hubs, activeHubId]
  );

  const totalWatts = useMemo(
    () => computeTotalWatts(activeHub.devices),
    [activeHub.devices]
  );

  const todayKwh = activeHub.baseTodayKwh;
  const estimatedUsd = todayKwh * BLENDED_RATE_USD;

  const selectedDevice = useMemo(
    () => activeHub.devices.find((d) => d.id === selectedDeviceId) ?? null,
    [activeHub.devices, selectedDeviceId]
  );

  const lockedDeviceCount = useMemo(
    () =>
      guestLocked
        ? activeHub.devices.filter((d) => d.guestLockable).length
        : 0,
    [activeHub.devices, guestLocked]
  );

  const emitEnergyFeedback = useCallback(
    (
      prevDevices: SmartDevice[],
      nextDevices: SmartDevice[],
      sourceRect?: RectSnapshot | null
    ) => {
      const prevWatts = computeTotalWatts(prevDevices);
      const nextWatts = computeTotalWatts(nextDevices);
      const deltaHourlyUsd =
        getHourlyCostUsd(nextWatts) - getHourlyCostUsd(prevWatts);
      const deltaActive =
        nextDevices.filter((d) => d.isOn).length -
        prevDevices.filter((d) => d.isOn).length;

      const affectedDeviceIds = nextDevices
        .filter((nextDev, idx) => {
          const prevDev = prevDevices[idx];
          return (
            !prevDev ||
            prevDev.isOn !== nextDev.isOn ||
            prevDev.value !== nextDev.value
          );
        })
        .map((d) => d.id);

      if (
        Math.abs(deltaHourlyUsd) < 0.005 &&
        deltaActive === 0 &&
        affectedDeviceIds.length === 0
      ) {
        return;
      }

      feedbackSeqRef.current += 1;
      setEnergyFeedback({
        seq: feedbackSeqRef.current,
        deltaHourlyUsd,
        deltaActive,
        sourceRect: sourceRect ?? null,
        affectedDeviceIds,
      });

      if (feedbackClearTimerRef.current !== null) {
        window.clearTimeout(feedbackClearTimerRef.current);
      }
      feedbackClearTimerRef.current = window.setTimeout(() => {
        setEnergyFeedback(null);
      }, 2400);
    },
    []
  );

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>, durationMs = 5200) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-1), { ...toast, id }]);
      schedule(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, durationMs);
    },
    [schedule]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateActiveDevices = useCallback(
    (updater: (devices: SmartDevice[]) => SmartDevice[]) => {
      setHubs((prev) =>
        prev.map((hub) =>
          hub.id === activeHubId
            ? { ...hub, devices: updater(hub.devices) }
            : hub
        )
      );
    },
    [activeHubId]
  );

  const handleSelectTab = useCallback(
    (nextTab: NavTab) => {
      if (nextTab === activeTab) return;
      setActiveTab(nextTab);
      scrollRef.current?.scrollTo({
        top: 0,
        behavior: 'instant' as ScrollBehavior,
      });
    },
    [activeTab]
  );

  const handleHubChange = useCallback((nextHubId: string) => {
    setActiveHubId(nextHubId);
    setSelectedDeviceId(null);
    setRoomFilter('all');
    setActiveScene(null);
    setEnergyFeedback(null);
    scrollRef.current?.scrollTo({
      top: 0,
      behavior: 'instant' as ScrollBehavior,
    });
  }, []);

  const handleRetryReconnect = useCallback(() => {
    setRetryingOffline(true);
    schedule(() => {
      setRetryingOffline(false);
      setHubState('stable');
    }, 450);
  }, [schedule]);

  const handleRestoreDevices = useCallback(() => {
    const template = INITIAL_HUBS.find((h) => h.id === activeHubId);
    if (!template) return;
    updateActiveDevices(() => template.devices.map((d) => ({ ...d })));
  }, [activeHubId, updateActiveDevices]);

  const handleToggleDevice = useCallback(
    (deviceId: string, triggerEl?: HTMLElement) => {
      const target = activeHub.devices.find((d) => d.id === deviceId);
      if (!target) return;
      if (guestLocked && target.guestLockable) return;

      const sourceRect = snapshotRect(triggerEl);
      const prevDevices = activeHub.devices;
      const prevIsOn = target.isOn;
      const nextDevices = prevDevices.map((d) =>
        d.id === deviceId ? { ...d, isOn: !prevIsOn } : d
      );

      // 0ms optimistic flip + immediate spatial energy feedback
      updateActiveDevices(() => nextDevices);
      setActiveScene(null);
      emitEnergyFeedback(prevDevices, nextDevices, sourceRect);

      // Empathetic rollback with Retry snackbar when offline
      if (hubState === 'offline') {
        schedule(() => {
          updateActiveDevices(() => prevDevices);
          emitEnergyFeedback(nextDevices, prevDevices, null);
          pushToast({
            tone: 'error',
            message: `Could not switch ${target.name} while offline`,
            actionLabel: 'Retry',
            onAction: () => {
              setHubState('stable');
              updateActiveDevices(() => nextDevices);
              emitEnergyFeedback(prevDevices, nextDevices, null);
            },
          });
        }, 320);
      }
    },
    [
      activeHub.devices,
      emitEnergyFeedback,
      guestLocked,
      hubState,
      pushToast,
      schedule,
      updateActiveDevices,
    ]
  );

  const handleChangeDeviceValue = useCallback(
    (deviceId: string, nextValue: number, triggerEl?: HTMLElement) => {
      const target = activeHub.devices.find((d) => d.id === deviceId);
      if (!target || (guestLocked && target.guestLockable)) return;

      const sourceRect = snapshotRect(triggerEl);
      const prevDevices = activeHub.devices;
      const nextDevices = prevDevices.map((d) =>
        d.id === deviceId ? { ...d, value: nextValue } : d
      );

      updateActiveDevices(() => nextDevices);
      emitEnergyFeedback(prevDevices, nextDevices, sourceRect);

      if (hubState === 'offline') {
        schedule(() => {
          updateActiveDevices(() => prevDevices);
          emitEnergyFeedback(nextDevices, prevDevices, null);
          pushToast({
            tone: 'error',
            message: 'Offline — kept your previous setting',
            actionLabel: 'Retry',
            onAction: () => {
              setHubState('stable');
              updateActiveDevices(() => nextDevices);
              emitEnergyFeedback(prevDevices, nextDevices, null);
            },
          });
        }, 300);
      }
    },
    [
      activeHub.devices,
      emitEnergyFeedback,
      guestLocked,
      hubState,
      pushToast,
      schedule,
      updateActiveDevices,
    ]
  );

  const handleChangeTimer = useCallback(
    (deviceId: string, timer: TimerPreset) => {
      updateActiveDevices((list) =>
        list.map((d) => (d.id === deviceId ? { ...d, timer } : d))
      );
    },
    [updateActiveDevices]
  );

  const handleQuickApplySaving = useCallback(
    (
      deviceId: string,
      kind: 'ac-eco' | 'heater-off',
      triggerEl?: HTMLElement
    ) => {
      if (kind === 'ac-eco') {
        handleChangeDeviceValue(deviceId, 76, triggerEl);
      } else {
        handleToggleDevice(deviceId, triggerEl);
      }
    },
    [handleChangeDeviceValue, handleToggleDevice]
  );

  const handleTriggerScene = useCallback(
    (scene: SceneId, triggerEl?: HTMLElement) => {
      const sourceRect = snapshotRect(triggerEl);
      setSceneStates((prev) => ({ ...prev, [scene]: 'loading' }));

      schedule(() => {
        if (hubState === 'offline') {
          setSceneStates((prev) => ({ ...prev, [scene]: 'error' }));
          pushToast({
            tone: 'error',
            message: 'Could not run scene while offline',
            actionLabel: 'Retry',
            onAction: () => setHubState('stable'),
          });
          schedule(() => {
            setSceneStates((prev) => ({ ...prev, [scene]: 'idle' }));
          }, 1600);
          return;
        }

        const snapshot = activeHub.devices.map((d) => ({ ...d }));
        const nextDevices = applySceneToDevices(snapshot, scene, guestLocked);

        updateActiveDevices(() => nextDevices);
        emitEnergyFeedback(snapshot, nextDevices, sourceRect);
        setActiveScene(scene);
        setSceneStates((prev) => ({ ...prev, [scene]: 'success' }));

        // Undo snackbar strictly reserved for bulk-off "Leave Home"
        if (scene === 'leave') {
          pushToast({
            tone: 'neutral',
            message: 'All home devices turned off',
            actionLabel: 'Undo',
            onAction: () => {
              updateActiveDevices(() => snapshot);
              emitEnergyFeedback(nextDevices, snapshot, null);
              setActiveScene(null);
            },
          });
        }

        schedule(() => {
          setSceneStates((prev) => ({ ...prev, [scene]: 'idle' }));
        }, 1200);
      }, 280);
    },
    [
      activeHub.devices,
      emitEnergyFeedback,
      guestLocked,
      hubState,
      pushToast,
      schedule,
      updateActiveDevices,
    ]
  );

  const handleToggleRule = useCallback(
    (ruleId: string) => {
      if (hubState === 'offline') {
        pushToast({
          tone: 'error',
          message: 'Offline — routine change was not saved',
          actionLabel: 'Retry',
          onAction: () => setHubState('stable'),
        });
        return;
      }
      setHubs((prev) =>
        prev.map((hub) =>
          hub.id === activeHubId
            ? {
                ...hub,
                automations: hub.automations.map((rule) =>
                  rule.id === ruleId
                    ? { ...rule, enabled: !rule.enabled }
                    : rule
                ),
              }
            : hub
        )
      );
    },
    [activeHubId, hubState, pushToast]
  );

  const handleJumpToUnlock = useCallback(() => {
    setActiveTab('devices');
    scrollRef.current?.scrollTo({
      top: 0,
      behavior: 'instant' as ScrollBehavior,
    });
  }, []);

  const energySyncActive = Boolean(
    energyFeedback && Math.abs(energyFeedback.deltaHourlyUsd) >= 0.005
  );
  const energySyncTone: 'save' | 'rise' | 'neutral' = !energySyncActive
    ? 'neutral'
    : (energyFeedback?.deltaHourlyUsd ?? 0) < 0
      ? 'save'
      : 'rise';

  return (
    <div className="min-h-[100dvh] w-full sm:flex sm:items-center sm:justify-center sm:bg-studio sm:p-4 sm:py-6">
      <div
        id="phone-shell"
        data-audience="consumer"
        data-surface-mode="operate"
        data-motion-style="operational-instrument"
        data-text-scale={largeText ? 'large' : 'default'}
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-canvas text-ink sm:h-[844px] sm:max-h-[94dvh] sm:max-w-[430px] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone"
      >
        <TopBar
          hubs={hubs}
          activeHubId={activeHub.id}
          onSelectHub={handleHubChange}
          largeText={largeText}
          onToggleLargeText={() => setLargeText((prev) => !prev)}
        />

        <main
          ref={scrollRef}
          className="phone-scroll relative flex-1 overflow-y-auto overscroll-contain pb-3"
        >
          {hubState === 'offline' && (
            <OfflineBanner
              onRetry={handleRetryReconnect}
              retrying={retryingOffline}
            />
          )}

          {hubState === 'syncing' ? (
            <HubSyncSkeleton />
          ) : activeHub.devices.length === 0 ? (
            <EmptyHubState
              hubName={activeHub.name}
              onRestore={handleRestoreDevices}
            />
          ) : (
            <PageTransition viewKey={`${activeHub.id}-${activeTab}`}>
              {activeTab === 'home' && (
                <HomeTab
                  hubId={activeHub.id}
                  devices={activeHub.devices}
                  roomFilter={roomFilter}
                  onRoomFilterChange={setRoomFilter}
                  totalWatts={totalWatts}
                  estimatedUsd={estimatedUsd}
                  dailyBudgetUsd={activeHub.dailyBudgetUsd}
                  ambientTempF={activeHub.ambientTempF}
                  humidityPct={activeHub.humidityPct}
                  guestLocked={guestLocked}
                  activeScene={activeScene}
                  sceneStates={sceneStates}
                  energyFeedback={energyFeedback}
                  scrollContainerRef={scrollRef}
                  onTriggerScene={handleTriggerScene}
                  onToggleDevice={handleToggleDevice}
                  onOpenDevice={setSelectedDeviceId}
                  onGoToEnergy={() => handleSelectTab('energy')}
                />
              )}

              {activeTab === 'devices' && (
                <DevicesTab
                  devices={activeHub.devices}
                  guestLocked={guestLocked}
                  onToggleGuestLock={() => setGuestLocked((prev) => !prev)}
                  onToggleDevice={handleToggleDevice}
                  onOpenDevice={setSelectedDeviceId}
                />
              )}

              {activeTab === 'energy' && (
                <EnergyTab
                  hubId={activeHub.id}
                  devices={activeHub.devices}
                  hourlyEnergy={activeHub.hourlyEnergy}
                  totalWatts={totalWatts}
                  todayKwh={todayKwh}
                  yesterdayKwh={activeHub.yesterdayKwh}
                  estimatedUsd={estimatedUsd}
                  dailyBudgetUsd={activeHub.dailyBudgetUsd}
                  energyFeedback={energyFeedback}
                  onOpenDevice={setSelectedDeviceId}
                  onQuickApplySaving={handleQuickApplySaving}
                />
              )}

              {activeTab === 'automations' && (
                <AutomationsTab
                  hub={activeHub}
                  automations={activeHub.automations}
                  isOffline={hubState === 'offline'}
                  largeText={largeText}
                  onToggleLargeText={() => setLargeText((prev) => !prev)}
                  onToggleRule={handleToggleRule}
                />
              )}
            </PageTransition>
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onSelect={handleSelectTab}
          lockedCount={lockedDeviceCount}
          energySyncActive={energySyncActive}
          energySyncTone={energySyncTone}
        />

        <ToastHost toasts={toasts} onDismiss={dismissToast} />

        <DeviceControlSheet
          device={selectedDevice}
          guestLocked={guestLocked}
          isOffline={hubState === 'offline'}
          onClose={() => setSelectedDeviceId(null)}
          onTogglePower={handleToggleDevice}
          onChangeValue={handleChangeDeviceValue}
          onChangeTimer={handleChangeTimer}
          onJumpToUnlock={handleJumpToUnlock}
        />
      </div>
    </div>
  );
}

export default App;
