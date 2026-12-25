import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { EDITIONS, EditionId, SPEC_ROWS, SpecCategory } from '../data/kineta';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { SectionHeader } from './ui/SurfaceCard';
import { Input } from './ui/FormControls';
import { StatusBadge } from './ui/StatusBadge';
import { StatePanel } from './ui/StatePanel';
import { RevealRegion } from './ui/RevealRegion';
import { RevealItem } from './ui/RevealItem';
import { Collapsible } from './ui/Collapsible';
import { cn } from './ui/cn';

interface SpecMatrixProps {
  selectedEdition: EditionId;
  onSelectEdition: (id: EditionId) => void;
}

const CATEGORY_TABS: Array<{ value: SpecCategory; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'acoustic', label: 'Âm học' },
  { value: 'connectivity', label: 'Kết nối' },
  { value: 'physical', label: 'Vật lý' },
];

/**
 * Calm editorial 4-column specification ledger (Experience mode):
 * zero admin checkboxes, zero CSV import/export chrome, zero copy-column spam.
 */
export function SpecMatrix({ selectedEdition, onSelectEdition }: SpecMatrixProps) {
  const [category, setCategory] = useState<SpecCategory>('all');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPEC_ROWS.filter((row) => {
      if (category !== 'all' && row.category !== category) return false;
      if (!q) return true;
      return (
        row.label.toLowerCase().includes(q) ||
        row.compact.toLowerCase().includes(q) ||
        row.studio.toLowerCase().includes(q) ||
        row.reference.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const resetFilters = () => {
    setCategory('all');
    setQuery('');
  };

  return (
    <section id="thong-so" className="py-12 sm:py-16 border-t border-line scroll-mt-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-6">
        <RevealRegion direction="from-left">
          <SectionHeader
            index="03 · ĐỐI CHIẾU KỸ THUẬT"
            title="Thông số 3 phiên bản"
            meta={`${rows.length} hạng mục`}
          />
        </RevealRegion>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <SegmentedTabs
            options={CATEGORY_TABS}
            value={category}
            onChange={setCategory}
            ariaLabel="Lọc nhóm thông số kỹ thuật"
            fullWidth
            className="sm:w-auto"
          />
          <div className="relative w-full sm:w-[240px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm thông số..."
              aria-label="Tìm thông số kỹ thuật"
              className="pl-9"
            />
          </div>
        </div>

        <RevealRegion direction="from-bottom" regionKey={category}>
          {rows.length === 0 ? (
            <StatePanel
              kind="empty"
              title="Không tìm thấy thông số khớp từ khóa"
              description={`Không có dòng nào chứa "${query.trim()}" trong nhóm đang chọn.`}
              actionLabel="Xóa bộ lọc"
              onAction={resetFilters}
            />
          ) : (
            <>
              {/* Desktop / Tablet: Clean 4-column editorial ledger */}
              <div className="hidden md:block rounded-card border border-line bg-surface overflow-x-auto">
                <table className="w-full border-collapse text-sm tabular-nums">
                  <thead className="sticky top-0 z-20 bg-[#FAF9F6] border-b border-line">
                    <tr>
                      <th
                        scope="col"
                        className="sticky left-0 z-30 bg-[#FAF9F6] px-5 py-3.5 text-left font-medium text-ink-secondary min-w-[260px]"
                      >
                        Thông số
                      </th>
                      {EDITIONS.map((ed) => {
                        const active = ed.id === selectedEdition;
                        return (
                          <th
                            key={ed.id}
                            scope="col"
                            className={cn(
                              'px-5 py-3.5 text-right font-semibold min-w-[170px]',
                              active ? 'bg-signal-tint/55 text-ink' : 'text-ink',
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectEdition(ed.id)}
                              className="inline-flex items-center justify-end gap-2 py-1 leading-[1.4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal rounded px-1"
                            >
                              {active && <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />}
                              <span>{ed.name}</span>
                            </button>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {rows.map((row) => (
                      <tr key={row.id} className="hover:bg-[#FAF9F6] transition-colors duration-100">
                        <th
                          scope="row"
                          className="sticky left-0 z-10 bg-surface px-5 py-3.5 text-left font-normal text-ink"
                        >
                          <span>{row.label}</span>
                          {row.unit && (
                            <span className="ml-1.5 font-mono text-xs text-ink-secondary">({row.unit})</span>
                          )}
                        </th>
                        {(['compact', 'studio', 'reference'] as const).map((edId) => {
                          const active = edId === selectedEdition;
                          return (
                            <td
                              key={edId}
                              className={cn(
                                'px-5 py-3.5 text-right whitespace-nowrap',
                                row.numeric ? 'font-mono' : 'font-sans',
                                active ? 'bg-signal-tint/30 font-medium text-ink' : 'text-ink-secondary',
                              )}
                            >
                              {row[edId]}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    <tr className="bg-[#FAF9F6]">
                      <th scope="row" className="sticky left-0 z-10 bg-[#FAF9F6] px-5 py-3.5 text-left font-medium text-ink">
                        Tình trạng lô 04
                      </th>
                      {EDITIONS.map((ed) => (
                        <td key={ed.id} className="px-5 py-3.5 text-right">
                          <StatusBadge tone={ed.stockTone} label={ed.stockLabel} />
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Mobile: Stacked compact comparison cards */}
              <div className="md:hidden space-y-3">
                <SegmentedTabs
                  options={EDITIONS.map((ed) => ({ value: ed.id, label: ed.name.replace('A1 ', '') }))}
                  value={selectedEdition}
                  onChange={onSelectEdition}
                  ariaLabel="Chọn phiên bản xem thông số trên di động"
                  fullWidth
                />
                <div className="rounded-card border border-line bg-surface divide-y divide-line">
                  {rows.map((row, idx) => (
                    <RevealItem key={row.id} index={Math.min(idx, 5)} className="flex items-baseline justify-between gap-4 px-4 py-3.5">
                      <div className="text-sm text-ink-secondary leading-snug min-w-0">
                        {row.label}
                        {row.unit && <span className="ml-1 font-mono text-xs">({row.unit})</span>}
                      </div>
                      <div
                        className={cn(
                          'text-sm font-semibold text-ink text-right tabular-nums shrink-0',
                          row.numeric && 'font-mono',
                        )}
                      >
                        {row[selectedEdition]}
                      </div>
                    </RevealItem>
                  ))}
                </div>
              </div>
            </>
          )}
        </RevealRegion>

        <div className="border-t border-line pt-2">
          <Collapsible title="Quy ước đo buồng bán không phản xạ" meta="ISO 3382" indent>
            <p className="text-xs leading-relaxed text-ink-secondary max-w-[70ch] pb-1">
              Mức SPL đo bằng tín hiệu pink noise ở khoảng cách 1 m. Từng cặp loa xuất xưởng đi kèm biểu đồ đáp tuyến riêng đo trên 24 băng tần từ 25 Hz đến 20 kHz.
            </p>
          </Collapsible>
        </div>
      </div>
    </section>
  );
}
