import { LayoutGrid, Play, Plus, RotateCcw } from 'lucide-react';
import { AppViewState, SimulationMode, WorkflowScenario } from '../types/workflow';
import { BrandLogo, Button, ButtonActionState, Combobox, RevealRegion } from './ui';

export interface TopToolbarProps {
  scenarios: WorkflowScenario[];
  activeScenarioId: string;
  onSelectScenario: (id: string) => void;
  runState: ButtonActionState;
  onRunWorkflow: () => void;
  onRetryFailed: () => void;
  hasFailedNode: boolean;
  onAutoLayout: () => void;
  simulationMode: SimulationMode;
  onSimulationModeChange: (mode: SimulationMode) => void;
  viewState: AppViewState;
  onViewStateChange: (state: AppViewState) => void;
  onOpenMobilePalette: () => void;
  onOpenCommandPalette: () => void;
  isLocked: boolean;
}

const SIM_OPTIONS: { value: SimulationMode; label: string }[] = [
  { value: 'normal', label: 'Chạy ổn định' },
  { value: 'fail-branch', label: 'Mô phỏng lỗi' },
];

const STATE_OPTIONS: { value: AppViewState; label: string }[] = [
  { value: 'populated', label: 'Đủ dữ liệu' },
  { value: 'loading', label: 'Đang tải' },
  { value: 'empty', label: 'Trống' },
  { value: 'error', label: 'Lỗi mạng' },
  { value: 'locked', label: 'Khóa quyền' },
];

export function TopToolbar({
  scenarios,
  activeScenarioId,
  onSelectScenario,
  runState,
  onRunWorkflow,
  onRetryFailed,
  hasFailedNode,
  onAutoLayout,
  simulationMode,
  onSimulationModeChange,
  viewState,
  onViewStateChange,
  onOpenMobilePalette,
  onOpenCommandPalette,
  isLocked,
}: TopToolbarProps) {
  const scenarioOptions = scenarios.map((s) => ({
    value: s.id,
    label: s.shortName,
    meta: s.code,
  }));

  return (
    <RevealRegion
      direction="from-top"
      className="relative z-30 shrink-0 bg-surface border-b border-line safe-top"
    >
      {/* Desktop single-row toolbar — strict h-9 parity on every sibling control */}
      <header className="hidden lg:flex items-center justify-between gap-3 h-14 px-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="inline-flex items-center pr-3 border-r border-line h-9 shrink-0">
            <BrandLogo size={22} edition="v2" />
          </div>

          <Combobox
            ariaLabel="Chọn kịch bản workflow"
            options={scenarioOptions}
            value={activeScenarioId}
            onChange={onSelectScenario}
            className="w-[232px]"
          />

          <Button
            variant="primary"
            icon={<Play className="w-3.5 h-3.5 fill-current" />}
            actionState={runState}
            disabled={isLocked || viewState !== 'populated'}
            onClick={onRunWorkflow}
          >
            {runState === 'loading' ? 'Đang chạy' : 'Chạy kịch bản'}
          </Button>

          {hasFailedNode && !isLocked && viewState === 'populated' && (
            <Button
              variant="danger"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={onRetryFailed}
            >
              Retry lỗi
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            icon={<Plus className="w-3.5 h-3.5" />}
            disabled={isLocked || viewState !== 'populated'}
            onClick={onOpenCommandPalette}
            title="Thêm nhanh node (Ctrl+K)"
            aria-label="Thêm nhanh node"
          >
            Thêm Node
          </Button>

          <Button
            variant="secondary"
            icon={<LayoutGrid className="w-3.5 h-3.5" />}
            disabled={isLocked || viewState !== 'populated'}
            onClick={onAutoLayout}
            title="Căn thẳng bố cục DAG"
          >
            Auto-Layout
          </Button>

          <Combobox<SimulationMode>
            ariaLabel="Chọn chế độ mô phỏng"
            options={SIM_OPTIONS}
            value={simulationMode}
            onChange={onSimulationModeChange}
            menuAlign="right"
            className="w-[152px]"
          />

          <Combobox<AppViewState>
            ariaLabel="Chuyển trạng thái giao diện"
            options={STATE_OPTIONS}
            value={viewState}
            onChange={onViewStateChange}
            menuAlign="right"
            className="w-[144px]"
          />
        </div>
      </header>

      {/* Mobile / Tablet compact header — Row 1 controls + Row 2 #5 Asymmetric Peek Scroll-Snap Rail */}
      <div className="lg:hidden flex flex-col">
        <div className="flex items-center gap-2 h-[56px] px-3">
          <Button
            variant="primary"
            icon={<Play className="w-3.5 h-3.5 fill-current" />}
            actionState={runState}
            disabled={isLocked || viewState !== 'populated'}
            onClick={onRunWorkflow}
          >
            Chạy
          </Button>
          <Button
            variant="secondary"
            icon={<Plus className="w-4 h-4" />}
            disabled={isLocked || viewState !== 'populated'}
            onClick={onOpenCommandPalette}
            aria-label="Thêm nhanh node"
          >
            Node
          </Button>
          <Button
            variant="secondary"
            iconOnly
            icon={<LayoutGrid className="w-4 h-4" />}
            aria-label="Căn thẳng bố cục"
            disabled={isLocked || viewState !== 'populated'}
            onClick={onAutoLayout}
          />
          <Combobox<AppViewState>
            ariaLabel="Chuyển trạng thái giao diện"
            options={STATE_OPTIONS}
            value={viewState}
            onChange={onViewStateChange}
            menuAlign="right"
            className="flex-1 min-w-0"
          />
        </div>

        {/* #5 Asymmetric Peek Card Scroll-Snap Rail (touch-action: pan-x, overscroll-x-contain) */}
        <div
          aria-label="Chọn kịch bản và công cụ nhanh"
          className="ff-snap-rail items-center gap-2 h-[56px] px-3 border-t border-line"
        >
          {scenarios.map((sc) => {
            const active = sc.id === activeScenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className={[
                  'flex-none w-[68%] max-w-[248px] snap-start h-11 px-3 rounded-md border flex items-center justify-between gap-2 text-left',
                  'transition-colors duration-150 ease-micro active:scale-[0.98]',
                  active
                    ? 'bg-elevated border-accent text-ink'
                    : 'bg-inset border-line text-ink-muted hover:border-line-strong',
                ].join(' ')}
              >
                <span className="text-[12.5px] font-medium leading-[1.4] truncate">
                  {sc.shortName}
                </span>
                <span
                  className={`font-mono text-[10.5px] tabular-nums shrink-0 ${active ? 'text-accent' : 'text-ink-subtle'}`}
                >
                  {sc.code}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              onSimulationModeChange(simulationMode === 'normal' ? 'fail-branch' : 'normal')
            }
            className={[
              'flex-none w-[58%] max-w-[200px] snap-start h-11 px-3 rounded-md border flex items-center justify-between gap-2',
              'text-[12.5px] font-medium leading-[1.4] transition-colors duration-150',
              simulationMode === 'fail-branch'
                ? 'bg-bad/10 border-bad/45 text-bad'
                : 'bg-inset border-line text-ink-muted',
            ].join(' ')}
          >
            <span className="truncate">
              {simulationMode === 'fail-branch' ? 'Chế độ: Lỗi nhánh' : 'Chế độ: Ổn định'}
            </span>
          </button>
          <button
            type="button"
            disabled={isLocked || viewState !== 'populated'}
            onClick={onOpenMobilePalette}
            className="flex-none w-[52%] max-w-[180px] snap-start h-11 px-3 rounded-md border border-line bg-elevated text-ink text-[12.5px] font-medium leading-[1.4] flex items-center gap-1.5 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
            <span className="truncate">Thư viện node</span>
          </button>
        </div>
      </div>
    </RevealRegion>
  );
}
