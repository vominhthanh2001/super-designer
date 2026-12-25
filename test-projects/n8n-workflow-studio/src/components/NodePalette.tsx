import { useRef } from 'react';
import { Plus } from 'lucide-react';
import { PALETTE_GROUPS } from '../data/palette';
import { PaletteItem } from '../types/workflow';
import { NodeKindIcon } from './nodeIcons';
import { Collapsible, OverlaySurface, RevealRegion, useSmoothScroll } from './ui';

export interface NodePaletteListProps {
  onAddNode: (item: PaletteItem) => void;
  disabled?: boolean;
}

export function NodePaletteList({ onAddNode, disabled = false }: NodePaletteListProps) {
  return (
    <div className="space-y-1.5">
      {PALETTE_GROUPS.map((group) => (
        <Collapsible
          key={group.id}
          title={group.label}
          meta={String(group.items.length)}
          defaultOpen={group.id !== 'integration'}
          indent
        >
          {group.items.map((item) => (
            <button
              key={item.kind}
              type="button"
              disabled={disabled}
              onClick={() => onAddNode(item)}
              className="group w-full flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] text-left bg-transparent hover:bg-elevated border border-transparent hover:border-line transition-colors duration-150 ease-micro disabled:opacity-50 disabled:pointer-events-none"
            >
              <span className="flex items-center gap-2 min-w-0">
                <NodeKindIcon
                  kind={item.kind}
                  className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent shrink-0 transition-colors duration-150"
                />
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium text-ink leading-[1.35] truncate">
                    {item.title}
                  </span>
                  <span className="block font-mono text-[10.5px] text-ink-subtle leading-[1.3] truncate">
                    {item.subtitle}
                  </span>
                </span>
              </span>
              <Plus
                className="w-3.5 h-3.5 text-ink-subtle opacity-0 group-hover:opacity-100 shrink-0 transition-opacity duration-150"
                aria-hidden="true"
              />
            </button>
          ))}
        </Collapsible>
      ))}
    </div>
  );
}

export function NodePaletteSidebar({
  onAddNode,
  disabled = false,
  nodeCount,
}: {
  onAddNode: (item: PaletteItem) => void;
  disabled?: boolean;
  nodeCount: number;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useSmoothScroll(scrollRef);

  return (
    <RevealRegion
      direction="from-left"
      delayMs={40}
      className="hidden lg:flex flex-col w-[236px] shrink-0 bg-surface border-r border-line min-h-0 z-10"
    >
      <div className="h-10 px-3.5 flex items-center justify-between border-b border-line shrink-0">
        <span className="text-xs font-semibold text-ink leading-[1.4]">
          Thư viện node
        </span>
        <span className="font-mono text-[11px] tabular-nums text-ink-subtle">
          {nodeCount} trên canvas
        </span>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto ff-overscroll-y overscroll-contain ff-scroll p-2.5"
      >
        <NodePaletteList onAddNode={onAddNode} disabled={disabled} />
      </div>
    </RevealRegion>
  );
}

export function MobilePaletteSheet({
  open,
  onClose,
  onAddNode,
  disabled,
}: {
  open: boolean;
  onClose: () => void;
  onAddNode: (item: PaletteItem) => void;
  disabled?: boolean;
}) {
  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Thêm node vào workflow"
      subtitle="Chạm để đặt vào vị trí trống trên canvas"
      placement="bottom-sheet"
      maxWidthClass="max-w-[440px]"
    >
      <NodePaletteList
        disabled={disabled}
        onAddNode={(item) => {
          onAddNode(item);
          onClose();
        }}
      />
    </OverlaySurface>
  );
}
