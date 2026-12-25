import { useEffect, useMemo, useState } from 'react';
import { CornerDownLeft, LayoutGrid, Play, Plus, Search } from 'lucide-react';
import { CATEGORY_LABELS, PALETTE_GROUPS } from '../data/palette';
import { PaletteItem, WorkflowScenario } from '../types/workflow';
import { NodeKindIcon } from './nodeIcons';
import { OverlaySurface } from './ui';

export interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
  scenarios: WorkflowScenario[];
  isLocked: boolean;
  onAddNode: (item: PaletteItem) => void;
  onSelectScenario: (id: string) => void;
  onRunWorkflow: () => void;
  onAutoLayout: () => void;
}

type CommandEntry = {
  id: string;
  group: string;
  label: string;
  meta: string;
  icon: React.ReactNode;
  disabled?: boolean;
  run: () => void;
};

/** #29 Command-Palette Top-Drop Summon (scale 0.98->1, translateY -8px->0, 170ms enter / 110ms exit). */
export function CommandPaletteModal({
  open,
  onClose,
  scenarios,
  isLocked,
  onAddNode,
  onSelectScenario,
  onRunWorkflow,
  onAutoLayout,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
    }
  }, [open]);

  const entries = useMemo<CommandEntry[]>(() => {
    const items: CommandEntry[] = [
      {
        id: 'cmd-run',
        group: 'Lệnh nhanh',
        label: 'Chạy kịch bản hiện tại',
        meta: 'Run DAG',
        icon: <Play className="w-4 h-4 text-accent" aria-hidden="true" />,
        disabled: isLocked,
        run: onRunWorkflow,
      },
      {
        id: 'cmd-layout',
        group: 'Lệnh nhanh',
        label: 'Căn thẳng bố cục (Auto-Layout)',
        meta: 'DAG',
        icon: <LayoutGrid className="w-4 h-4 text-ink-muted" aria-hidden="true" />,
        disabled: isLocked,
        run: onAutoLayout,
      },
    ];

    for (const g of PALETTE_GROUPS) {
      for (const node of g.items) {
        items.push({
          id: `add-${node.kind}`,
          group: 'Thêm node mới',
          label: node.title,
          meta: `${CATEGORY_LABELS[node.category]} · ${node.subtitle}`,
          icon: <NodeKindIcon kind={node.kind} className="w-4 h-4 text-ink-muted" />,
          disabled: isLocked,
          run: () => onAddNode(node),
        });
      }
    }

    for (const sc of scenarios) {
      items.push({
        id: `wf-${sc.id}`,
        group: 'Đổi kịch bản',
        label: sc.name,
        meta: sc.code,
        icon: <Plus className="w-4 h-4 text-ink-subtle" aria-hidden="true" />,
        run: () => onSelectScenario(sc.id),
      });
    }

    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.meta.toLowerCase().includes(q) ||
        it.group.toLowerCase().includes(q)
    );
  }, [query, isLocked, onAddNode, onAutoLayout, onRunWorkflow, onSelectScenario, scenarios]);

  const visibleEntries = useMemo(() => entries.slice(0, query.trim() ? 8 : 6), [entries, query]);
  const hiddenCount = Math.max(0, entries.length - visibleEntries.length);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const execute = (entry: CommandEntry | undefined) => {
    if (!entry || entry.disabled) return;
    onClose();
    entry.run();
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Tìm & thêm nhanh Node"
      subtitle="Phím tắt Ctrl+K · Enter để chọn"
      placement="command-palette"
      maxWidthClass="max-w-[560px]"
    >
      <div className="space-y-3">
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-ink-subtle absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => (visibleEntries.length ? (i + 1) % visibleEntries.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) =>
                  visibleEntries.length ? (i - 1 + visibleEntries.length) % visibleEntries.length : 0
                );
              } else if (e.key === 'Enter') {
                e.preventDefault();
                execute(visibleEntries[activeIdx]);
              }
            }}
            placeholder="Gõ tên node, HTTP, JS, hoặc kịch bản..."
            aria-label="Tìm node hoặc lệnh"
            className="w-full h-11 sm:h-10 pl-9 pr-3 rounded-lg border border-line bg-inset text-base sm:text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          {visibleEntries.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-ink-muted">
              Không tìm thấy kết quả phù hợp.
            </div>
          ) : (
            visibleEntries.map((entry, idx) => {
              const isActive = idx === activeIdx;
              const prevGroup = visibleEntries[idx - 1]?.group;
              return (
                <div key={entry.id}>
                  {entry.group !== prevGroup && (
                    <div className="px-2.5 pt-2 pb-1 text-[11px] font-semibold text-ink-subtle leading-[1.35]">
                      {entry.group}
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={entry.disabled}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => execute(entry)}
                    className={[
                      'w-full flex items-center justify-between gap-3 px-2.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-md text-left',
                      'transition-colors duration-100 ease-micro disabled:opacity-45 disabled:pointer-events-none',
                      isActive ? 'bg-elevated text-ink' : 'bg-transparent text-ink-muted',
                    ].join(' ')}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{entry.icon}</span>
                      <span className="text-[13px] font-medium leading-[1.4] truncate text-ink">
                        {entry.label}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[11px] text-ink-subtle truncate max-w-[140px]">
                        {entry.meta}
                      </span>
                      {isActive && (
                        <CornerDownLeft className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </div>
              );
            })
          )}
          {hiddenCount > 0 && (
            <div className="px-2.5 pt-2 pb-0.5 text-[11.5px] text-ink-subtle tabular-nums">
              Gõ từ khóa để lọc thêm {hiddenCount} lệnh & node khác.
            </div>
          )}
        </div>
      </div>
    </OverlaySurface>
  );
}
