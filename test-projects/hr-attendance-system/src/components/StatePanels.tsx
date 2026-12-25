import React from 'react';
import { Lock, RefreshCw, SearchX, WifiOff } from 'lucide-react';
import type { DensityMode } from '../types';
import { Button, Skeleton, StatePanel } from './ui';

export const TableSkeleton: React.FC<{ density: DensityMode; rows?: number }> = ({
  density,
  rows = 8,
}) => {
  const rowHeight = density === 'compact' ? 'h-11' : 'h-[58px]';
  return (
    <div
      className="overflow-hidden rounded-card border border-line bg-surface"
      aria-busy="true"
      aria-label="Đang tải danh sách nhân sự"
    >
      <div className="flex h-10 items-center gap-4 border-b border-line bg-subtle px-4">
        <Skeleton className="h-3.5 w-4 rounded" />
        <Skeleton className="h-3 w-32 rounded" />
        <Skeleton className="hidden h-3 w-24 rounded md:block" />
        <Skeleton className="hidden h-3 w-28 rounded sm:block" />
        <Skeleton className="ml-auto h-3 w-16 rounded" />
        <Skeleton className="h-3 w-20 rounded" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className={`flex items-center gap-4 px-4 ${rowHeight}`}>
            <Skeleton className="h-4 w-4 shrink-0 rounded" />
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-3.5 rounded" style={{ width: `${55 + ((i * 13) % 30)}%` }} />
                <Skeleton className="h-2.5 w-28 rounded" />
              </div>
            </div>
            <Skeleton className="hidden h-3.5 w-28 rounded md:block" />
            <div className="hidden w-36 space-y-1.5 sm:block">
              <Skeleton className="h-3 w-24 rounded" />
              <Skeleton className="h-2.5 w-20 rounded" />
            </div>
            <Skeleton className="h-3.5 w-14 rounded" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const TrackingSkeleton: React.FC = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Đang tải dữ liệu theo dõi">
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="grid grid-cols-2 divide-x divide-line sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex min-h-[64px] flex-col justify-center gap-2 px-4 py-2.5">
            <Skeleton className="h-2.5 w-20 rounded" />
            <Skeleton className="h-5 w-10 rounded" />
          </div>
        ))}
      </div>
    </div>

    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex h-11 items-center justify-between border-b border-line px-4">
        <Skeleton className="h-3.5 w-48 rounded" />
        <Skeleton className="hidden h-3 w-28 rounded sm:block" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-56 rounded" />
              <Skeleton className="h-3 w-72 max-w-full rounded" />
            </div>
            <div className="hidden shrink-0 gap-2 sm:flex">
              <Skeleton className="h-8 w-[78px] rounded-input" />
              <Skeleton className="h-8 w-[78px] rounded-input" />
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="space-y-3 rounded-card border border-line bg-surface p-4 xl:col-span-8">
        <Skeleton className="h-4 w-48 rounded" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-2.5">
            <Skeleton className="h-4 w-44 rounded" />
            <Skeleton className="h-3 flex-1 rounded" />
            <Skeleton className="h-4 w-16 rounded" />
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-card border border-line bg-surface p-4 xl:col-span-4">
        <Skeleton className="h-4 w-36 rounded" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-1.5 border-b border-line pb-3 last:border-b-0">
            <Skeleton className="h-3.5 w-3/4 rounded" />
            <Skeleton className="h-2.5 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const BiometricSkeleton: React.FC = () => (
  <div
    className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    aria-busy="true"
    aria-label="Đang khởi tạo thiết bị sinh trắc"
  >
    <div className="space-y-4 rounded-card border border-line bg-surface p-5 lg:col-span-7">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-40 rounded" />
        <Skeleton className="h-6 w-28 rounded-full" />
      </div>
      <Skeleton className="h-[332px] w-full rounded-card sm:h-[344px]" />
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 rounded-input" />
        ))}
      </div>
    </div>
    <div className="space-y-4 rounded-card border border-line bg-surface p-5 lg:col-span-5">
      <Skeleton className="h-5 w-36 rounded" />
      <Skeleton className="h-11 w-full rounded-input" />
      <Skeleton className="h-11 w-full rounded-input" />
      <Skeleton className="h-11 w-full rounded-input" />
      <Skeleton className="h-12 w-full rounded-input" />
    </div>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  hint: string;
  actionLabel: string;
  onAction: () => void;
}> = ({ title, hint, actionLabel, onAction }) => (
  <StatePanel
    dashed
    icon={<SearchX className="h-6 w-6 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />}
    title={title}
    description={hint}
    actions={
      <Button variant="primary" size="md" onClick={onAction}>
        {actionLabel}
      </Button>
    }
  />
);

export const ErrorOfflineState: React.FC<{
  onRetry: () => void;
  draftNote?: string;
}> = ({ onRetry, draftNote }) => (
  <StatePanel
    alert
    dangerBorder
    icon={<WifiOff className="h-6 w-6 text-bad" strokeWidth={1.75} aria-hidden="true" />}
    title="Mất kết nối máy chủ chấm công"
    description={`Kiểm tra mạng nội bộ và thử lại.${draftNote ? ` ${draftNote}` : ''}`}
    actions={
      <>
        <Button variant="primary" size="md" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Thử kết nối lại
        </Button>
        <span className="rounded-input border border-line bg-subtle px-3 py-2 font-mono text-xs text-ink-muted tabular-nums">
          Hàng đợi cục bộ: 0 bản ghi chờ
        </span>
      </>
    }
  />
);

export const RoleLockedState: React.FC<{
  permissionCode: string;
  onBack: () => void;
}> = ({ permissionCode, onBack }) => (
  <StatePanel
    icon={<Lock className="h-6 w-6 text-ink-secondary" strokeWidth={1.75} aria-hidden="true" />}
    title="Tài khoản chưa được cấp quyền"
    description={
      <>
        Cần quyền <span className="font-mono text-xs font-medium text-ink">{permissionCode}</span>{' '}
        để xem hoặc duyệt phân hệ này.
      </>
    }
    actions={
      <Button variant="secondary" size="md" onClick={onBack}>
        Quay về chế độ vận hành
      </Button>
    }
  />
);
