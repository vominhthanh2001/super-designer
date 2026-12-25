import { AlertTriangle, Inbox, Lock, Plus, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export function EmptyCanvasPanel({
  onAddNode,
  onRestore,
}: {
  onAddNode: () => void;
  onRestore: () => void;
}) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="max-w-[380px] w-full rounded-xl border border-line bg-surface p-6 text-center space-y-4">
        <div className="mx-auto w-9 h-9 rounded-lg border border-line bg-elevated flex items-center justify-center text-ink-muted">
          <Inbox className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[15px] font-semibold text-ink leading-[1.35]">
            Canvas chưa có node nào
          </h2>
          <p className="text-[13px] text-ink-muted leading-[1.5]">
            Thêm Trigger đầu tiên hoặc khôi phục kịch bản mẫu.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={onAddNode}>
            Thêm Webhook
          </Button>
          <Button variant="secondary" icon={<RotateCcw className="w-4 h-4" />} onClick={onRestore}>
            Khôi phục mẫu
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ErrorCanvasPanel({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="max-w-[380px] w-full rounded-xl border border-bad/40 bg-surface p-6 text-center space-y-4">
        <div className="mx-auto w-9 h-9 rounded-lg border border-bad/30 bg-bad/10 flex items-center justify-center text-bad">
          <AlertTriangle className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[15px] font-semibold text-ink leading-[1.35]">
            Mất kết nối runner
          </h2>
          <p className="text-[13px] text-ink-muted leading-[1.5]">
            {message}
          </p>
        </div>
        <div className="flex items-center justify-center">
          <Button variant="primary" icon={<RotateCcw className="w-4 h-4" />} onClick={onRetry}>
            Thử lại
          </Button>
        </div>
      </div>
    </div>
  );
}

export function RoleLockedPanel({ onExitLocked }: { onExitLocked: () => void }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="max-w-[380px] w-full rounded-xl border border-warn/35 bg-surface p-6 text-center space-y-4">
        <div className="mx-auto w-9 h-9 rounded-lg border border-warn/30 bg-warn/10 flex items-center justify-center text-warn">
          <Lock className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[15px] font-semibold text-ink leading-[1.35]">
            Quyền chỉ xem (Viewer)
          </h2>
          <p className="text-[13px] text-ink-muted leading-[1.5]">
            Tài khoản hiện tại không được sửa node hoặc chạy kịch bản.
          </p>
        </div>
        <div className="flex items-center justify-center">
          <Button variant="secondary" onClick={onExitLocked}>
            Chuyển về quyền Admin
          </Button>
        </div>
      </div>
    </div>
  );
}
