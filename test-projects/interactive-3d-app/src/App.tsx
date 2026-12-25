import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Box, FileText, Lock, RotateCcw } from 'lucide-react';
import {
  AppViewState,
  BASE_PRICE_VND,
  CameraPresetId,
  DEFAULT_SAVED_CONFIGS,
  HARDWARE_MODULES,
  LightingId,
  MaterialId,
  SavedConfiguration,
  formatVnd,
  getCameraPreset,
  getLighting,
  getMaterial,
} from './data/vortexConfig';
import { TelemetryReading, VortexViewport } from './components/scene/VortexViewport';
import { SvgSchematicFallback } from './components/scene/SvgSchematicFallback';
import { ViewportHud } from './components/configurator/ViewportHud';
import {
  ConfiguratorContent,
  ConfiguratorRail,
} from './components/configurator/ConfiguratorRail';
import {
  ConsoleTab,
  TechnicalConsoleContent,
  TechnicalConsoleDock,
} from './components/configurator/TechnicalConsoleDock';
import { OrderConfigModal } from './components/configurator/OrderConfigModal';
import {
  Button,
  OverlaySurface,
  RevealRegion,
  Skeleton,
  StatePanel,
} from './components/ui';

const STORAGE_KEY = 'vortex-m04-saved-configs-v1';

function readInitialConfigs(): SavedConfiguration[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVED_CONFIGS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as SavedConfiguration[];
  } catch {
    // Ignore storage read failure and fall back to defaults
  }
  return DEFAULT_SAVED_CONFIGS;
}

function readInitialViewState(): { state: AppViewState; fallback: boolean } {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('state');
  if (raw === 'fallback') return { state: 'populated', fallback: true };
  if (raw === 'loading' || raw === 'empty' || raw === 'error' || raw === 'locked') {
    return { state: raw, fallback: false };
  }
  return { state: 'populated', fallback: false };
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return isMobile;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

// Toast strictly reserved for destructive/create actions with Undo rollback
interface UndoToastState {
  message: string;
  undoLabel: string;
  onUndo: () => void;
}

export default function App() {
  const initial = useMemo(() => readInitialViewState(), []);
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();

  const [materialId, setMaterialId] = useState<MaterialId>('titanium');
  const [lightingId, setLightingId] = useState<LightingId>('lab');
  const [explodePct, setExplodePct] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [presetId, setPresetId] = useState<CameraPresetId>('overview');
  const [presetSignal, setPresetSignal] = useState(0);

  const [viewState, setViewState] = useState<AppViewState>(initial.state);
  const [sceneReady, setSceneReady] = useState(false);
  const [fallbackReason, setFallbackReason] = useState<string | null>(
    initial.fallback ? 'Đang xem chế độ sơ đồ kỹ thuật SVG.' : null
  );

  const [dockOpen, setDockOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileConsoleOpen, setMobileConsoleOpen] = useState(false);
  const [mobileConsoleTab, setMobileConsoleTab] = useState<ConsoleTab>('modules');
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  const [savedConfigs, setSavedConfigs] = useState<SavedConfiguration[]>(readInitialConfigs);
  const [toast, setToast] = useState<UndoToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const azRef = useRef<HTMLSpanElement>(null);
  const elRef = useRef<HTMLSpanElement>(null);
  const distRef = useRef<HTMLSpanElement>(null);
  const fpsRef = useRef<HTMLSpanElement>(null);
  const telemetryRefs = useMemo(
    () => ({ az: azRef, el: elRef, dist: distRef, fps: fpsRef }),
    []
  );

  const material = useMemo(() => getMaterial(materialId), [materialId]);
  const lighting = useMemo(() => getLighting(lightingId), [lightingId]);
  const preset = useMemo(() => getCameraPreset(presetId), [presetId]);
  const isFallback = Boolean(fallbackReason);

  const showUndoToast = useCallback((next: UndoToastState) => {
    setToast(next);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedConfigs));
    } catch {
      // Ignore quota errors
    }
  }, [savedConfigs]);

  const handleTelemetry = useCallback((data: TelemetryReading) => {
    if (azRef.current) azRef.current.textContent = `${data.azimuthDeg}°`;
    if (elRef.current) elRef.current.textContent = `${data.elevationDeg}°`;
    if (distRef.current) distRef.current.textContent = `${data.distanceM.toFixed(2)}m`;
    if (fpsRef.current) fpsRef.current.textContent = `${data.fps}`;
  }, []);

  const handleSelectPreset = useCallback((id: CameraPresetId) => {
    const target = getCameraPreset(id);
    setPresetId(id);
    setPresetSignal((n) => n + 1);
    if (typeof target.minExplode === 'number') {
      setExplodePct((prev) => (prev < target.minExplode! ? target.minExplode! : prev));
    }
  }, []);

  const handleResetView = useCallback(() => {
    setPresetId('overview');
    setPresetSignal((n) => n + 1);
    setExplodePct(0);
    setWireframe(false);
    setAutoRotate(false);
  }, []);

  const handleJumpModule = useCallback(
    (_moduleId: string, nextPreset: CameraPresetId) => {
      if (explodePct < 35 && nextPreset !== 'overview') {
        setExplodePct(55);
      }
      handleSelectPreset(nextPreset);
      if (isMobile) {
        setMobileSheetOpen(false);
        setMobileConsoleOpen(false);
      }
    },
    [explodePct, handleSelectPreset, isMobile]
  );

  const handleSaveConfig = useCallback(
    async (draft: Omit<SavedConfiguration, 'id' | 'updatedAt'>) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
      const newCfg: SavedConfiguration = {
        ...draft,
        id: `CFG-${Math.floor(1000 + Math.random() * 9000)}`,
        updatedAt: dateStr,
      };
      setSavedConfigs((prev) => [newCfg, ...prev]);
      showUndoToast({
        message: `Đã lưu "${newCfg.label}".`,
        undoLabel: 'Hoàn tác',
        onUndo: () => setSavedConfigs((prev) => prev.filter((item) => item.id !== newCfg.id)),
      });
    },
    [showUndoToast]
  );

  const handleDeleteConfig = useCallback(
    (id: string) => {
      const removed = savedConfigs.find((c) => c.id === id);
      if (!removed) return;
      setSavedConfigs((prev) => prev.filter((c) => c.id !== id));
      showUndoToast({
        message: `Đã xóa "${removed.label}".`,
        undoLabel: 'Khôi phục',
        onUndo: () => setSavedConfigs((prev) => [removed, ...prev]),
      });
    },
    [savedConfigs, showUndoToast]
  );

  const handleApplyConfig = useCallback((cfg: SavedConfiguration) => {
    setMaterialId(cfg.materialId);
    setLightingId(cfg.lightingId);
    setExplodePct(cfg.explodePct);
    setWireframe(cfg.wireframe);
    setOrderModalOpen(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'SELECT' ||
        tag === 'TEXTAREA' ||
        orderModalOpen ||
        mobileSheetOpen ||
        mobileConsoleOpen
      ) {
        return;
      }
      if (e.key === '1') handleSelectPreset('overview');
      else if (e.key === '2') handleSelectPreset('lens');
      else if (e.key === '3') handleSelectPreset('sensor');
      else if (e.key === '4') handleSelectPreset('io');
      else if (e.key === 'r' || e.key === 'R') handleResetView();
      else if (e.key === 'e' || e.key === 'E') setExplodePct((v) => (v > 0 ? 0 : 65));
      else if (e.key === 'w' || e.key === 'W') setWireframe((v) => !v);
      else if (e.key === 'b' || e.key === 'B') setDockOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    orderModalOpen,
    mobileSheetOpen,
    mobileConsoleOpen,
    handleResetView,
    handleSelectPreset,
  ]);

  const statusTone =
    viewState === 'error' || isFallback
      ? 'warn'
      : viewState === 'locked'
        ? 'warn'
        : viewState === 'loading' || viewState === 'empty'
          ? 'neutral'
          : 'ok';

  const statusLabel =
    viewState === 'error'
      ? 'Lỗi tải'
      : viewState === 'locked'
        ? 'Chỉ đọc'
        : viewState === 'loading'
          ? 'Đang tải'
          : viewState === 'empty'
            ? 'Trống'
            : isFallback
              ? 'SVG 2D'
              : sceneReady
                ? 'Ổn định'
                : 'Khởi tạo';

  return (
    <div
      data-surface-mode="experience"
      data-motion-style="industrial-mechanical"
      className="flex h-[100dvh] min-h-[100svh] w-full overflow-hidden bg-studio-base text-ink-primary"
    >
      {/* Main vertical flex column: 3D Stage + Docked Collapsible Bottom BOM Console */}
      <main className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-studio-base">
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <ViewportHud
            presetId={presetId}
            onSelectPreset={handleSelectPreset}
            onResetView={handleResetView}
            onToggleMobileControls={() => setMobileSheetOpen(true)}
            onOpenMobileConsole={() => setMobileConsoleOpen(true)}
            onQuickExplode={() => setExplodePct((v) => (v > 0 ? 0 : 65))}
            explodePct={explodePct}
            statusLabel={statusLabel}
            statusTone={statusTone}
            telemetryRefs={telemetryRefs}
            controlsDisabled={viewState === 'loading' || viewState === 'error' || viewState === 'empty'}
            showTelemetry={!isFallback && viewState === 'populated'}
          />

          <RevealRegion direction="scale" className="h-full w-full">
            {viewState === 'loading' ? (
              <div className="flex h-full w-full flex-col items-center justify-center px-6 py-20" aria-busy="true">
                <Skeleton className="h-[260px] w-full max-w-[460px] sm:h-[340px]" />
                <div className="mt-5 flex items-center gap-3">
                  <Skeleton className="h-4 w-32" rounded="sm" />
                  <Skeleton className="h-4 w-20" rounded="sm" />
                </div>
              </div>
            ) : viewState === 'empty' ? (
              <div className="flex h-full w-full items-center justify-center px-4">
                <StatePanel
                  icon={<Box className="h-6 w-6" aria-hidden="true" />}
                  title="Chưa nạp cụm mô hình 3D"
                  description="Chọn cấu hình tiêu chuẩn để hiển thị bản dựng VORTEX M-04."
                  actionLabel="Nạp VORTEX M-04"
                  onAction={() => setViewState('populated')}
                />
              </div>
            ) : viewState === 'error' ? (
              <div className="flex h-full w-full items-center justify-center px-4">
                <StatePanel
                  icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
                  title="Không nạp được bối cảnh 3D"
                  description="Mất kết nối ngữ cảnh đồ họa. Thử tải lại hoặc mở sơ đồ kỹ thuật SVG."
                  tone="bad"
                  actionLabel="Thử lại"
                  onAction={() => setViewState('populated')}
                  secondaryLabel="Xem sơ đồ SVG"
                  onSecondaryAction={() => {
                    setFallbackReason('Chuyển sang sơ đồ kỹ thuật dự phòng theo yêu cầu.');
                    setViewState('populated');
                  }}
                />
              </div>
            ) : isFallback ? (
              <SvgSchematicFallback
                material={material}
                explodePct={explodePct}
                wireframe={wireframe}
                presetId={presetId}
                reason={fallbackReason ?? undefined}
              />
            ) : (
              <VortexViewport
                material={material}
                lighting={lighting}
                explodePct={explodePct}
                wireframe={wireframe}
                autoRotate={autoRotate}
                reducedMotion={reducedMotion}
                preset={preset}
                presetSignal={presetSignal}
                onWebglUnavailable={(reason) => setFallbackReason(reason)}
                onTelemetry={handleTelemetry}
                onReady={() => setSceneReady(true)}
              />
            )}
          </RevealRegion>

          {viewState === 'locked' && (
            <div className="pointer-events-none absolute left-1/2 top-16 z-20 -translate-x-1/2">
              <div className="flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-studio-panel px-3 py-1.5 text-xs leading-[1.45] text-[#FCD34D]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Chế độ chỉ đọc — các điều khiển đã khóa</span>
              </div>
            </div>
          )}

          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="anim-toast-in absolute bottom-16 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-input border border-studio-border-strong bg-studio-elevated px-3.5 py-2 text-xs leading-[1.45] text-ink-primary shadow-popover"
            >
              <span className="whitespace-nowrap">{toast.message}</span>
              <button
                type="button"
                onClick={() => {
                  toast.onUndo();
                  setToast(null);
                }}
                className="font-semibold text-accent underline-offset-2 hover:underline whitespace-nowrap"
              >
                {toast.undoLabel}
              </button>
            </div>
          )}
        </div>

        {/* Desktop Docked Collapsible Bottom Technical Console */}
        <TechnicalConsoleDock
          open={dockOpen}
          onToggleOpen={() => setDockOpen((v) => !v)}
          modules={HARDWARE_MODULES}
          onJumpModule={handleJumpModule}
          viewState={viewState}
          onChangeViewState={(s) => {
            setViewState(s);
            if (s === 'populated' && viewState === 'error') setFallbackReason(null);
          }}
          isFallback={isFallback}
          onToggleFallback={() =>
            setFallbackReason((prev) =>
              prev ? null : 'Đang xem chế độ sơ đồ kỹ thuật SVG.'
            )
          }
        />
      </main>

      {/* Desktop Right Hardware Configurator Rail (enters from-right with smooth wheel scroll) */}
      <ConfiguratorRail
        materialId={materialId}
        onChangeMaterial={setMaterialId}
        lightingId={lightingId}
        onChangeLighting={setLightingId}
        explodePct={explodePct}
        onChangeExplode={setExplodePct}
        wireframe={wireframe}
        onToggleWireframe={() => setWireframe((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        reducedMotion={reducedMotion}
        modules={HARDWARE_MODULES}
        onJumpModule={handleJumpModule}
        onOpenOrderModal={() => setOrderModalOpen(true)}
        locked={viewState === 'locked'}
        isFallback={isFallback}
      />

      {/* Mobile Bottom Sheet for Configurator Controls */}
      <OverlaySurface
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        placement="bottom-sheet"
        title="Tùy chỉnh VORTEX M-04"
        subtitle={`${material.name} · ${formatVnd(BASE_PRICE_VND + material.priceDelta)}`}
        footer={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="icon"
              onClick={handleResetView}
              aria-label="Đặt lại góc nhìn"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              icon={<FileText className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={() => {
                setMobileSheetOpen(false);
                setOrderModalOpen(true);
              }}
            >
              <span>Đặt cấu hình &amp; Đã lưu</span>
            </Button>
          </div>
        }
      >
        <ConfiguratorContent
          materialId={materialId}
          onChangeMaterial={setMaterialId}
          lightingId={lightingId}
          onChangeLighting={setLightingId}
          explodePct={explodePct}
          onChangeExplode={setExplodePct}
          wireframe={wireframe}
          onToggleWireframe={() => setWireframe((v) => !v)}
          autoRotate={autoRotate}
          onToggleAutoRotate={() => setAutoRotate((v) => !v)}
          reducedMotion={reducedMotion}
          modules={HARDWARE_MODULES}
          onJumpModule={handleJumpModule}
          locked={viewState === 'locked'}
          isFallback={isFallback}
        />
      </OverlaySurface>

      {/* Mobile Bottom Sheet for Hardware Structure / Specs / QA States */}
      <OverlaySurface
        open={mobileConsoleOpen}
        onClose={() => setMobileConsoleOpen(false)}
        placement="bottom-sheet"
        title="Cấu trúc cơ khí & Thông số"
        subtitle={`${HARDWARE_MODULES.length} cụm · Chạm từng cụm để soi góc 3D`}
      >
        <TechnicalConsoleContent
          tab={mobileConsoleTab}
          onChangeTab={setMobileConsoleTab}
          modules={HARDWARE_MODULES}
          onJumpModule={handleJumpModule}
          viewState={viewState}
          onChangeViewState={(s) => {
            setViewState(s);
            if (s === 'populated' && viewState === 'error') setFallbackReason(null);
          }}
          isFallback={isFallback}
          onToggleFallback={() =>
            setFallbackReason((prev) =>
              prev ? null : 'Đang xem chế độ sơ đồ kỹ thuật SVG.'
            )
          }
        />
      </OverlaySurface>

      {/* Centered Order & Saved Configs Modal */}
      <OrderConfigModal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        isMobile={isMobile}
        materialId={materialId}
        lightingId={lightingId}
        explodePct={explodePct}
        wireframe={wireframe}
        savedConfigs={savedConfigs}
        onSaveConfig={handleSaveConfig}
        onDeleteConfig={handleDeleteConfig}
        onApplyConfig={handleApplyConfig}
        viewState={viewState}
        onChangeViewState={(s) => {
          setViewState(s);
          if (s === 'populated' && viewState === 'error') setFallbackReason(null);
        }}
      />
    </div>
  );
}
