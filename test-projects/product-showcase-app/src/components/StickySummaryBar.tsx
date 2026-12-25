import { Button } from './ui/Button';
import { OdometerPrice } from './ui/OdometerPrice';

interface StickySummaryBarProps {
  editionName: string;
  finishName: string;
  totalPrice: number;
  etaRange: string;
  drawerOpen: boolean;
  onOpenPreOrder: () => void;
}

export function StickySummaryBar({
  editionName,
  finishName,
  totalPrice,
  etaRange,
  drawerOpen,
  onOpenPreOrder,
}: StickySummaryBarProps) {
  if (drawerOpen) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 border-t border-line floatbar-glass shadow-floatbar safe-bottom-bar">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink truncate">
            <span className="truncate">{editionName}</span>
            <span className="hidden sm:inline text-ink-secondary font-normal">· {finishName}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-mono text-xs text-ink-secondary tabular-nums">
            <OdometerPrice value={totalPrice} className="text-ink font-semibold text-[13px]" />
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline whitespace-nowrap">Giao {etaRange}</span>
          </div>
        </div>
        <Button variant="primary" size="md" onClick={onOpenPreOrder} className="shrink-0">
          Đặt trước
        </Button>
      </div>
    </div>
  );
}
