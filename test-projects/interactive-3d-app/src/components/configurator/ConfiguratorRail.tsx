import { useRef, useState } from 'react';
import { Copy, FileText, Layers, Lock, RotateCw, ScanLine } from 'lucide-react';
import {
  BASE_MASS_GRAMS,
  BASE_PRICE_VND,
  CameraPresetId,
  HardwareModule,
  LIGHTING_PRESETS,
  LightingId,
  MATERIALS,
  MaterialId,
  formatVnd,
  getLighting,
  getMaterial,
} from '../../data/vortexConfig';
import {
  Button,
  ButtonActionState,
  Collapsible,
  CopyableValue,
  RevealRegion,
  SegmentedTabs,
  Slider,
  StatusBadge,
  copyTextToClipboard,
  useSmoothScroll,
} from '../ui';

export interface ConfiguratorControlsProps {
  materialId: MaterialId;
  onChangeMaterial: (id: MaterialId) => void;
  lightingId: LightingId;
  onChangeLighting: (id: LightingId) => void;
  explodePct: number;
  onChangeExplode: (val: number) => void;
  wireframe: boolean;
  onToggleWireframe: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  reducedMotion: boolean;
  modules: HardwareModule[];
  onJumpModule: (moduleId: string, preset: CameraPresetId) => void;
  onOpenOrderModal: () => void;
  locked?: boolean;
  isFallback?: boolean;
}

const MODULE_PRESET_MAP: Record<string, CameraPresetId> = {
  lens: 'lens',
  mount: 'sensor',
  chassis: 'overview',
  heatsink: 'io',
  battery: 'io',
};

export function ConfiguratorContent({
  materialId,
  onChangeMaterial,
  lightingId,
  onChangeLighting,
  explodePct,
  onChangeExplode,
  wireframe,
  onToggleWireframe,
  autoRotate,
  onToggleAutoRotate,
  reducedMotion,
  modules,
  onJumpModule,
  locked = false,
  isFallback = false,
}: Omit<ConfiguratorControlsProps, 'onOpenOrderModal'>) {
  const mat = getMaterial(materialId);
  const light = getLighting(lightingId);

  return (
    <div className="space-y-3">
      {locked && (
        <div className="flex items-center gap-2 rounded-input border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-2 text-xs leading-[1.45] text-[#FCD34D]">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Cấu hình đã khóa bởi quản trị xưởng phim.</span>
        </div>
      )}

      {/* 1. Exploded View Collapsible (indented child group) */}
      <Collapsible
        title="Tách lớp cơ khí"
        icon={<Layers className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />}
        meta={
          <span className="font-mono text-xs font-semibold leading-[1.4] text-accent tabular-nums">
            {explodePct}%
          </span>
        }
        defaultOpen
      >
        <div className="space-y-2 pb-1">
          <Slider
            id="explode-slider"
            min={0}
            max={100}
            step={1}
            value={explodePct}
            disabled={locked}
            aria-label="Mức độ tách lớp linh kiện"
            onChange={(e) => onChangeExplode(Number(e.target.value))}
          />
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 55, 100].map((val) => {
              const active = explodePct === val;
              return (
                <Button
                  key={val}
                  variant={active ? 'primary' : 'secondary'}
                  size="sm"
                  disabled={locked}
                  onClick={() => onChangeExplode(val)}
                  className="font-mono tabular-nums"
                >
                  {val}%
                </Button>
              );
            })}
          </div>
        </div>
      </Collapsible>

      {/* 2. Surface Materials Collapsible (selective CopyableValue on material code/hex only) */}
      <Collapsible
        title="Vật liệu vỏ CNC"
        meta={
          <CopyableValue
            variant="chip"
            value={`${mat.code} ${mat.color}`}
            label={mat.code}
          />
        }
        defaultOpen
      >
        <div className="space-y-2 pb-1">
          {/* #5 Asymmetric Peek Scroll-Snap Rail on mobile <640px, 2x2 grid on >=640px */}
          <div
            className="scroll-snap-rail flex gap-2 pb-0.5 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0"
            role="radiogroup"
            aria-label="Vật liệu vỏ"
          >
            {MATERIALS.map((item) => {
              const selected = item.id === materialId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={locked}
                  onClick={() => onChangeMaterial(item.id)}
                  className={`flex min-h-[56px] w-[72%] shrink-0 snap-start items-center gap-2 rounded-input border px-2.5 py-2 text-left transition-colors duration-150 ease-micro active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:shrink ${
                    selected
                      ? 'border-accent bg-studio-elevated'
                      : 'border-studio-border bg-studio-base hover:border-studio-border-strong hover:bg-studio-elevated/60'
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded-[4px] border border-white/15"
                    style={{ backgroundColor: item.swatch }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-medium leading-[1.4] text-ink-primary whitespace-nowrap">
                      {item.name}
                    </span>
                    <span className="block font-mono text-[11px] leading-[1.4] text-ink-muted tabular-nums">
                      {item.priceDelta === 0
                        ? 'Tiêu chuẩn'
                        : `+${(item.priceDelta / 1_000_000).toFixed(1)}tr`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span>Mã màu PBR</span>
            <span className="font-mono text-ink-secondary tabular-nums">{mat.color}</span>
          </div>
        </div>
      </Collapsible>

      {/* 3. Studio Lighting Collapsible */}
      <Collapsible
        title="Ánh sáng Studio"
        meta={
          <span className="font-mono text-[11px] leading-[1.4] text-ink-muted tabular-nums">
            {light.kelvin}
          </span>
        }
        defaultOpen
      >
        <div className="space-y-1.5 pb-1">
          <SegmentedTabs
            compact
            ariaLabel="Chế độ ánh sáng studio"
            value={lightingId}
            disabled={locked || isFallback}
            onChange={onChangeLighting}
            items={LIGHTING_PRESETS.map((l) => ({
              value: l.id,
              label: l.name.split(' ')[0],
            }))}
            className="w-full"
          />
          <p className="text-[11px] leading-[1.4] text-ink-muted">{light.name}</p>
        </div>
      </Collapsible>

      {/* 4. Technical View Toggles Collapsible */}
      <Collapsible title="Hiển thị kỹ thuật" defaultOpen>
        <div className="grid grid-cols-2 gap-2 pb-1">
          <Button
            variant={wireframe ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={wireframe}
            disabled={locked}
            icon={<ScanLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            onClick={onToggleWireframe}
          >
            <span>X-Ray lưới</span>
          </Button>
          <Button
            variant={autoRotate && !reducedMotion ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={autoRotate && !reducedMotion}
            disabled={locked || reducedMotion || isFallback}
            icon={<RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            onClick={onToggleAutoRotate}
            title={reducedMotion ? 'Tắt theo hệ thống' : 'Tự xoay chậm'}
          >
            <span>{reducedMotion ? 'Tắt xoay' : 'Tự xoay'}</span>
          </Button>
        </div>
      </Collapsible>

      {/* 5. Module Quick Jump Collapsible */}
      <Collapsible
        title={`Cụm linh kiện (${modules.length})`}
        defaultOpen={false}
        className="border-b-0 pb-0"
      >
        <ul className="divide-y divide-studio-border border-y border-studio-border">
          {modules.map((mod) => (
            <li key={mod.id}>
              <button
                type="button"
                disabled={locked}
                onClick={() => onJumpModule(mod.id, MODULE_PRESET_MAP[mod.id] ?? 'overview')}
                className="flex min-h-[44px] w-full items-center justify-between gap-2 px-1 py-2 text-left leading-[1.4] transition-colors duration-150 ease-micro hover:bg-studio-elevated/60 disabled:opacity-50"
              >
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium leading-[1.4] text-ink-primary">
                    {mod.name}
                  </span>
                  <span className="block font-mono text-[11px] leading-[1.4] text-ink-muted">
                    {mod.serialId} · {mod.tolerance}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-ink-secondary tabular-nums">
                  {mod.massGrams} g
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Collapsible>
    </div>
  );
}

export function ConfiguratorRail(props: ConfiguratorControlsProps) {
  const [jsonState, setJsonState] = useState<ButtonActionState>('idle');
  const railScrollRef = useRef<HTMLDivElement>(null);
  useSmoothScroll(railScrollRef);

  const mat = getMaterial(props.materialId);
  const light = getLighting(props.lightingId);
  const totalPrice = BASE_PRICE_VND + mat.priceDelta;
  const totalMass = BASE_MASS_GRAMS + mat.massDeltaGrams;

  const copyConfigJson = async () => {
    const payload = JSON.stringify(
      {
        model: 'VORTEX M-04',
        material: { id: mat.id, name: mat.name, code: mat.code, hex: mat.color },
        lighting: { id: light.id, name: light.name, kelvin: light.kelvin },
        explodePct: props.explodePct,
        wireframe: props.wireframe,
        massGrams: totalMass,
        priceVnd: totalPrice,
        modules: props.modules.map((m) => m.serialId),
      },
      null,
      2
    );
    const ok = await copyTextToClipboard(payload);
    setJsonState(ok ? 'success' : 'error');
    window.setTimeout(() => setJsonState('idle'), ok ? 1200 : 1600);
  };

  return (
    <RevealRegion
      direction="from-right"
      className="hidden h-[100dvh] w-[364px] shrink-0 lg:block"
    >
      <aside
        aria-label="Bảng cấu hình VORTEX M-04"
        className="flex h-full w-full flex-col border-l border-studio-border bg-studio-panel"
      >
        <div className="shrink-0 border-b border-studio-border px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-base font-semibold leading-[1.35] text-ink-primary">
              VORTEX M-04
            </h1>
            <StatusBadge
              tone={props.locked ? 'warn' : 'ok'}
              label={props.locked ? 'Chỉ đọc' : 'Ổn định'}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-mono text-xs leading-[1.4] text-ink-muted tabular-nums">
              {mat.code} · {totalMass.toLocaleString('vi-VN')} g
            </span>
            <Button
              variant="secondary"
              size="sm"
              actionState={jsonState}
              icon={<Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              onClick={copyConfigJson}
            >
              <span>JSON</span>
            </Button>
          </div>
        </div>

        <div
          ref={railScrollRef}
          className="overscroll-contain-sheet min-h-0 flex-1 overflow-y-auto px-5 py-3"
        >
          <ConfiguratorContent {...props} />
        </div>

        <div className="shrink-0 border-t border-studio-border bg-studio-panel px-5 py-4 safe-bottom">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <span className="text-xs leading-[1.4] text-ink-muted">Giá dự kiến</span>
            <span className="font-mono text-lg font-semibold leading-[1.3] text-ink-primary tabular-nums">
              {formatVnd(totalPrice)}
            </span>
          </div>
          <Button
            variant="primary"
            className="w-full"
            icon={<FileText className="h-4 w-4 shrink-0" aria-hidden="true" />}
            onClick={props.onOpenOrderModal}
          >
            <span>Đặt cấu hình &amp; Đã lưu</span>
          </Button>
        </div>
      </aside>
    </RevealRegion>
  );
}
