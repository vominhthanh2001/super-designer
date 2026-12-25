import React from 'react';
import { RefreshCw, SearchX, WifiOff } from 'lucide-react';
import { Button, useActionMorph } from '../ui/Button';

export const SkeletonWorkspace: React.FC = () => {
  return (
    <div aria-busy="true" aria-label="Loading clinical queue data" className="space-y-4">
      {/* Geometry-matched 4 KPI cards skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="min-h-[82px] rounded-[10px] border border-line-card bg-surface shadow-card px-4 py-3 flex flex-col justify-between"
          >
            <div className="shimmer-bar h-3 w-24 rounded-[4px]" />
            <div className="shimmer-bar h-6 w-28 rounded-[4px]" />
          </div>
        ))}
      </div>

      {/* Geometry-matched 8:4 workspace skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 rounded-[10px] border border-line-card bg-surface shadow-card">
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="shimmer-bar h-9 w-56 rounded-[6px]" />
            <div className="flex gap-2">
              <div className="shimmer-bar h-9 w-24 rounded-[6px]" />
              <div className="shimmer-bar h-9 w-24 rounded-[6px]" />
            </div>
          </div>
          <div className="divide-y divide-line">
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="shimmer-bar h-8 w-8 shrink-0 rounded-[6px]" />
                  <div className="space-y-1.5 flex-1">
                    <div className="shimmer-bar h-3.5 w-48 max-w-full rounded-[4px]" />
                    <div className="shimmer-bar h-3 w-28 rounded-[4px]" />
                  </div>
                </div>
                <div className="hidden sm:block shimmer-bar h-3.5 w-32 rounded-[4px]" />
                <div className="shimmer-bar h-6 w-24 rounded-full" />
                <div className="shimmer-bar h-3.5 w-14 rounded-[4px]" />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-[10px] border border-line-card bg-surface shadow-card p-4 space-y-2.5">
            <div className="shimmer-bar h-4 w-36 rounded-[4px]" />
            <div className="shimmer-bar h-14 w-full rounded-[7px]" />
            <div className="shimmer-bar h-14 w-full rounded-[7px]" />
          </div>
          <div className="rounded-[10px] border border-line-card bg-surface shadow-card p-4 space-y-3">
            <div className="shimmer-bar h-4 w-52 rounded-[4px]" />
            <div className="shimmer-bar h-[196px] w-full rounded-[6px]" />
          </div>
        </div>
      </div>
    </div>
  );
};

interface EmptyStatePanelProps {
  onReset: () => void;
}

export const EmptyStatePanel: React.FC<EmptyStatePanelProps> = ({ onReset }) => {
  return (
    <div className="rounded-[10px] border border-line-card bg-surface shadow-card px-5 py-12 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-line bg-band text-ink-secondary">
        <SearchX className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h2 className="mt-3 text-base font-semibold leading-[1.35] text-ink-primary">
        No matching patient records
      </h2>
      <p className="mt-1 text-xs leading-[1.5] text-ink-muted">
        Try clearing your search query or resetting status filters.
      </p>
      <div className="mt-4">
        <Button variant="primary" onClick={onReset}>
          Reset Filters
        </Button>
      </div>
    </div>
  );
};

interface OfflineErrorBannerProps {
  draftCount: number;
  onRetry: () => boolean;
}

export const OfflineErrorBanner: React.FC<OfflineErrorBannerProps> = ({
  draftCount,
  onRetry,
}) => {
  const retryMorph = useActionMorph();

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-status-badBorder bg-status-badBg px-4 py-2.5 text-status-badInk"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        <p className="text-xs sm:text-[13px] font-medium leading-[1.45]">
          Connection to Alder Clinical EHR lost.{' '}
          {draftCount > 0
            ? `${draftCount} local draft ${draftCount === 1 ? 'note' : 'notes'} safely preserved — will sync automatically upon reconnect.`
            : 'All draft notes are safely preserved locally — will sync automatically upon reconnect.'}
        </p>
      </div>
      <Button
        variant="secondary"
        size="sm"
        actionState={retryMorph.state}
        onClick={() => retryMorph.trigger(onRetry, 380)}
        icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />}
      >
        Retry
      </Button>
    </div>
  );
};
