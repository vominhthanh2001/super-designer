import React from 'react';
import { RefreshCw, WifiOff, Cpu } from 'lucide-react';
import { Button } from './ui/Button';

export const HubSyncSkeleton: React.FC = () => {
  return (
    <div className="space-y-3.5 px-3 py-3" aria-busy="true" aria-label="Đang đồng bộ thiết bị">
      {/* Geometry-matched telemetry strip skeleton */}
      <div className="rounded-2xl border border-line bg-elevated p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="skeleton-shimmer h-7 w-28 rounded-lg" />
          <div className="skeleton-shimmer h-5 w-24 rounded-md" />
        </div>
        <div className="grid grid-cols-3 gap-2 border-t border-line pt-2.5">
          <div className="skeleton-shimmer h-8 rounded-lg" />
          <div className="skeleton-shimmer h-8 rounded-lg" />
          <div className="skeleton-shimmer h-8 rounded-lg" />
        </div>
      </div>

      {/* Geometry-matched scene pills skeleton */}
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="skeleton-shimmer h-[48px] rounded-xl border border-line" />
        ))}
      </div>

      {/* Geometry-matched room tabs skeleton */}
      <div className="skeleton-shimmer h-[56px] w-full rounded-2xl border border-line" />

      {/* Geometry-matched 2-col device grid skeleton */}
      <div className="grid grid-cols-2 gap-2.5">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-line bg-elevated p-3 space-y-4 h-[132px]"
          >
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-5 w-5 rounded-md" />
              <div className="skeleton-shimmer h-7 w-12 rounded-full" />
            </div>
            <div className="space-y-2">
              <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
              <div className="skeleton-shimmer h-3.5 w-1/2 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface EmptyHubStateProps {
  hubName: string;
  onRestore: () => void;
}

export const EmptyHubState: React.FC<EmptyHubStateProps> = ({ hubName, onRestore }) => {
  return (
    <div className="px-3 py-8">
      <div className="rounded-2xl border border-line bg-elevated p-5 text-center space-y-3">
        <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-ink-2">
          <Cpu strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[15px] font-semibold leading-[1.4] text-ink">
            Chưa có thiết bị tại {hubName}
          </h2>
          <p className="text-[13px] leading-[1.45] text-ink-2">
            Bộ lọc Hub đang trống hoặc chưa ghép nối thiết bị Matter.
          </p>
        </div>
        <div className="pt-1">
          <Button
            variant="primary"
            icon={<RefreshCw strokeWidth={1.5} className="h-4 w-4" />}
            onClick={onRestore}
            className="w-full"
          >
            Khôi phục danh sách thiết bị
          </Button>
        </div>
      </div>
    </div>
  );
};

interface OfflineBannerProps {
  onRetry: () => void;
  retrying: boolean;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ onRetry, retrying }) => {
  return (
    <div
      role="alert"
      className="mx-3 mt-3 flex items-center justify-between gap-2 rounded-2xl border border-status-bad-dot/30 bg-status-bad-bg px-3 py-2 text-status-bad-ink"
    >
      <div className="flex min-w-0 items-center gap-2">
        <WifiOff strokeWidth={1.5} className="h-4 w-4 shrink-0 text-status-bad-dot" aria-hidden="true" />
        <p className="text-[12.5px] font-medium leading-[1.4]">
          Mất kết nối LAN tới Hub. Trạng thái tạm giữ cục bộ.
        </p>
      </div>
      <Button
        variant="secondary"
        size="sm"
        actionState={retrying ? 'loading' : 'idle'}
        icon={<RefreshCw strokeWidth={1.5} className="h-3.5 w-3.5" />}
        onClick={onRetry}
        className="shrink-0"
      >
        Thử lại
      </Button>
    </div>
  );
};
