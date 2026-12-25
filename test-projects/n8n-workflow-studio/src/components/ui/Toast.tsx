import { useEffect, useState } from 'react';
import { AlertCircle, RotateCcw, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'undo' | 'error';
  onUndo?: () => void;
}

export interface ToastStackProps {
  items: ToastItem[];
  onDismiss: (id: string) => void;
}

/**
 * Reserved strictly for Undo/Rollback mutations and critical out-of-focus system errors.
 * Never used for routine Copy / Export / Save feedback (handled by inline button icon morphs).
 */
export function ToastStack({ items, onDismiss }: ToastStackProps) {
  if (items.length === 0) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-[340px] safe-bottom pointer-events-none"
    >
      {items.map((t) => (
        <ToastCard key={t.id} item={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const r = window.requestAnimationFrame(() => setVisible(true));
    const t = window.setTimeout(() => onDismiss(item.id), 5500);
    return () => {
      window.cancelAnimationFrame(r);
      window.clearTimeout(t);
    };
  }, [item.id, onDismiss]);

  return (
    <div
      data-floating=""
      className={[
        'pointer-events-auto toast-surface border border-line-strong shadow-floatbar rounded-lg px-3 py-2.5',
        'flex items-center gap-2.5 text-[13px] leading-[1.4] text-ink',
        'transition-[transform,opacity] duration-200',
        visible ? 'opacity-100 translate-y-0 ease-enter' : 'opacity-0 translate-y-2 ease-exit',
      ].join(' ')}
    >
      {item.tone === 'error' && (
        <AlertCircle className="w-4 h-4 text-bad shrink-0" aria-hidden="true" />
      )}
      <span className="flex-1 min-w-0">{item.message}</span>
      {item.onUndo && (
        <button
          type="button"
          onClick={() => {
            item.onUndo?.();
            onDismiss(item.id);
          }}
          className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] rounded-md text-xs font-semibold text-accent hover:bg-elevated transition-colors duration-150 shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Hoàn tác</span>
        </button>
      )}
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Đóng thông báo"
        className="inline-flex items-center justify-center w-7 h-7 rounded-md text-ink-subtle hover:text-ink hover:bg-elevated transition-colors duration-150 shrink-0"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
