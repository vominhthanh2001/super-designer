import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Property } from '../data/properties';
import {
  calculateMortgage,
  formatTy,
  formatVndFullMillion,
  formatVndMillion,
  type RepaymentMode,
} from '../utils/format';
import { Button, Collapsible, Combobox, Field, OdometerNumber, RevealRegion, SegmentedTabs } from './ui';

export interface MortgageCalculatorProps {
  properties: Property[];
  selectedPropertyId: string;
  onSelectProperty: (id: string) => void;
  onInspectProperty: (property: Property) => void;
}

export function MortgageCalculator({
  properties,
  selectedPropertyId,
  onSelectProperty,
  onInspectProperty,
}: MortgageCalculatorProps) {
  const [ltv, setLtv] = useState(70);
  const [years, setYears] = useState(20);
  const [annualRate, setAnnualRate] = useState(8.5);
  const [mode, setMode] = useState<RepaymentMode>('reducing');
  const [showFullSchedule, setShowFullSchedule] = useState(false);

  const activeProperty = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) ?? properties[0],
    [properties, selectedPropertyId],
  );

  const result = useMemo(
    () => calculateMortgage(activeProperty.priceBillion, ltv, years, annualRate, mode),
    [activeProperty.priceBillion, ltv, years, annualRate, mode],
  );

  const propertyOptions = useMemo(
    () =>
      properties.map((p) => ({
        value: p.id,
        label: `${p.code} · ${p.project}`,
        meta: `${p.district} · ${formatTy(p.priceBillion)}`,
      })),
    [properties],
  );

  const principalPct = Math.round(result.principalRatio * 1000) / 10;
  const interestPct = Math.max(0, Number((100 - principalPct).toFixed(1)));
  const visibleRows = showFullSchedule ? result.yearlySchedule : result.yearlySchedule.slice(0, 8);

  return (
    <div className="max-w-[1320px] mx-auto px-4 lg:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight leading-[1.3]">
            Tính vay trả góp mua nhà
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Ước tính gốc, lãi hằng tháng theo dư nợ thực tế
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => onInspectProperty(activeProperty)}>
          Xem {activeProperty.code}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <RevealRegion direction="from-left" delayMs={40} className="lg:col-span-5">
        <section
          aria-label="Thông số khoản vay"
          className="rounded-card border border-hairline bg-surface p-5 space-y-5"
        >
          <Field label="Bất động sản tham chiếu" htmlFor="mc-prop">
            <Combobox
              id="mc-prop"
              value={activeProperty.id}
              onChange={onSelectProperty}
              options={propertyOptions}
              searchable
              searchPlaceholder="Tìm mã hoặc dự án..."
              ariaLabel="Chọn bất động sản tham chiếu"
            />
          </Field>

          <div className="flex items-baseline justify-between border-y border-hairline py-3">
            <span className="text-xs font-medium text-ink-muted">Giá trị tài sản</span>
            <span className="font-mono text-lg font-bold text-ink tabular-nums">
              {formatTy(activeProperty.priceBillion)}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline justify-between">
              <label htmlFor="mc-ltv" className="text-xs font-medium text-ink-secondary">
                Tỉ lệ vay ngân hàng
              </label>
              <span className="font-mono text-sm font-semibold text-forest tabular-nums">
                {ltv}% · {formatVndMillion(result.loanMillion)}
              </span>
            </div>
            <input
              id="mc-ltv"
              type="range"
              min={30}
              max={80}
              step={5}
              value={ltv}
              onChange={(e) => setLtv(Number(e.target.value))}
              className="ag-range"
            />
            <div className="flex justify-between font-mono text-[11px] text-ink-muted tabular-nums">
              <span>30%</span>
              <span>55%</span>
              <span>80%</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline justify-between">
              <label htmlFor="mc-years" className="text-xs font-medium text-ink-secondary">
                Kỳ hạn vay
              </label>
              <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                {years} năm ({years * 12} kỳ)
              </span>
            </div>
            <input
              id="mc-years"
              type="range"
              min={5}
              max={30}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="ag-range"
            />
            <div className="flex justify-between font-mono text-[11px] text-ink-muted tabular-nums">
              <span>5 năm</span>
              <span>15 năm</span>
              <span>30 năm</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline justify-between">
              <label htmlFor="mc-rate" className="text-xs font-medium text-ink-secondary">
                Lãi suất dự kiến / năm
              </label>
              <span className="font-mono text-sm font-semibold text-terracotta-ink tabular-nums">
                {annualRate.toFixed(1).replace('.', ',')}%
              </span>
            </div>
            <input
              id="mc-rate"
              type="range"
              min={6.0}
              max={13.5}
              step={0.1}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="ag-range"
            />
            <div className="flex justify-between font-mono text-[11px] text-ink-muted tabular-nums">
              <span>6,0%</span>
              <span>9,5%</span>
              <span>13,5%</span>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="block text-xs font-medium text-ink-secondary">
              Phương thức trả nợ
            </span>
            <SegmentedTabs
              options={[
                { value: 'reducing', label: 'Dư nợ giảm dần' },
                { value: 'annuity', label: 'Trả đều hằng tháng' },
              ]}
              value={mode}
              onChange={setMode}
              ariaLabel="Phương thức trả nợ"
              size="sm"
              fullWidth
            />
          </div>
        </section>
        </RevealRegion>

        <RevealRegion direction="from-right" delayMs={80} className="lg:col-span-7">
        <section
          aria-label="Kết quả tính toán trả góp"
          className="space-y-5"
        >
          <div className="rounded-card border border-hairline bg-surface p-5 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-hairline">
              <div>
                <p className="text-xs font-medium text-ink-muted">
                  {mode === 'reducing' ? 'Thanh toán tháng đầu' : 'Thanh toán cố định / tháng'}
                </p>
                <div className="mt-1">
                  <OdometerNumber
                    value={formatVndFullMillion(result.firstMonthTotalMillion)}
                    className="text-3xl sm:text-4xl font-bold font-mono text-ink tracking-tight leading-[1.15]"
                  />
                </div>
              </div>
              <div className="text-left sm:text-right text-xs font-mono text-ink-secondary tabular-nums space-y-0.5">
                <p>Gốc: {formatVndFullMillion(result.firstMonthPrincipalMillion)}</p>
                <p>Lãi: {formatVndFullMillion(result.firstMonthInterestMillion)}</p>
                {mode === 'reducing' ? (
                  <p className="text-ink-muted">
                    Tháng cuối: {formatVndFullMillion(result.lastMonthTotalMillion)}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between text-xs font-medium">
                <span className="text-ink-secondary">Tỉ trọng Gốc / Lãi suốt kỳ hạn</span>
                <span className="font-mono text-ink tabular-nums">
                  {principalPct.toFixed(1).replace('.', ',')}% / {interestPct.toFixed(1).replace('.', ',')}%
                </span>
              </div>
              <div
                className="flex h-3.5 w-full overflow-hidden rounded-full bg-sunken"
                role="img"
                aria-label={`Gốc ${principalPct} phần trăm, lãi ${interestPct} phần trăm`}
              >
                <div
                  className="h-full bg-forest transition-transform duration-200 origin-left"
                  style={{ width: `${principalPct}%` }}
                />
                <div
                  className="h-full bg-terracotta transition-transform duration-200 origin-left"
                  style={{ width: `${interestPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-forest" aria-hidden="true" />
                  Gốc vay: <strong className="font-mono text-ink tabular-nums">{formatVndMillion(result.loanMillion)}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-terracotta" aria-hidden="true" />
                  Tổng lãi: <strong className="font-mono text-ink tabular-nums">{formatVndMillion(result.totalInterestMillion)}</strong>
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-3 border-t border-hairline pt-4 gap-4 tabular-nums">
              <div>
                <dt className="text-xs text-ink-muted">Tiền trả trước ({100 - ltv}%)</dt>
                <dd className="mt-0.5">
                  <OdometerNumber
                    value={formatVndMillion(result.downPaymentMillion)}
                    className="text-lg font-bold font-mono text-ink"
                  />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Tổng lãi dự kiến</dt>
                <dd className="mt-0.5">
                  <OdometerNumber
                    value={formatVndMillion(result.totalInterestMillion)}
                    className="text-lg font-bold font-mono text-terracotta-ink"
                  />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Tổng gốc + lãi</dt>
                <dd className="mt-0.5">
                  <OdometerNumber
                    value={formatVndMillion(result.totalPaidMillion)}
                    className="text-lg font-bold font-mono text-ink"
                  />
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-card border border-hairline bg-surface px-4 pt-1 pb-2">
            <Collapsible
              title="Lịch trả nợ theo năm"
              meta={`${result.yearlySchedule.length} năm · triệu đ`}
              defaultOpen={true}
              className="border-t-0"
            >
              <div className="max-h-[320px] overflow-auto border border-hairline rounded-card">
                <table className="w-full text-sm tabular-nums">
                  <thead className="sticky top-0 z-10 bg-sunken border-b border-hairline text-xs text-ink-secondary">
                    <tr>
                      <th className="sticky left-0 z-20 bg-sunken py-2.5 px-4 text-left font-medium">Năm</th>
                      <th className="py-2.5 px-3 text-right font-medium">Trả gốc</th>
                      <th className="py-2.5 px-3 text-right font-medium">Trả lãi</th>
                      <th className="py-2.5 px-3 text-right font-medium">Tổng trả</th>
                      <th className="py-2.5 px-4 text-right font-medium">Dư nợ còn</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {visibleRows.map((row) => (
                      <tr key={row.year} className="hover:bg-canvas/70">
                        <td className="sticky left-0 bg-surface py-2.5 px-4 font-mono text-xs font-medium text-ink">
                          Năm {row.year}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-xs text-ink">
                          {Math.round(row.principalMillion).toLocaleString('vi-VN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-xs text-terracotta-ink">
                          {Math.round(row.interestMillion).toLocaleString('vi-VN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-xs font-semibold text-ink">
                          {Math.round(row.totalMillion).toLocaleString('vi-VN')}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-xs text-ink-secondary">
                          {Math.round(row.remainingMillion).toLocaleString('vi-VN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {result.yearlySchedule.length > 8 ? (
                <div className="pt-2 flex justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFullSchedule((prev) => !prev)}
                  >
                    {showFullSchedule
                      ? 'Thu gọn bảng'
                      : `Xem đủ ${result.yearlySchedule.length} năm`}
                  </Button>
                </div>
              ) : null}
            </Collapsible>
          </div>
        </section>
        </RevealRegion>
      </div>
    </div>
  );
}
