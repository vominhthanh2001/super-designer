import React, { useState } from 'react';
import { RefreshCw, RotateCcw, WifiOff } from 'lucide-react';
import { RoleKey } from '../data/wealthData';
import { Button, ButtonActionState } from './ui/Button';

/**
 * Geometry-matched loading skeleton using GPU translateX shimmer (.skeleton-bar).
 * Mirrors exact strip height (68px), 8:4 asymmetric chart + rail, and 52px ledger rows.
 */
export const LoadingSkeletonView: React.FC = () => {
  return (
    <div aria-busy="true" aria-label="Đang đồng bộ dữ liệu tài sản" className="space-y-4">
      {/* Strip skeleton */}
      <div className="rounded-[10px] bg-surface border border-line grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-line">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="px-4 py-3 lg:h-[68px] flex flex-col justify-center gap-2">
            <div className="skeleton-bar h-3 w-24 rounded-[3px]" />
            <div className="skeleton-bar h-5 w-36 rounded-[4px]" />
          </div>
        ))}
      </div>

      {/* 8:4 Chart + Allocation Rail skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-[10px] bg-surface border border-line p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="skeleton-bar h-4 w-44 rounded-[4px]" />
              <div className="skeleton-bar h-3 w-28 rounded-[3px]" />
            </div>
            <div className="skeleton-bar h-8 w-40 rounded-[6px]" />
          </div>
          <div className="skeleton-bar h-[272px] w-full rounded-[6px]" />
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

      {/* Table skeleton */}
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

export interface EmptyStateViewProps {
  onRestoreDemo: () => void;
  onOpenImport: () => void;
  role: RoleKey;
}

export const EmptyStateView: React.FC<EmptyStateViewProps> = ({
  onRestoreDemo,
  onOpenImport,
  role,
}) => {
  const isReadOnly = role === 'auditor';
  return (
    <section className="rounded-[10px] bg-surface border border-line specular-top px-6 py-12">
      <div className="max-w-[520px] mx-auto text-center space-y-4">
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-brass">
          Sổ cái chưa có dữ liệu
        </div>
        <h2 className="font-display text-lg font-semibold leading-[1.35] text-ink-primary">
          Chưa có giao dịch hoặc tài khoản lưu ký nào được liên kết
        </h2>
        <p className="text-sm leading-[1.55] text-ink-secondary">
          Dữ liệu danh mục đang trống theo trạng thái mô phỏng. Nhập sao kê CSV/JSON hoặc nạp lại
          bộ dữ liệu đối soát để bắt đầu theo dõi.
        </p>

        {/* Quiet starter schema hint */}
        <div className="rounded-[8px] bg-canvas border border-line px-4 py-3 text-left font-mono text-xs text-ink-muted">
          <div className="text-ink-secondary mb-1">Định dạng dòng mẫu hỗ trợ:</div>
          <div className="truncate">
            VL-2612-085 · Quỹ trái phiếu VCBF-FIF · -25.000.000 ₫ · Đã đối soát
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Button
            variant="primary"
            icon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
            onClick={onRestoreDemo}
          >
            Khôi phục sổ lệnh hoạt động
          </Button>
          <Button
            variant="secondary"
            disabled={isReadOnly}
            title={isReadOnly ? 'Chỉ dành cho chủ sở hữu' : 'Nhập tệp CSV hoặc JSON'}
            onClick={onOpenImport}
          >
            Nhập sao kê CSV / JSON
          </Button>
        </div>
      </div>
    </section>
  );
};

export interface ErrorOfflineViewProps {
  draftNote: string;
  onChangeDraftNote: (val: string) => void;
  onRetryConnection: () => void;
  role: RoleKey;
}

export const ErrorOfflineView: React.FC<ErrorOfflineViewProps> = ({
  draftNote,
  onChangeDraftNote,
  onRetryConnection,
  role,
}) => {
  const [retryState, setRetryState] = useState<ButtonActionState>('idle');
  const isReadOnly = role === 'auditor';

  const handleRetry = () => {
    setRetryState('loading');
    window.setTimeout(() => {
      setRetryState('success');
      window.setTimeout(() => {
        setRetryState('idle');
        onRetryConnection();
      }, 450);
    }, 520);
  };

  return (
    <section className="rounded-[10px] bg-surface border border-status-bad-border specular-top p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-start gap-3">
          <WifiOff className="h-5 w-5 text-status-bad shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold leading-[1.35] text-ink-primary">
              Mất kết nối cổng lưu ký ngân hàng
            </h2>
            <p className="mt-1 text-sm leading-[1.5] text-ink-secondary">
              Không thể đồng bộ sao kê mới. Ghi chú nháp cục bộ vẫn được giữ an toàn.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          actionState={retryState}
          icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
          onClick={handleRetry}
        >
          Thử kết nối lại
        </Button>
      </div>

      {/* Preserved local draft area */}
      <div className="ml-1 pl-3.5 border-l border-line space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="offline-draft-note" className="text-xs font-medium text-ink-secondary">
            Ghi chú lệnh chờ đồng bộ (lưu cục bộ)
          </label>
          <span className="font-mono text-[11px] text-brass">Đã giữ nguyên bản nháp</span>
        </div>
        <textarea
          id="offline-draft-note"
          rows={3}
          disabled={isReadOnly}
          value={draftNote}
          onChange={(e) => onChangeDraftNote(e.target.value)}
          className="w-full rounded-[8px] bg-canvas border border-line px-3 py-2 text-base sm:text-sm leading-[1.5] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none disabled:opacity-60"
        />
      </div>
    </section>
  );
};
