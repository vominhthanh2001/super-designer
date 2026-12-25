import { Clock, Home, Layers, SlidersHorizontal } from 'lucide-react';
import type { OverlayTab } from '../types/luma';
import { RevealRegion } from './ui';

export interface FloatingDockProps {
  activeTab: OverlayTab | null;
  onSelectHome: () => void;
  onOpenSheet: (tab: OverlayTab) => void;
  alertCount: number;
}

const DOCK_ITEMS: Array<{
  id: 'home' | OverlayTab;
  label: string;
  Icon: typeof Home;
}> = [
  { id: 'home', label: 'Không gian', Icon: Home },
  { id: 'automations', label: 'Kịch bản', Icon: Clock },
  { id: 'logs', label: 'Nhật ký', Icon: Layers },
  { id: 'optical', label: 'Quang học', Icon: SlidersHorizontal },
];

export function FloatingDock({
  activeTab,
  onSelectHome,
  onOpenSheet,
  alertCount,
}: FloatingDockProps) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 safe-bottom-dock"
    >
      <RevealRegion direction="from-bottom" delayMs={80} className="w-full max-w-[360px] sm:w-auto sm:max-w-none flex justify-center">
      <div
        data-optical-name="Floating Dock"
        className="optical-dock pointer-events-auto grid grid-cols-4 sm:flex sm:items-center gap-1 w-full sm:w-auto rounded-dialog shadow-floatbar p-1.5"
      >
        {DOCK_ITEMS.map(({ id, label, Icon }) => {
          const isActive = id === 'home' ? activeTab === null : activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => (id === 'home' ? onSelectHome() : onOpenSheet(id))}
              className={[
                'relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5',
                'min-h-[48px] sm:min-h-[38px] px-1.5 sm:px-3.5 rounded-input whitespace-nowrap',
                'text-[11px] sm:text-xs font-medium touch-manipulation select-none focus-ring',
                'transition-[background-color,color,transform] duration-100 active:scale-[0.98]',
                isActive
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-solid-hover)] hover:text-[var(--ink-primary)]',
              ].join(' ')}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
              {id === 'logs' && alertCount > 0 && (
                <span
                  aria-label={`${alertCount} cảnh báo`}
                  className="absolute top-1.5 right-2 sm:static font-mono text-[10px] sm:text-[11px] font-semibold tabular-nums text-[var(--status-warn-fg)]"
                >
                  {alertCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
      </RevealRegion>
    </nav>
  );
}
