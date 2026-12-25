import { Lock, RefreshCw, SearchX, WifiOff } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  cause: string;
  actionLabel: string;
  onAction: () => void;
}

export function EmptyState({ title, cause, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-lg border border-line bg-surface">
      <SearchX className="w-6 h-6 text-ink-subtle mb-3" aria-hidden="true" />
      <h3 className="text-[15px] font-semibold text-ink leading-[1.35]">{title}</h3>
      <p className="text-[13px] text-ink-muted leading-[1.5] mt-1 max-w-md">{cause}</p>
      <div className="mt-4">
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}

export interface ErrorStateProps {
  draftHint?: string;
  onRetry: () => void;
}

export function ErrorState({ draftHint, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-lg border border-bad/30 bg-surface">
      <WifiOff className="w-6 h-6 text-bad mb-3" aria-hidden="true" />
      <h3 className="text-[15px] font-semibold text-ink leading-[1.35]">
        Mất kết nối luồng telemetry
      </h3>
      <p className="text-[13px] text-ink-muted leading-[1.5] mt-1 max-w-md">
        Không thể đọc cụm thu thập. Bộ lọc hiện tại vẫn được giữ nguyên.
      </p>
      {draftHint && (
        <p className="font-mono text-xs text-ink-subtle mt-2 tabular-nums">
          {draftHint}
        </p>
      )}
      <div className="mt-4">
        <Button variant="secondary" icon={<RefreshCw className="w-4 h-4" />} onClick={onRetry}>
          Thử lại
        </Button>
      </div>
    </div>
  );
}

export interface PermissionLockedStateProps {
  onRequestAccess: () => void;
}

export function PermissionLockedState({ onRequestAccess }: PermissionLockedStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-lg border border-warn/30 bg-surface">
      <Lock className="w-6 h-6 text-warn mb-3" aria-hidden="true" />
      <h3 className="text-[15px] font-semibold text-ink leading-[1.35]">
        Quyền xem bảng điều hành bị khóa
      </h3>
      <p className="text-[13px] text-ink-muted leading-[1.5] mt-1 max-w-md">
        Tài khoản hiện tại cần vai trò SRE-Reader để xem luồng node trực tiếp.
      </p>
      <div className="mt-4">
        <Button variant="secondary" onClick={onRequestAccess}>
          Quay lại chế độ trực tiếp
        </Button>
      </div>
    </div>
  );
}
