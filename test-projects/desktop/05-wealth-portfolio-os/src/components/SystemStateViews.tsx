import React, { useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { RoleKey } from '../data/wealthData';
import { Button, ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';

/**
 * Geometry-matched loading skeleton using GPU translateX shimmer (.skeleton-bar).
 * Mirrors exact verdict + 4-metric strip, 8:4 asymmetric chart + rail, and 52px ledger rows.
 */
export const LoadingSkeletonView: React.FC = () => {
  return (
    <div aria-busy="true" aria-label="Đang cập nhật sao kê tài sản" className="space-y-4">
      {/* Verdict + Inline Strip skeleton */}
      <div className="rounded-[10px] bg-surface border border-line overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-line bg-elevated/60">
          <div className="skeleton-bar h-4 w-80 max-w-[70%] rounded-[4px]" />
          <div className="skeleton-bar h-6 w-36 rounded-[5px]" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-line">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="px-4 py-3 lg:h-[68px] flex flex-col justify-center gap-2">
              <div className="skeleton-bar h-3 w-24 rounded-[3px]" />
              <div className="skeleton-bar h-5 w-36 rounded-[4px]" />
            </div>
          ))}
        </div>
      </div>

      {/* 8:4 Chart + Allocation Rail skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-[10px] bg-surface border border-line p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="skeleton-bar h-4 w-64 rounded-[4px]" />
              <div className="skeleton-bar h-3 w-40 rounded-[3px]" />
            </div>
            <div className="skeleton-bar h-8 w-40 rounded-[6px]" />
          </div>
          <div className="skeleton-bar h-[264px] w-full rounded-[6px]" />
        </div>

        <div className="lg:col-span-4 rounded-[10px] bg-surface border border-line p-5 space-y-4">
          <div className="space-y-2">
            <div className="skeleton-bar h-4 w-32 rounded-[4px]" />
            <div className="skeleton-bar h-3 w-40 rounded-[3px]" />
          </div>
          <div className="skeleton-bar h-2 w-full rounded-[3px]" />
          <div className="space-y-3 pt-1">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="space-y-2 py-2 border-t border-line">
                <div className="flex items-center justify-between gap-2">
                  <div className="skeleton-bar h-4 w-32 rounded-[4px]" />
                  <div className="skeleton-bar h-4 w-20 rounded-[4px]" />
                </div>
                <div className="ml-3 pl-3 border-l border-line space-y-1.5">
                  <div className="skeleton-bar h-3 w-44 rounded-[3px]" />
                  <div className="skeleton-bar h-3 w-28 rounded-[3px]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ledger Table skeleton */}
      <div className="rounded-[10px] bg-surface border border-line overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="skeleton-bar h-9 w-64 rounded-[6px]" />
          <div className="flex gap-2">
            <div className="skeleton-bar h-9 w-24 rounded-[6px]" />
            <div className="skeleton-bar h-9 w-28 rounded-[6px]" />
          </div>
        </div>
        <div className="divide-y divide-line">
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <div key={r} className="flex items-center justify-between gap-4 px-4 h-[52px]">
              <div className="skeleton-bar h-4 w-24 rounded-[3px]" />
              <div className="skeleton-bar h-4 flex-1 max-w-[320px] rounded-[3px]" />
              <div className="hidden sm:block skeleton-bar h-4 w-32 rounded-[3px]" />
              <div className="skeleton-bar h-4 w-24 rounded-[3px]" />
              <div className="skeleton-bar h-6 w-24 rounded-[5px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface OfflineSafetyBannerProps {
  draftNote: string;
  onChangeDraftNote: (val: string) => void;
  onRetryConnection: () => boolean;
  role: RoleKey;
}

/**
 * Empathetic safety-first offline banner driven authentically by `navigator.onLine`.
 * Preserves local draft notes and cached portfolio visibility without blocking the user.
 */
export const OfflineSafetyBanner: React.FC<OfflineSafetyBannerProps> = ({
  draftNote,
  onChangeDraftNote,
  onRetryConnection,
  role,
}) => {
  const [retryState, setRetryState] = useState<ButtonActionState>('idle');
  const [draftOpen, setDraftOpen] = useState(false);
  const isReadOnly = role === 'auditor';

  const handleRetry = () => {
    setRetryState('loading');
    window.setTimeout(() => {
      const onlineNow = onRetryConnection();
      setRetryState(onlineNow ? 'success' : 'error');
      window.setTimeout(() => setRetryState('idle'), 1400);
    }, 400);
  };

  return (
    <section
      role="status"
      aria-live="polite"
      className="reveal-fade rounded-[10px] bg-surface border border-status-bad-border specular-top px-4 py-3 space-y-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <WifiOff className="h-4 w-4 text-status-bad shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <p className="text-xs sm:text-[13px] leading-[1.45] text-ink-primary">
            Đang ngoại tuyến — dữ liệu và ghi chú nháp của bạn vẫn an toàn. Tự động cập nhật khi có mạng.
          </p>
        </div>

        <Button
          variant="secondary"
          size="compact"
          actionState={retryState}
          icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
          onClick={handleRetry}
        >
          Thử kết nối lại
        </Button>
      </div>

      <Collapsible
        open={draftOpen}
        onToggle={() => setDraftOpen((v) => !v)}
        indent
        header={
          <span className="text-xs text-ink-secondary">
            Ghi chú giao dịch chờ đồng bộ (lưu cục bộ trên máy)
          </span>
        }
      >
        <textarea
          aria-label="Ghi chú giao dịch lưu cục bộ"
          rows={2}
          disabled={isReadOnly}
          value={draftNote}
          onChange={(e) => onChangeDraftNote(e.target.value)}
          className="w-full rounded-[7px] bg-canvas border border-line px-3 py-2 text-base sm:text-sm leading-[1.5] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none disabled:opacity-60"
        />
      </Collapsible>
    </section>
  );
};
