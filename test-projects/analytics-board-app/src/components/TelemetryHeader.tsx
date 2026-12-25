import { Pause, Play } from 'lucide-react';
import {
  NodeStatus,
  RegionId,
  TimeframeId,
  ViewState,
} from '../data/types';
import { REGIONS, TIMEFRAME_META } from '../data/telemetryData';
import { BrandLogo, Button, Combobox, OdometerNumber, SegmentedTabs } from './ui';

export interface TelemetryHeaderProps {
  timeframe: TimeframeId;
  onTimeframeChange: (tf: TimeframeId) => void;
  region: RegionId;
  onRegionChange: (r: RegionId) => void;
  viewState: ViewState;
  onViewStateChange: (s: ViewState) => void;
  isLive: boolean;
  onToggleLive: () => void;
  lastUpdated: string;
  summary: {
    latestRps: number;
    latestP95: number;
    avgCpu: number;
    latestIo: number;
    warnCount: number;
    badCount: number;
    totalNodes: number;
  };
  statusQuickFilter: 'all' | NodeStatus;
  onStatusQuickFilter: (next: 'all' | NodeStatus) => void;
}

const TIMEFRAME_OPTIONS: { value: TimeframeId; label: string }[] = [
  { value: '15m', label: '15p' },
  { value: '1h', label: '1g' },
  { value: '6h', label: '6g' },
  { value: '24h', label: '24g' },
];

const REGION_OPTIONS: { value: RegionId; label: string; meta?: string }[] = [
  { value: 'all', label: 'Tất cả cụm', meta: '6' },
  ...REGIONS.map((r) => ({ value: r.id as RegionId, label: r.name, meta: r.code })),
];

const VIEW_STATE_OPTIONS: { value: ViewState; label: string }[] = [
  { value: 'populated', label: 'Trực tiếp' },
  { value: 'loading', label: 'Đang tải' },
  { value: 'empty', label: 'Trống' },
  { value: 'error', label: 'Lỗi mạng' },
  { value: 'locked', label: 'Khóa quyền' },
];

export function TelemetryHeader({
  timeframe,
  onTimeframeChange,
  region,
  onRegionChange,
  viewState,
  onViewStateChange,
  isLive,
  onToggleLive,
  lastUpdated,
  summary,
  statusQuickFilter,
  onStatusQuickFilter,
}: TelemetryHeaderProps) {
  const breachTotal = summary.warnCount + summary.badCount;

  return (
    <header className="bg-surface border-b border-line safe-top">
      {/* Row 1: Scoped Control-Room Header */}
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="inline-flex items-center leading-[1.35]">
              <BrandLogo size={24} />
            </h1>
            <span className="hidden sm:inline-block w-px h-4 bg-line shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline font-mono text-xs text-ink-muted leading-[1.35] truncate tabular-nums">
              {TIMEFRAME_META[timeframe].windowLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 lg:hidden font-mono text-xs text-ink-muted tabular-nums">
            <span
              className={`w-1.5 h-1.5 rounded-full ${isLive && viewState === 'populated' ? 'bg-ok' : 'bg-ink-subtle'}`}
              aria-hidden="true"
            />
            <span>{isLive && viewState === 'populated' ? 'LIVE' : 'DỪNG'}</span>
          </div>
        </div>

        {/* Synchronized Toolbar Controls (all exact h-11 sm:h-9 parity) */}
        <div
          role="toolbar"
          aria-label="Điều khiển luồng telemetry"
          className="flex flex-wrap items-center gap-2"
        >
          <SegmentedTabs
            options={TIMEFRAME_OPTIONS}
            value={timeframe}
            onChange={onTimeframeChange}
            ariaLabel="Chọn khung thời gian"
          />

          <Button
            variant={isLive ? 'secondary' : 'primary'}
            icon={isLive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            onClick={onToggleLive}
            aria-pressed={!isLive}
            className="sm:order-4 flex-1 sm:flex-none"
          >
            {isLive ? 'Tạm dừng' : 'Chạy luồng'}
          </Button>

          <Combobox
            options={REGION_OPTIONS}
            value={region}
            onChange={onRegionChange}
            ariaLabel="Lọc theo cụm khu vực"
            prefix="Cụm:"
            className="flex-1 sm:flex-none min-w-[144px] sm:min-w-[152px] sm:order-2"
          />

          <Combobox
            options={VIEW_STATE_OPTIONS}
            value={viewState}
            onChange={onViewStateChange}
            ariaLabel="Chuyển trạng thái hiển thị"
            prefix="Chế độ:"
            className="flex-1 sm:flex-none min-w-[142px] sm:order-3"
            menuAlign="right"
          />
        </div>
      </div>

      {/* Row 2: Compact Inline Summary Strip (hairline divided, clickable quick filters) */}
      <div className="border-t border-line bg-inset/70">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 lg:divide-x divide-line">
          <div className="py-2.5 pr-3 lg:pr-4 flex flex-col justify-center">
            <span className="text-[11px] font-medium text-ink-subtle leading-[1.35]">Lưu lượng RPS</span>
            <span className="text-[15px] font-semibold text-ink leading-[1.35] mt-0.5 inline-flex items-baseline">
              <OdometerNumber value={summary.latestRps} />
              <span className="text-xs font-sans font-normal text-ink-muted ml-1">req/s</span>
            </span>
          </div>

          <div className="py-2.5 px-3 lg:px-4 flex flex-col justify-center border-l sm:border-l-0 border-line">
            <span className="text-[11px] font-medium text-ink-subtle leading-[1.35]">Độ trễ P95</span>
            <span className="text-[15px] font-semibold text-ink leading-[1.35] mt-0.5 inline-flex items-baseline">
              <OdometerNumber value={summary.latestP95} />
              <span className="text-xs font-sans font-normal text-ink-muted ml-1">ms</span>
            </span>
          </div>

          <div className="py-2.5 pr-3 sm:px-3 lg:px-4 flex flex-col justify-center">
            <span className="text-[11px] font-medium text-ink-subtle leading-[1.35]">Tải CPU TB</span>
            <span className="text-[15px] font-semibold text-ink leading-[1.35] mt-0.5 inline-flex items-baseline">
              <OdometerNumber value={summary.avgCpu} decimals={1} />
              <span className="text-xs font-sans font-normal text-ink-muted ml-0.5">%</span>
            </span>
          </div>

          <div className="py-2.5 px-3 lg:px-4 flex flex-col justify-center border-l sm:border-l-0 border-line">
            <span className="text-[11px] font-medium text-ink-subtle leading-[1.35]">Băng thông I/O</span>
            <span className="text-[15px] font-semibold text-ink leading-[1.35] mt-0.5 inline-flex items-baseline">
              <OdometerNumber value={summary.latestIo} />
              <span className="text-xs font-sans font-normal text-ink-muted ml-1">Mbps</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              onStatusQuickFilter(statusQuickFilter === 'bad' ? 'all' : 'bad')
            }
            className={[
              'col-span-2 sm:col-span-1 py-2.5 pr-3 sm:px-3 lg:px-4 flex flex-row sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-2 sm:gap-0 text-left transition-colors duration-150 ease-micro',
              statusQuickFilter === 'bad' ? 'bg-bad/10' : 'hover:bg-elevated/60',
            ].join(' ')}
          >
            <span className="text-[11px] font-medium text-ink-subtle leading-[1.35]">Cảnh báo / Quá tải</span>
            <span className="font-mono text-[15px] font-semibold tabular-nums leading-[1.35] sm:mt-0.5 inline-flex items-baseline gap-1.5">
              <span className={summary.badCount > 0 ? 'text-bad' : 'text-ink'}>
                {summary.badCount}
              </span>
              <span className="text-ink-subtle text-xs font-normal">/</span>
              <span className={summary.warnCount > 0 ? 'text-warn' : 'text-ink-muted'}>
                {summary.warnCount}
              </span>
              <span className="text-[11px] font-sans font-normal text-ink-muted ml-1">
                ({breachTotal}/{summary.totalNodes})
              </span>
            </span>
          </button>

          <div className="py-2.5 px-3 lg:pl-4 lg:pr-0 hidden lg:flex flex-col items-end justify-center">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-subtle leading-[1.35]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${isLive && viewState === 'populated' ? 'bg-ok' : 'bg-ink-subtle'}`}
                aria-hidden="true"
              />
              <span>{isLive && viewState === 'populated' ? 'Luồng trực tiếp' : 'Đang tạm dừng'}</span>
            </span>
            <span className="font-mono text-[13px] text-ink-muted tabular-nums leading-[1.35] mt-0.5">
              {lastUpdated}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
