import React from 'react';
import { Home, RefreshCw, WifiOff } from 'lucide-react';
import { Button } from './ui/Button';

export const HubSyncSkeleton: React.FC = () => {
  return (
    <div
      className="space-y-3 px-3 py-2.5"
      aria-busy="true"
      aria-label="Updating home devices"
    >
      {/* Geometry-matched verdict hero skeleton */}
      <div className="space-y-3 rounded-[20px] border border-line bg-elevated p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 space-y-2">
            <div className="skeleton-shimmer h-5 w-4/5 rounded-md" />
            <div className="skeleton-shimmer h-4 w-3/5 rounded-md" />
          </div>
          <div className="skeleton-shimmer h-7 w-20 rounded-full" />
        </div>
        <div className="space-y-2 pt-1">
          <div className="skeleton-shimmer h-2.5 w-full rounded-full" />
          <div className="flex justify-between">
            <div className="skeleton-shimmer h-4 w-28 rounded-md" />
            <div className="skeleton-shimmer h-4 w-20 rounded-md" />
          </div>
        </div>
      </div>

      {/* Geometry-matched 2x2 scenes skeleton */}
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="skeleton-shimmer h-[48px] rounded-[14px] border border-line"
          />
        ))}
      </div>

      {/* Geometry-matched room tabs skeleton */}
      <div className="skeleton-shimmer h-[56px] w-full rounded-[16px] border border-line" />

      {/* Geometry-matched 2-col device grid skeleton */}
      <div className="grid grid-cols-2 gap-2.5">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className="h-[122px] space-y-3 rounded-[18px] border border-line bg-elevated p-3"
          >
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-5 w-5 rounded-md" />
              <div className="skeleton-shimmer h-7 w-12 rounded-full" />
            </div>
            <div className="space-y-2">
              <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
              <div className="skeleton-shimmer h-3.5 w-3/5 rounded-md" />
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

export const EmptyHubState: React.FC<EmptyHubStateProps> = ({
  hubName,
  onRestore,
}) => {
  return (
    <div className="px-3 py-8">
      <div className="space-y-3.5 rounded-[20px] border border-line bg-elevated p-5 text-center shadow-card">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-accent">
          <Home strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[16px] font-semibold leading-[1.4] text-ink">
            No devices in {hubName}
          </h2>
          <p className="text-[13.5px] leading-[1.5] text-ink-2">
            Add climate, lights, shades, or appliances for effortless family control.
          </p>
        </div>
        <div className="pt-1">
          <Button
            variant="primary"
            icon={<RefreshCw strokeWidth={1.5} className="h-4 w-4" />}
            onClick={onRestore}
            className="w-full"
          >
            Restore home devices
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

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  onRetry,
  retrying,
}) => {
  return (
    <div
      role="alert"
      className="mx-3 mt-2.5 flex items-center justify-between gap-2.5 rounded-2xl border border-status-warn-dot/35 bg-status-warn-bg px-3.5 py-2.5 text-status-warn-ink"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <WifiOff
          strokeWidth={1.6}
          className="mt-0.5 h-4 w-4 shrink-0 text-status-warn-dot"
          aria-hidden="true"
        />
        <p className="text-[13px] font-medium leading-[1.4]">
          Connection lost — devices stay safe and will reconnect automatically.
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
        Retry
      </Button>
    </div>
  );
};
