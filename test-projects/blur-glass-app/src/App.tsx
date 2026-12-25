import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AtmosphereStage } from './components/AtmosphereStage';
import { FloatingDock } from './components/FloatingDock';
import { InspectorOverlaySheet } from './components/InspectorOverlaySheet';
import { OpticalCalibrationBar } from './components/OpticalCalibrationBar';
import { SmartSpaceView } from './components/SmartSpaceView';
import { Toast, useSmoothScroll } from './components/ui';
import {
  ATMOSPHERE_MAP,
  INITIAL_AUTOMATIONS,
  INITIAL_LOGS,
  INITIAL_ROOMS,
  SCENE_PRESETS,
} from './data/fixtures';
import type {
  AppViewState,
  AtmosphereId,
  AutomationRule,
  OpticalMode,
  OverlayTab,
  SceneId,
  SensorLogEntry,
  SmartRoom,
  ToastItem,
} from './types/luma';

function nowTimeString(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export default function App() {
  useSmoothScroll();
  const [atmosphereId, setAtmosphereId] = useState<AtmosphereId>('dawn');
  const [opticalMode, setOpticalMode] = useState<OpticalMode>('mica');
  const [viewState, setViewState] = useState<AppViewState>('populated');
  const [rooms, setRooms] = useState<SmartRoom[]>(INITIAL_ROOMS);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(INITIAL_ROOMS[0].id);
  const [activeScene, setActiveScene] = useState<SceneId | null>(null);
  const [automations, setAutomations] = useState<AutomationRule[]>(INITIAL_AUTOMATIONS);
  const [logs, setLogs] = useState<SensorLogEntry[]>(INITIAL_LOGS);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayTab, setOverlayTab] = useState<OverlayTab>('automations');
  const [simulateNetworkFail, setSimulateNetworkFail] = useState(false);
  const [retryingConnection, setRetryingConnection] = useState(false);
  const [islandEvent, setIslandEvent] = useState<{ key: number; label: string } | null>(null);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const atmosphere = ATMOSPHERE_MAP[atmosphereId];

  // Sync theme attributes to root element for CSS custom properties & optical rules
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.surfaceMode = 'experience';
    root.dataset.motionStyle = 'optical-spatial';
    root.dataset.atmosphere = atmosphereId;
    root.dataset.opticalMode = opticalMode;
    root.dataset.overlayOpen = overlayOpen ? 'true' : 'false';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', atmosphere.backdropSampleHex);
    }
  }, [atmosphereId, opticalMode, overlayOpen, atmosphere.backdropSampleHex]);

  const showToast = useCallback((item: Omit<ToastItem, 'id'>) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    const next: ToastItem = { ...item, id: `${Date.now()}-${Math.random()}` };
    setToast(next);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const appendLog = useCallback(
    (room: SmartRoom, event: string, valueText: string, deltaText: string, status: SensorLogEntry['status'] = 'ok', statusLabel = 'Đã áp dụng') => {
      const entry: SensorLogEntry = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTimeString(),
        roomId: room.id,
        roomName: room.name,
        actor: 'Điều khiển cục bộ',
        event,
        valueText,
        deltaText,
        status,
        statusLabel,
      };
      setLogs((prev) => [entry, ...prev].slice(0, 40));
    },
    []
  );

  // Optimistic count of active backdrop-filter surfaces (strictly <= 2)
  const activeBlurCount = useMemo(() => {
    if (opticalMode === 'solid') return 0;
    return overlayOpen ? 1 : 2;
  }, [opticalMode, overlayOpen]);

  const alertCount = useMemo(
    () => rooms.filter((r) => r.status === 'warn' || r.status === 'bad').length,
    [rooms]
  );

  const handleUpdateRoom = useCallback(
    (roomId: string, patch: Partial<SmartRoom>, announce?: string) => {
      const previous = rooms.find((r) => r.id === roomId);
      if (!previous) return;
      setActiveScene(null);
      setRooms((prev) =>
        prev.map((r) =>
          r.id === roomId ? { ...r, ...patch, lastSynced: nowTimeString().slice(0, 5) } : r
        )
      );
      if (announce) {
        const updated = { ...previous, ...patch };
        appendLog(updated, announce, `${updated.brightness}% · ${updated.kelvin}K`, '0');
        showToast({
          message: announce,
          tone: 'ok',
          actionLabel: 'Hoàn tác',
          onAction: () =>
            setRooms((prev) => prev.map((r) => (r.id === roomId ? previous : r))),
        });
      }
    },
    [rooms, appendLog, showToast]
  );

  const handleAtmosphereChange = useCallback((nextId: AtmosphereId) => {
    setAtmosphereId(nextId);
    const theme = ATMOSPHERE_MAP[nextId];
    setIslandEvent({
      key: Date.now(),
      label: `${theme.shortName} · ${theme.lux.toLocaleString('vi-VN')} lux`,
    });
  }, []);

  const handleApplyScene = useCallback(
    (sceneId: SceneId) => {
      const preset = SCENE_PRESETS.find((s) => s.id === sceneId);
      if (!preset) return;
      const snapshot = rooms;
      setActiveScene(sceneId);
      setIslandEvent({
        key: Date.now(),
        label: `Cảnh ${preset.label} · ${preset.shortNote}`,
      });
      setRooms((prev) =>
        prev.map((room) => {
          const target = preset.targets[room.id];
          if (!target || room.status === 'bad') return room;
          return { ...room, ...target, lastSynced: nowTimeString().slice(0, 5) };
        })
      );
      if (rooms[0]) {
        const [kVal, kNote] = preset.shortNote.split(' · ');
        appendLog(rooms[0], `Áp dụng cảnh ${preset.label}`, kVal, kNote ?? '—');
      }
      showToast({
        message: `Đã chuyển cảnh ${preset.label}`,
        tone: 'ok',
        actionLabel: 'Hoàn tác',
        onAction: () => {
          setRooms(snapshot);
          setActiveScene(null);
        },
      });
    },
    [rooms, appendLog, showToast]
  );

  const handleResetRoom = useCallback(
    (roomId: string) => {
      const baseline = INITIAL_ROOMS.find((r) => r.id === roomId);
      const previous = rooms.find((r) => r.id === roomId);
      if (!baseline || !previous) return;
      setRooms((prev) => prev.map((r) => (r.id === roomId ? baseline : r)));
      showToast({
        message: `Đã đặt lại ${baseline.code}`,
        tone: 'neutral',
        actionLabel: 'Hoàn tác',
        onAction: () => setRooms((prev) => prev.map((r) => (r.id === roomId ? previous : r))),
      });
    },
    [rooms, showToast]
  );

  const handleReconnectRoom = useCallback(
    async (roomId: string) => {
      await new Promise((resolve) => window.setTimeout(resolve, 850));
      setRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? {
                ...r,
                status: 'ok',
                statusLabel: 'Ổn định',
                powerOn: true,
                brightness: 45,
                note: 'Đã khôi phục kết nối Zigbee',
                lastSynced: nowTimeString().slice(0, 5),
              }
            : r
        )
      );
      const room = rooms.find((r) => r.id === roomId);
      if (room) {
        appendLog(room, 'Khôi phục node Zigbee', '45%', '+100%', 'ok', 'Trực tuyến');
      }
      showToast({ message: 'Node đã kết nối lại', tone: 'ok' });
    },
    [rooms, appendLog, showToast]
  );

  const handleToggleAutomation = useCallback(
    (id: string) => {
      const prevRule = automations.find((a) => a.id === id);
      if (!prevRule) return;
      const nextEnabled = !prevRule.enabled;

      // Optimistic toggle immediately
      setAutomations((prev) =>
        prev.map((a) => (a.id === id ? { ...a, enabled: nextEnabled } : a))
      );

      if (simulateNetworkFail) {
        window.setTimeout(() => {
          setAutomations((prev) =>
            prev.map((a) => (a.id === id ? prevRule : a))
          );
          showToast({
            message: 'Lỗi đồng bộ · Đã hoàn tác kịch bản',
            tone: 'bad',
            actionLabel: 'Thử lại',
            onAction: () => {
              setSimulateNetworkFail(false);
              setAutomations((prev) =>
                prev.map((a) => (a.id === id ? { ...a, enabled: nextEnabled } : a))
              );
            },
          });
        }, 420);
      }
    },
    [automations, simulateNetworkFail, showToast]
  );

  const handleAddAutomation = useCallback(
    (payload: Omit<AutomationRule, 'id' | 'lastRun' | 'enabled'>) => {
      const newRule: AutomationRule = {
        ...payload,
        id: `auto-${Date.now()}`,
        enabled: true,
        lastRun: 'Mới tạo',
      };
      setAutomations((prev) => [newRule, ...prev]);
    },
    []
  );

  const handleDeleteAutomation = useCallback(
    (id: string) => {
      const target = automations.find((a) => a.id === id);
      if (!target) return;
      setAutomations((prev) => prev.filter((a) => a.id !== id));
      showToast({
        message: `Đã xóa ${target.name}`,
        tone: 'neutral',
        actionLabel: 'Hoàn tác',
        onAction: () => setAutomations((prev) => [target, ...prev]),
      });
    },
    [automations, showToast]
  );

  const handleOpenSheet = useCallback((tab: OverlayTab) => {
    setOverlayTab(tab);
    setOverlayOpen(true);
  }, []);

  const handleRetryConnection = useCallback(() => {
    setRetryingConnection(true);
    window.setTimeout(() => {
      setRetryingConnection(false);
      setViewState('populated');
      showToast({ message: 'Đã kết nối lại bộ điều khiển', tone: 'ok' });
    }, 750);
  }, [showToast]);

  return (
    <div className="relative min-h-[100svh] text-[var(--ink-primary)]">
      <AtmosphereStage atmosphere={atmosphereId} />

      <OpticalCalibrationBar
        atmosphere={atmosphere}
        opticalMode={opticalMode}
        onOpticalModeChange={setOpticalMode}
        activeBlurCount={activeBlurCount}
        overlayOpen={overlayOpen}
        islandEvent={islandEvent}
        onOpenOpticalInspector={() => handleOpenSheet('optical')}
      />

      <SmartSpaceView
        atmosphere={atmosphere}
        onAtmosphereChange={handleAtmosphereChange}
        viewState={viewState}
        onViewStateChange={setViewState}
        rooms={rooms}
        selectedRoomId={selectedRoomId}
        onSelectRoom={setSelectedRoomId}
        activeScene={activeScene}
        onApplyScene={handleApplyScene}
        onUpdateRoom={handleUpdateRoom}
        onReconnectRoom={handleReconnectRoom}
        onResetRoom={handleResetRoom}
        onRestoreDemoData={() => {
          setRooms(INITIAL_ROOMS);
          setViewState('populated');
        }}
        onRetryConnection={handleRetryConnection}
        retryingConnection={retryingConnection}
      />

      <FloatingDock
        activeTab={overlayOpen ? overlayTab : null}
        onSelectHome={() => setOverlayOpen(false)}
        onOpenSheet={handleOpenSheet}
        alertCount={alertCount}
      />

      <InspectorOverlaySheet
        open={overlayOpen}
        onClose={() => setOverlayOpen(false)}
        tab={overlayTab}
        onTabChange={setOverlayTab}
        atmosphere={atmosphere}
        opticalMode={opticalMode}
        onOpticalModeChange={setOpticalMode}
        rooms={rooms}
        automations={automations}
        onToggleAutomation={handleToggleAutomation}
        onAddAutomation={handleAddAutomation}
        onDeleteAutomation={handleDeleteAutomation}
        simulateNetworkFail={simulateNetworkFail}
        onSimulateNetworkFailChange={setSimulateNetworkFail}
        logs={logs}
        readOnly={viewState === 'locked'}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} overlayOpen={overlayOpen} />
    </div>
  );
}
