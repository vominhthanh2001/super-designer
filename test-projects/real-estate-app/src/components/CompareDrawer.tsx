import { Scale, X, Plus, Trash2 } from 'lucide-react';
import type { Property } from '../data/properties';
import { formatArea, formatTy, formatUnitPrice } from '../utils/format';
import { Button, Combobox, RevealRegion, StatePanel } from './ui';

export interface CompareViewProps {
  selected: Property[];
  allProperties: Property[];
  onAdd: (property: Property) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onInspect: (property: Property) => void;
  onBackToExplore: () => void;
}

export function CompareView({
  selected,
  allProperties,
  onAdd,
  onRemove,
  onClear,
  onInspect,
  onBackToExplore,
}: CompareViewProps) {
  const candidates = allProperties.filter((p) => !selected.some((s) => s.id === p.id));

  const lowestUnit = selected.length >= 2 ? Math.min(...selected.map((p) => p.pricePerSqm)) : null;
  const lowestPrice = selected.length >= 2 ? Math.min(...selected.map((p) => p.priceBillion)) : null;
  const largestArea = selected.length >= 2 ? Math.max(...selected.map((p) => p.areaSqm)) : null;

  const candidateOptions = candidates.map((c) => ({
    value: c.id,
    label: `${c.code} · ${c.project}`,
    meta: `${c.district} · ${formatTy(c.priceBillion)}`,
  }));

  return (
    <RevealRegion direction="from-bottom" className="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight leading-[1.3]">
            So sánh bất động sản
          </h1>
          <p className="text-sm text-ink-muted tabular-nums mt-0.5">
            Đang chọn {selected.length}/4 căn · 6 tiêu chí chính
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selected.length < 4 && candidates.length > 0 ? (
            <Combobox
              ariaLabel="Thêm bất động sản vào bảng so sánh"
              value=""
              placeholder="+ Thêm BĐS để so sánh..."
              searchable
              searchPlaceholder="Tìm mã hoặc dự án..."
              options={candidateOptions}
              align="right"
              className="w-[240px] sm:w-[270px]"
              onChange={(val) => {
                const found = allProperties.find((p) => p.id === val);
                if (found) onAdd(found);
              }}
            />
          ) : null}

          {selected.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={onClear}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Xóa tất cả
            </Button>
          ) : null}
        </div>
      </div>

      {selected.length < 2 ? (
        <StatePanel
          icon={Scale}
          title={selected.length === 0 ? 'Chưa có bất động sản để so sánh' : 'Chọn thêm tối thiểu 1 bất động sản'}
          description="Chọn 2–4 căn từ bản đồ hoặc ô chọn nhanh phía trên để đối chiếu đơn giá, diện tích và pháp lý."
          actionLabel="Quay lại danh sách"
          onAction={onBackToExplore}
        />
      ) : (
        <div className="rounded-card border border-hairline bg-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse tabular-nums">
              <thead className="sticky top-0 z-20 bg-surface border-b border-hairline">
                <tr>
                  <th className="sticky left-0 z-30 bg-surface border-r border-hairline p-4 text-left text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted w-[170px] align-bottom">
                    Tiêu chí
                  </th>
                  {selected.map((p) => (
                    <th
                      key={p.id}
                      className="p-4 text-left align-top min-w-[210px] border-r last:border-r-0 border-hairline bg-surface"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <button type="button" onClick={() => onInspect(p)} className="block w-full text-left group">
                            <div className="aspect-[16/10] w-full rounded-[8px] overflow-hidden bg-sunken mb-2">
                              <img
                                src={p.images[0]}
                                alt={p.imageAlts[0] ?? p.project}
                                className="h-full w-full object-cover transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                              />
                            </div>
                          </button>
                          <span className="block font-mono text-[11px] font-normal text-ink-muted">
                            {p.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => onInspect(p)}
                            className="block text-sm font-semibold text-ink hover:text-forest py-1 leading-[1.45] text-left w-full"
                          >
                            <span className="line-clamp-1">{p.project}</span>
                          </button>
                          <span className="block text-xs font-normal text-ink-muted mt-0.5">
                            {p.district}, {p.cityLabel}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onRemove(p.id)}
                          aria-label={`Bỏ ${p.project} khỏi bảng so sánh`}
                          className="shrink-0 -mr-2 -mt-2"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-hairline text-sm">
                <tr>
                  <td className="sticky left-0 z-10 bg-canvas border-r border-hairline px-4 py-3.5 text-xs font-semibold text-ink-secondary">
                    Tổng giá
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.id}
                      className={[
                        'px-4 py-3.5 text-right border-r last:border-r-0 border-hairline font-mono font-semibold text-base',
                        p.priceBillion === lowestPrice ? 'text-forest bg-forest-soft/50' : 'text-ink',
                      ].join(' ')}
                    >
                      {formatTy(p.priceBillion)}
                      {p.priceBillion === lowestPrice ? (
                        <span className="block font-sans text-[11px] font-medium text-forest mt-0.5">
                          Thấp nhất
                        </span>
                      ) : null}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-canvas border-r border-hairline px-4 py-3.5 text-xs font-semibold text-ink-secondary">
                    Đơn giá / m²
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.id}
                      className={[
                        'px-4 py-3.5 text-right border-r last:border-r-0 border-hairline font-mono font-semibold',
                        p.pricePerSqm === lowestUnit ? 'text-forest bg-forest-soft/50' : 'text-ink',
                      ].join(' ')}
                    >
                      {formatUnitPrice(p.pricePerSqm)}
                      {p.pricePerSqm === lowestUnit ? (
                        <span className="block font-sans text-[11px] font-medium text-forest mt-0.5">
                          Tốt nhất
                        </span>
                      ) : null}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-canvas border-r border-hairline px-4 py-3.5 text-xs font-semibold text-ink-secondary">
                    Diện tích
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.id}
                      className={[
                        'px-4 py-3.5 text-right border-r last:border-r-0 border-hairline font-mono',
                        p.areaSqm === largestArea ? 'text-forest font-semibold bg-forest-soft/50' : 'text-ink',
                      ].join(' ')}
                    >
                      {formatArea(p.areaSqm)}
                      {p.areaSqm === largestArea ? (
                        <span className="block font-sans text-[11px] font-medium text-forest mt-0.5">
                          Rộng nhất
                        </span>
                      ) : null}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-canvas border-r border-hairline px-4 py-3.5 text-xs font-semibold text-ink-secondary">
                    Pháp lý
                  </td>
                  {selected.map((p) => {
                    const verified = p.legal.includes('lâu dài') || p.legal.includes('thổ cư');
                    return (
                      <td key={p.id} className="px-4 py-3.5 text-right border-r last:border-r-0 border-hairline text-ink">
                        <span className="block text-sm">{p.legal}</span>
                        <span
                          className={`block text-[11px] font-medium mt-0.5 ${verified ? 'text-forest' : 'text-[#5C4B32]'}`}
                        >
                          {verified ? 'Đã có sổ' : 'Theo tiến độ'}
                        </span>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-canvas border-r border-hairline px-4 py-3.5 text-xs font-semibold text-ink-secondary">
                    Hướng chính
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="px-4 py-3.5 text-right border-r last:border-r-0 border-hairline text-ink">
                      {p.direction}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-canvas border-r border-hairline px-4 py-3.5 text-xs font-semibold text-ink-secondary">
                    Bàn giao
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="px-4 py-3.5 text-right border-r last:border-r-0 border-hairline text-ink">
                      <span className="block">{p.handover}</span>
                      <span className="block text-xs text-ink-muted mt-0.5">{p.developer}</span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected.length >= 2 && selected.length < 4 ? (
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Có thể thêm tối đa {4 - selected.length} bất động sản nữa vào bảng đối chiếu.
        </div>
      ) : null}
    </RevealRegion>
  );
}
