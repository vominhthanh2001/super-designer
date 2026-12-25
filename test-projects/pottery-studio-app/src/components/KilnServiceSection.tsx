import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { KILN_POLICIES, type KilnServiceRow } from '../data/studioData';
import { formatVnd } from '../lib/format';
import { Collapsible } from './ui/Collapsible';
import { Combobox, type ComboboxOption } from './ui/Combobox';
import { RevealRegion } from './ui/RevealRegion';
import { SegmentedTabs, type TabOption } from './ui/SegmentedTabs';
import { StatusBadge, type BadgeTone } from './ui/StatusBadge';

interface KilnServiceSectionProps {
  rows: KilnServiceRow[];
}

type TierKey = 'all' | 'Nung mộc' | 'Nung men' | 'Trọn kệ';

const TIER_TABS: TabOption<TierKey>[] = [
  { value: 'all', label: 'Tất cả gói' },
  { value: 'Nung mộc', label: 'Nung mộc' },
  { value: 'Nung men', label: 'Nung men' },
  { value: 'Trọn kệ', label: 'Trọn kệ' },
];

const STATUS_TONE: Record<KilnServiceRow['status'], BadgeTone> = {
  ready: 'neutral',
  shared: 'accent',
  reserve: 'muted',
};

/**
 * Calm, domain-authentic Editorial Ledger for customer-facing kiln firing rates.
 * Zero admin checkboxes, zero copy-column icons, zero CSV import/export toolbars.
 */
export function KilnServiceSection({ rows }: KilnServiceSectionProps) {
  const [tierFilter, setTierFilter] = useState<TierKey>('all');
  const [estServiceId, setEstServiceId] = useState(rows[0]?.id ?? '');
  const [estQty, setEstQty] = useState(3);

  const visibleRows = useMemo(
    () => (tierFilter === 'all' ? rows : rows.filter((r) => r.firingType === tierFilter)),
    [rows, tierFilter],
  );

  const serviceOptions: ComboboxOption<string>[] = useMemo(
    () =>
      rows.map((r) => ({
        value: r.id,
        label: r.name,
        meta: formatVnd(r.price),
      })),
    [rows],
  );

  const estService = rows.find((r) => r.id === estServiceId) ?? rows[0];
  const estTotal = (estService?.price ?? 0) * estQty;

  return (
    <section id="nung-gui" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <RevealRegion
          direction="from-bottom"
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
        >
          <div className="max-w-[58ch]">
            <h2 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.015em] leading-[1.28] text-ink">
              Bảng giá dịch vụ nung gửi
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] leading-[1.6] text-ink-secondary">
              Dành cho bạn tự nặn gốm tại nhà mang tới ghép lò. Lò điện và lò củi mở mẻ định kỳ
              mỗi tuần tại xưởng Mimosa.
            </p>
          </div>
          <SegmentedTabs
            value={tierFilter}
            onChange={setTierFilter}
            options={TIER_TABS}
            ariaLabel="Lọc chế độ nung gửi"
          />
        </RevealRegion>

        {/* Clean editorial price ledger: stacked rows on mobile (<640px), 5-col table on sm+ */}
        <div className="sm:hidden rounded-card border border-line bg-surface divide-y divide-line">
          {visibleRows.map((row) => (
            <div key={row.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-ink leading-[1.38]">{row.name}</div>
                  <div className="mt-0.5 text-xs text-ink-muted">{row.sizeSpec}</div>
                </div>
                <span className="font-mono text-[15px] font-semibold text-ink tabular-nums shrink-0">
                  {formatVnd(row.price)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary tabular-nums">
                <span className="font-mono">
                  {row.temp} · {row.turnaround}
                </span>
                <StatusBadge tone={STATUS_TONE[row.status]}>{row.statusLabel}</StatusBadge>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden sm:block rounded-card border border-line bg-surface overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm tabular-nums">
            <caption className="sr-only">
              Bảng giá dịch vụ nung gửi gốm tại xưởng Mộc Sương
            </caption>
            <thead className="border-b border-line-strong bg-band/65">
              <tr>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-[0.05em] text-ink-secondary"
                >
                  Hạng mục &amp; quy cách
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-[0.05em] text-ink-secondary whitespace-nowrap"
                >
                  Nhiệt độ
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-[0.05em] text-ink-secondary whitespace-nowrap"
                >
                  Thời gian
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-[0.05em] text-ink-secondary whitespace-nowrap"
                >
                  Đơn giá
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-[0.05em] text-ink-secondary whitespace-nowrap"
                >
                  Lịch nhận
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleRows.map((row) => (
                <tr key={row.id} className="hover:bg-band/35 transition-colors duration-150">
                  <td className="px-5 py-4 align-middle">
                    <div className="font-medium text-ink leading-[1.4]">{row.name}</div>
                    <div className="mt-0.5 text-xs text-ink-muted">
                      {row.sizeSpec}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right align-middle font-mono text-ink-secondary whitespace-nowrap">
                    {row.temp}
                  </td>
                  <td className="px-4 py-4 text-right align-middle text-ink-secondary whitespace-nowrap">
                    {row.turnaround}
                  </td>
                  <td className="px-4 py-4 text-right align-middle font-mono font-medium text-ink whitespace-nowrap">
                    {formatVnd(row.price)}
                  </td>
                  <td className="px-5 py-4 align-middle whitespace-nowrap">
                    <StatusBadge tone={STATUS_TONE[row.status]}>{row.statusLabel}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Two-column support area: quick estimator + indented firing policies */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-card border border-line bg-surface p-5 space-y-4">
            <div className="flex items-center gap-2 text-ink">
              <Calculator className="w-4 h-4 text-kiln shrink-0" aria-hidden="true" />
              <h3 className="font-display text-lg font-medium">Ước tính nhanh chi phí nung</h3>
            </div>

            <div className="space-y-3">
              <div>
                <span className="block text-xs font-medium text-ink-secondary mb-1">
                  Chọn gói nung
                </span>
                <Combobox
                  value={estServiceId}
                  onChange={setEstServiceId}
                  options={serviceOptions}
                  label="Chọn gói nung để tính chi phí"
                  className="w-full"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-ink-secondary">
                  Số lượng món (hoặc tầng kệ)
                </span>
                <div className="inline-flex items-center gap-1.5">
                  {[1, 3, 5, 10].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setEstQty(q)}
                      className={`h-9 min-w-[36px] sm:h-8 sm:min-w-[34px] rounded-control border px-2 font-mono text-xs tabular-nums transition-colors touch-manipulation ${
                        estQty === q
                          ? 'border-kiln bg-kiln text-white'
                          : 'border-line-strong bg-canvas text-ink hover:bg-band'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-line pt-3.5 flex items-baseline justify-between gap-3">
              <span className="text-xs text-ink-muted tabular-nums">
                {estQty} × {formatVnd(estService?.price ?? 0)}
              </span>
              <span className="font-mono text-xl font-semibold text-kiln tabular-nums">
                {formatVnd(estTotal)}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-display text-lg font-medium text-ink mb-2">
              Lưu ý trước khi mang gốm đến lò
            </h3>
            <div className="border-t border-line">
              {KILN_POLICIES.map((pol, idx) => (
                <Collapsible key={pol.title} title={pol.title} defaultOpen={idx === 0}>
                  <p>{pol.body}</p>
                </Collapsible>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
