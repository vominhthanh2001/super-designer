import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Layers } from 'lucide-react';
import {
  AppViewState,
  CameraPresetId,
  HardwareModule,
  TECHNICAL_SPECS,
} from '../../data/vortexConfig';
import {
  Button,
  EditorialLedger,
  LedgerColumn,
  PageTransition,
  RevealRegion,
  SegmentedTabs,
  StatusBadge,
} from '../ui';

export type ConsoleTab = 'modules' | 'specs' | 'states';

const MODULE_PRESET_MAP: Record<string, CameraPresetId> = {
  lens: 'lens',
  mount: 'sensor',
  chassis: 'overview',
  heatsink: 'io',
  battery: 'io',
};

export interface TechnicalConsoleContentProps {
  tab: ConsoleTab;
  onChangeTab: (tab: ConsoleTab) => void;
  modules: HardwareModule[];
  onJumpModule: (moduleId: string, preset: CameraPresetId) => void;
  viewState: AppViewState;
  onChangeViewState: (s: AppViewState) => void;
  isFallback: boolean;
  onToggleFallback: () => void;
}

export function TechnicalConsoleContent({
  tab,
  onChangeTab,
  modules,
  onJumpModule,
  viewState,
  onChangeViewState,
  isFallback,
  onToggleFallback,
}: TechnicalConsoleContentProps) {
  const columns = useMemo<LedgerColumn<HardwareModule>[]>(
    () => [
      {
        key: 'code',
        label: 'Mã cụm',
        mono: true,
        render: (r) => <span className="text-ink-secondary">{r.code}</span>,
      },
      {
        key: 'name',
        label: 'Cụm cơ khí',
        render: (r) => (
          <div>
            <span className="block font-medium text-ink-primary">{r.name}</span>
            <span className="block font-mono text-[11px] text-ink-muted">{r.serialId}</span>
          </div>
        ),
      },
      {
        key: 'material',
        label: 'Vật liệu',
        render: (r) => <span className="text-ink-secondary">{r.material}</span>,
      },
      {
        key: 'tolerance',
        label: 'Dung sai',
        mono: true,
        render: (r) => <span className="text-ink-secondary">{r.tolerance}</span>,
      },
      {
        key: 'massGrams',
        label: 'Khối lượng',
        align: 'right',
        mono: true,
        render: (r) => <span className="text-ink-primary">{r.massGrams} g</span>,
      },
    ],
    []
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedTabs
          compact
          ariaLabel="Nội dung bảng kỹ thuật"
          value={tab}
          onChange={onChangeTab}
          items={[
            { value: 'modules', label: `Cụm máy (${modules.length})` },
            { value: 'specs', label: 'Thông số' },
            { value: 'states', label: 'Kiểm thử' },
          ]}
          className="w-full sm:w-auto"
        />
        <span className="font-mono text-[11px] leading-[1.4] text-ink-muted tabular-nums">
          Tổng: {modules.reduce((acc, m) => acc + m.massGrams, 0).toLocaleString('vi-VN')} g
        </span>
      </div>

      <PageTransition transitionKey={tab}>
        {tab === 'modules' ? (
          <EditorialLedger
            rows={modules}
            columns={columns}
            onRowClick={(row) =>
              onJumpModule(row.id, MODULE_PRESET_MAP[row.id] ?? 'overview')
            }
            ariaLabel="Cấu trúc 5 cụm cơ khí VORTEX M-04"
          />
        ) : tab === 'specs' ? (
          <dl className="grid grid-cols-1 gap-x-6 border-y border-studio-border md:grid-cols-2">
            {TECHNICAL_SPECS.map((spec) => (
              <div
                key={spec.label}
                className="flex items-baseline justify-between gap-3 border-b border-studio-border/80 py-2.5 text-xs leading-[1.45] last:border-b-0"
              >
                <dt className="text-ink-muted whitespace-nowrap">{spec.label}</dt>
                <dd className="text-right font-mono text-ink-primary tabular-nums">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-input border border-studio-border bg-studio-base px-3 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['populated', 'loading', 'empty', 'error', 'locked'] as AppViewState[]).map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={viewState === s ? 'primary' : 'secondary'}
                  onClick={() => onChangeViewState(s)}
                >
                  {s === 'populated'
                    ? 'Đầy đủ'
                    : s === 'loading'
                      ? 'Đang tải'
                      : s === 'empty'
                        ? 'Trống'
                        : s === 'error'
                          ? 'Lỗi'
                          : 'Khóa'}
                </Button>
              ))}
              <Button
                size="sm"
                variant={isFallback ? 'primary' : 'secondary'}
                onClick={onToggleFallback}
              >
                {isFallback ? 'Bật lại 3D' : 'Sơ đồ SVG'}
              </Button>
            </div>
            <StatusBadge
              tone={viewState === 'populated' ? 'ok' : viewState === 'error' ? 'bad' : 'warn'}
              label={viewState === 'populated' ? 'Ổn định' : viewState}
            />
          </div>
        )}
      </PageTransition>
    </div>
  );
}

export interface TechnicalConsoleDockProps
  extends Omit<TechnicalConsoleContentProps, 'tab' | 'onChangeTab'> {
  open: boolean;
  onToggleOpen: () => void;
}

export function TechnicalConsoleDock({
  open,
  onToggleOpen,
  modules,
  ...rest
}: TechnicalConsoleDockProps) {
  const [tab, setTab] = useState<ConsoleTab>('modules');

  return (
    <RevealRegion direction="from-bottom" delayMs={100} className="hidden shrink-0 lg:block">
      <section
        aria-label="Bảng thông số cụm cơ khí dưới sân khấu"
        className="border-t border-studio-border bg-studio-panel"
      >
        <div className="flex h-12 items-center justify-between gap-3 px-4">
          <button
            type="button"
            aria-expanded={open}
            onClick={onToggleOpen}
            className="inline-flex h-9 items-center gap-2 rounded-[6px] px-2 py-1 text-xs font-semibold leading-[1.4] text-ink-primary transition-colors duration-150 ease-micro hover:bg-studio-elevated"
          >
            <Layers className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>Cấu trúc cơ khí ({modules.length}) · Thông số</span>
            {open ? (
              <ChevronDown className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            )}
          </button>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] leading-[1.4] text-ink-muted tabular-nums">
              {open ? 'Thu gọn để mở rộng sân khấu' : 'Chạm từng cụm để soi góc 3D'}
            </span>
            <Button variant="ghost" size="sm" onClick={onToggleOpen}>
              {open ? 'Thu gọn' : 'Mở bảng'}
            </Button>
          </div>
        </div>

        <div className="collapsible-grid" data-open={open}>
          <div className="collapsible-inner">
            <div className="overscroll-contain-sheet max-h-[50dvh] overflow-y-auto border-t border-studio-border px-4 py-3">
              <TechnicalConsoleContent
                tab={tab}
                onChangeTab={setTab}
                modules={modules}
                {...rest}
              />
            </div>
          </div>
        </div>
      </section>
    </RevealRegion>
  );
}
