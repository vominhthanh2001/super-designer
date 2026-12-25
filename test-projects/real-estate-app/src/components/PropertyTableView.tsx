import { ArrowUpRight } from 'lucide-react';
import type { Property } from '../data/properties';
import { formatArea, formatTy, formatUnitPrice } from '../utils/format';
import { Button, RevealRegion, StatusBadge } from './ui';
import { saleStatusTone } from './PropertyCard';

export interface PropertyTableViewProps {
  properties: Property[];
  onInspect: (property: Property) => void;
}

/**
 * Calm editorial price & listing ledger for Experience mode.
 * Zero admin table chrome (no checkboxes, bulk bar, CSV/JSON import/export, or copy-column spam).
 */
export function PropertyTableView({ properties, onInspect }: PropertyTableViewProps) {
  return (
    <RevealRegion direction="from-bottom" className="max-w-[1440px] mx-auto px-4 lg:px-6 py-5 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight leading-[1.3]">
            Bảng giá &amp; danh mục bất động sản
          </h1>
          <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
            {properties.length} bất động sản · Chọn từng dòng để xem hồ sơ và lịch sử đơn giá
          </p>
        </div>
      </div>

      <div className="rounded-card border border-hairline bg-surface overflow-hidden">
        {/* Desktop sticky architectural ledger (<= 6 columns, right-aligned tabular-nums) */}
        <div className="hidden md:block overflow-x-auto max-h-[calc(100dvh-230px)]">
          <table className="w-full min-w-[880px] border-collapse tabular-nums">
            <thead className="sticky top-0 z-20 bg-sunken border-b border-hairline text-xs text-ink-secondary">
              <tr>
                <th className="sticky left-0 z-30 bg-sunken py-3 px-4 text-left font-semibold min-w-[290px] border-r border-hairline">
                  Bất động sản
                </th>
                <th className="py-3 px-3 text-right font-semibold whitespace-nowrap">Tổng giá</th>
                <th className="py-3 px-3 text-right font-semibold whitespace-nowrap">Đơn giá/m²</th>
                <th className="py-3 px-3 text-right font-semibold whitespace-nowrap">Diện tích</th>
                <th className="py-3 px-3 text-left font-semibold whitespace-nowrap">Pháp lý</th>
                <th className="py-3 px-4 text-right font-semibold whitespace-nowrap">Tình trạng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-sm">
              {properties.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => onInspect(p)}
                  className="bg-surface hover:bg-canvas transition-colors cursor-pointer group"
                >
                  <td className="sticky left-0 z-10 bg-inherit border-r border-hairline py-3 px-4">
                    <div className="min-w-0">
                      <span className="block font-mono text-[11px] text-ink-muted leading-[1.35]">
                        {p.code}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspect(p);
                        }}
                        className="inline-flex items-center gap-1 text-left font-semibold text-ink group-hover:text-forest max-w-[270px] py-1 leading-[1.45]"
                      >
                        <span className="truncate">{p.project}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted group-hover:text-forest transition-colors" aria-hidden="true" />
                      </button>
                      <span className="block text-xs text-ink-muted truncate max-w-[270px]">
                        {p.district}, {p.cityLabel} · {p.type}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-semibold text-ink whitespace-nowrap">
                    {formatTy(p.priceBillion)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-ink-secondary whitespace-nowrap">
                    {formatUnitPrice(p.pricePerSqm)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-ink whitespace-nowrap">
                    {formatArea(p.areaSqm)}
                  </td>
                  <td className="py-3 px-3 text-left text-xs text-ink-secondary max-w-[200px]">
                    <span className="block truncate">{p.legal}</span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <StatusBadge tone={saleStatusTone(p.status)} label={p.statusLabel} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile clean ledger card stack */}
        <ul className="md:hidden divide-y divide-hairline">
          {properties.map((p) => (
            <li key={p.id} className="p-3.5 space-y-2 bg-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="block font-mono text-xs text-ink-muted">{p.code}</span>
                  <button
                    type="button"
                    onClick={() => onInspect(p)}
                    className="block text-left text-sm font-semibold text-ink leading-[1.35] py-1 min-h-[36px]"
                  >
                    {p.project}
                  </button>
                </div>
                <StatusBadge tone={saleStatusTone(p.status)} label={p.statusLabel} />
              </div>
              <div className="flex items-baseline justify-between gap-2 tabular-nums">
                <span className="font-mono text-sm font-bold text-ink">{formatTy(p.priceBillion)}</span>
                <span className="font-mono text-xs text-ink-secondary">
                  {formatUnitPrice(p.pricePerSqm)} · {formatArea(p.areaSqm)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-ink-muted truncate">{p.district} · {p.legal}</span>
                <Button variant="secondary" size="sm" onClick={() => onInspect(p)}>
                  Chi tiết
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </RevealRegion>
  );
}
