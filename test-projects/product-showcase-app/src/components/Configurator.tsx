import { Check } from 'lucide-react';
import {
  ACCESSORIES,
  AccessoryOption,
  EDITIONS,
  EditionId,
  EditionOption,
  FINISHES,
  FinishId,
  FinishOption,
  formatEtaDate,
  formatVnd,
  getConfigSku,
} from '../data/kineta';
import { SectionHeader, SurfaceCard } from './ui/SurfaceCard';
import { StatusBadge } from './ui/StatusBadge';
import { Button } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { Collapsible } from './ui/Collapsible';
import { RevealRegion } from './ui/RevealRegion';
import { RevealItem } from './ui/RevealItem';
import { cn } from './ui/cn';

interface ConfiguratorProps {
  finishId: FinishId;
  onFinishChange: (id: FinishId) => void;
  editionId: EditionId;
  onEditionChange: (id: EditionId) => void;
  selectedAccessoryIds: string[];
  onToggleAccessory: (id: string) => void;
  totalPrice: number;
  etaRange: string;
  onOpenPreOrder: () => void;
}

export function Configurator({
  finishId,
  onFinishChange,
  editionId,
  onEditionChange,
  selectedAccessoryIds,
  onToggleAccessory,
  totalPrice,
  etaRange,
  onOpenPreOrder,
}: ConfiguratorProps) {
  const finish: FinishOption = FINISHES.find((f) => f.id === finishId) ?? FINISHES[0];
  const edition: EditionOption = EDITIONS.find((e) => e.id === editionId) ?? EDITIONS[1];
  const activeAccessories: AccessoryOption[] = ACCESSORIES.filter((a) => selectedAccessoryIds.includes(a.id));
  const sku = getConfigSku(editionId, finishId, selectedAccessoryIds);
  const shareQuote = `${edition.name} · ${finish.name} (${sku}) — ${formatVnd(totalPrice)}${
    activeAccessories.length ? ` | Phụ kiện: ${activeAccessories.map((a) => a.name).join(', ')}` : ''
  }`;

  return (
    <section id="cau-hinh" className="py-12 sm:py-16 border-t border-line scroll-mt-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader
          index="01 · CẤU HÌNH"
          title="Tùy biến hệ thống A1"
          meta="Đơn giá đã gồm VAT 8%"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Configuration selectors enter from left */}
          <RevealRegion direction="from-left" className="lg:col-span-8 space-y-8">
            {/* Finish Selection */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold uppercase tracking-[0.04em] text-ink">
                  Lớp hoàn thiện vỏ nhôm
                </h3>
                <span className="font-mono text-xs text-ink-secondary">{finish.name}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {FINISHES.map((item, idx) => {
                  const selected = item.id === finishId;
                  return (
                    <RevealItem key={item.id} index={idx}>
                    <button
                      type="button"
                      onClick={() => onFinishChange(item.id)}
                      aria-pressed={selected}
                      className={cn(
                        'w-full min-h-[76px] rounded-card border p-4 text-left transition-colors duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal',
                        selected
                          ? 'border-ink bg-surface'
                          : 'border-line bg-[#FAF9F6] hover:border-line-strong hover:bg-surface',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="h-6 w-6 rounded-full border border-ink/20 shrink-0"
                          style={{ backgroundColor: item.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="font-mono text-xs tabular-nums text-ink-secondary">
                          {item.priceDelta === 0 ? 'Tiêu chuẩn' : `+${formatVnd(item.priceDelta)}`}
                        </span>
                      </div>
                      <div className="mt-3 text-sm font-semibold text-ink leading-snug">{item.name}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-ink-secondary">{item.code}</div>
                    </button>
                    </RevealItem>
                  );
                })}
              </div>
            </div>

            {/* Edition / Power Selection */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold uppercase tracking-[0.04em] text-ink">
                  Phiên bản công suất &amp; DAC
                </h3>
                <span className="font-mono text-xs text-ink-secondary tabular-nums">{edition.powerLabel}</span>
              </div>
              <div className="divide-y divide-line rounded-card border border-line bg-surface overflow-hidden">
                {EDITIONS.map((item) => {
                  const selected = item.id === editionId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onEditionChange(item.id)}
                      aria-pressed={selected}
                      className={cn(
                        'w-full min-h-[72px] p-4 sm:px-5 text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4',
                        'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal',
                        selected ? 'bg-[#FAF9F6]' : 'bg-surface hover:bg-[#FAF9F6]',
                      )}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span
                          className={cn(
                            'mt-1 h-4 w-4 rounded-full border flex items-center justify-center shrink-0',
                            selected ? 'border-signal bg-signal' : 'border-line-strong bg-surface',
                          )}
                          aria-hidden="true"
                        >
                          {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[15px] font-semibold text-ink">{item.name}</span>
                            {item.recommended && <StatusBadge tone="neutral" label="Phổ biến" />}
                          </div>
                          <div className="mt-1 font-mono text-xs text-ink-secondary tabular-nums">
                            {item.powerLabel} · {item.dacLabel}
                          </div>
                        </div>
                      </div>
                      <div className="pl-7 sm:pl-0 sm:text-right shrink-0">
                        <div className="font-mono text-[15px] font-semibold text-ink tabular-nums">
                          {formatVnd(item.price)}
                        </div>
                        <div className="mt-0.5 text-xs text-ink-secondary tabular-nums">
                          Dự kiến {item.leadWindow}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Calibrated Accessories */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold uppercase tracking-[0.04em] text-ink">
                  Phụ kiện hiệu chuẩn kèm theo
                </h3>
                <span className="font-mono text-xs text-ink-secondary tabular-nums">
                  {activeAccessories.length} / {ACCESSORIES.length} đã chọn
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {ACCESSORIES.map((acc, idx) => {
                  const active = selectedAccessoryIds.includes(acc.id);
                  return (
                    <RevealItem key={acc.id} index={idx}>
                    <button
                      type="button"
                      onClick={() => onToggleAccessory(acc.id)}
                      aria-pressed={active}
                      className={cn(
                        'w-full h-full min-h-[84px] rounded-card border p-4 text-left flex flex-col justify-between transition-colors duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal',
                        active
                          ? 'border-ink bg-surface'
                          : 'border-line bg-[#FAF9F6] hover:border-line-strong hover:bg-surface',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-ink leading-snug">{acc.name}</span>
                        <span
                          className={cn(
                            'h-5 w-5 rounded-[4px] border flex items-center justify-center shrink-0',
                            active ? 'bg-obsidian border-obsidian text-white' : 'border-line-strong bg-surface',
                          )}
                          aria-hidden="true"
                        >
                          {active && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <span className="text-xs text-ink-secondary leading-snug">{acc.spec}</span>
                      </div>
                      <div className="mt-2 font-mono text-xs font-medium text-ink tabular-nums">
                        +{formatVnd(acc.price)}
                      </div>
                    </button>
                    </RevealItem>
                  );
                })}
              </div>
            </div>
          </RevealRegion>

          {/* Right Order Summary Card enters from right (selective copy: SKU + share string only) */}
          <RevealRegion direction="from-right" delayMs={60} className="lg:col-span-4 lg:sticky lg:top-20">
          <SurfaceCard className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.06em] text-ink-secondary">
                Tóm tắt cấu hình
              </span>
              <StatusBadge tone={edition.stockTone} label={edition.stockLabel} />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 pb-3 border-b border-line">
              <span className="text-xs text-ink-secondary">Mã SKU</span>
              <CopyableValue value={sku} compact ariaLabel={`Sao chép mã cấu hình ${sku}`} className="text-ink font-semibold" />
            </div>

            <dl className="mt-2 divide-y divide-line text-sm">
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-ink-secondary min-w-0">{edition.name}</dt>
                <dd className="font-mono font-medium text-ink tabular-nums whitespace-nowrap shrink-0">{formatVnd(edition.price)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-ink-secondary min-w-0">Vỏ {finish.name}</dt>
                <dd className="font-mono font-medium text-ink tabular-nums whitespace-nowrap shrink-0">
                  {finish.priceDelta === 0 ? '0 ₫' : `+${formatVnd(finish.priceDelta)}`}
                </dd>
              </div>
              {activeAccessories.map((acc) => (
                <div key={acc.id} className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="text-ink-secondary min-w-0">{acc.name}</dt>
                  <dd className="font-mono font-medium text-ink tabular-nums whitespace-nowrap shrink-0">+{formatVnd(acc.price)}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-3 pt-4 pb-1">
                <dt className="text-base font-semibold text-ink whitespace-nowrap">Tổng thanh toán</dt>
                <dd className="font-mono text-xl font-semibold text-ink tabular-nums whitespace-nowrap shrink-0">
                  {formatVnd(totalPrice)}
                </dd>
              </div>
            </dl>

            <div className="mt-3 pt-3 border-t border-line space-y-2">
              <div className="flex items-baseline justify-between text-xs text-ink-secondary">
                <span>Đặt cọc giữ suất (20%)</span>
                <span className="font-mono font-medium text-ink tabular-nums whitespace-nowrap">{formatVnd(totalPrice * 0.2)}</span>
              </div>
              <div className="flex items-baseline justify-between text-xs text-ink-secondary">
                <span>Giao dự kiến</span>
                <span className="font-mono font-medium text-ink tabular-nums whitespace-nowrap">
                  {etaRange || formatEtaDate(7, 10)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-ink-secondary">Chia sẻ báo giá</span>
                <CopyableValue value={shareQuote} label="Chép chuỗi cấu hình" mono={false} compact />
              </div>
            </div>

            <div className="mt-3 pt-1 border-t border-line">
              <Collapsible title="Chính sách cọc & đổi trả lô 04" indent>
                <p className="text-xs leading-relaxed text-ink-secondary pb-1">
                  Hoàn tiền cọc 100% trong 14 ngày nếu hủy trước khi xưởng gia công anodized. Đổi mới 1–1 trong 30 ngày đầu với lỗi phần cứng.
                </p>
              </Collapsible>
            </div>

            <Button variant="primary" size="lg" className="mt-4 w-full" onClick={onOpenPreOrder}>
              Đặt trước cấu hình này
            </Button>
          </SurfaceCard>
          </RevealRegion>
        </div>
      </div>
    </section>
  );
}
