import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import {
  AvailabilityTone,
  SeasonMenuData,
  SeatingSlot,
  formatVnd,
} from '../data/omakaseData';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { PageTransition } from './ui/PageTransition';

interface SeatingLedgerProps {
  menu: SeasonMenuData;
  onReserveSlot: (slotId: string) => void;
}

type DateKey = 'tonight' | 'tomorrow' | 'weekend';

const DATE_OPTIONS: ComboboxOption<DateKey>[] = [
  { value: 'tonight', label: 'Tối nay · Thứ Năm', meta: 'Còn ít chỗ quầy chính' },
  { value: 'tomorrow', label: 'Ngày mai · Thứ Sáu', meta: 'Mở cả hai đợt tối' },
  { value: 'weekend', label: 'Thứ Bảy · Cuối tuần', meta: 'Nên đặt trước 48 giờ' },
];

function getAvailabilityBadgeClass(tone: AvailabilityTone): string {
  switch (tone) {
    case 'open':
      return 'bg-paper-elevated text-ink-primary border-hairline-strong';
    case 'limited':
      return 'bg-[#8C3D28]/[0.08] text-lacquer border-[#8C3D28]/25';
    case 'full':
      return 'bg-paper-inset text-ink-muted border-hairline';
    case 'member':
      return 'bg-paper-canvas text-ink-secondary border-hairline';
  }
}

function getAvailabilityDotClass(tone: AvailabilityTone): string {
  if (tone === 'open') return 'border border-ink-secondary/60 bg-transparent';
  if (tone === 'limited') return 'bg-lacquer';
  return 'bg-ink-muted/50';
}

export const SeatingLedger: React.FC<SeatingLedgerProps> = ({
  menu,
  onReserveSlot,
}) => {
  const [dateKey, setDateKey] = useState<DateKey>('tonight');
  const [loadingDate, setLoadingDate] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleDateChange = (next: DateKey) => {
    if (next === dateKey) return;
    setDateKey(next);
    setLoadingDate(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setLoadingDate(false), 360);
  };

  // Shift seat availability naturally across dates while keeping domain palette harmonized
  const displaySlots: SeatingSlot[] = menu.seatingSlots.map((slot) => {
    if (dateKey === 'tomorrow' && slot.id === 'slot-1800') {
      return { ...slot, availabilityText: 'Còn 5 chỗ', tone: 'open', remainingSeats: 5 };
    }
    if (dateKey === 'tomorrow' && slot.id === 'slot-chef') {
      return { ...slot, availabilityText: 'Còn 1 tối', tone: 'limited', remainingSeats: 8 };
    }
    if (dateKey === 'weekend' && slot.id === 'slot-1800') {
      return { ...slot, availabilityText: 'Sắp kín bàn', tone: 'limited', remainingSeats: 1 };
    }
    if (dateKey === 'weekend' && slot.id === 'slot-2030') {
      return { ...slot, availabilityText: 'Đã kín', tone: 'full', remainingSeats: 0 };
    }
    return slot;
  });

  const viewKey = `${menu.id}-${dateKey}`;

  return (
    <>
      {/* Tier 2 Functional Schedule & Pricing Ledger: mount immediately, zero slide entrances */}
      <section id="lich-ban" className="editorial-section bg-paper-canvas">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 pb-10 border-b border-hairline items-end">
            <div className="lg:col-span-6">
              <h2 className="font-display font-medium text-ink-primary tracking-[-0.02em] leading-[1.2] text-[clamp(1.75rem,3vw,2.6rem)]">
                Lịch phục vụ & biểu giá theo đợt
              </h2>
              <p className="mt-2 font-mono text-xs text-ink-muted tabular-nums leading-[1.45]">
                {menu.label} · Gồm nước khoáng & trà
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-wrap items-center justify-start lg:justify-end gap-3">
              <div className="w-full sm:w-[232px]">
                <Combobox
                  value={dateKey}
                  onChange={handleDateChange}
                  options={DATE_OPTIONS}
                  ariaLabel="Chọn ngày xem lịch bàn"
                  menuAlign="right"
                />
              </div>
              <Button
                variant="primary"
                size="standard"
                onClick={() => onReserveSlot('slot-1800')}
              >
                Giữ chỗ ngay
              </Button>
            </div>
          </div>

          {/* Desktop Editorial Ledger (Calm Experience Mode — thead stays mounted to prevent CLS) */}
          <div className="hidden md:block mt-6">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-hairline text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
                    <th className="py-3.5 pr-4 font-medium leading-[1.42]">Đợt phục vụ</th>
                    <th className="py-3.5 px-4 font-medium leading-[1.42]">Không gian</th>
                    <th className="py-3.5 px-4 font-medium leading-[1.42]">Tình trạng</th>
                    <th className="py-3.5 pl-4 text-right font-medium tabular-nums leading-[1.42]">
                      Mức thực đơn / khách
                    </th>
                  </tr>
                </thead>
                <tbody
                  key={loadingDate ? 'loading' : viewKey}
                  className={`divide-y divide-hairline ${loadingDate ? '' : 'page-transition-enter'}`}
                  aria-label={loadingDate ? 'Đang cập nhật lịch bàn' : undefined}
                >
                  {loadingDate
                    ? [0, 1, 2, 3].map((row) => (
                        <tr key={row} className="h-[82px]">
                          <td className="py-5 pr-4 align-middle">
                            <div className="h-4 w-24 rounded-[4px] skeleton-shimmer" />
                            <div className="mt-2 h-3.5 w-36 rounded-[4px] skeleton-shimmer" />
                          </td>
                          <td className="py-5 px-4 align-middle">
                            <div className="h-4 w-40 rounded-[4px] skeleton-shimmer" />
                            <div className="mt-2 h-3 w-44 rounded-[4px] skeleton-shimmer" />
                          </td>
                          <td className="py-5 px-4 align-middle">
                            <div className="h-7 w-24 rounded-[5px] skeleton-shimmer" />
                          </td>
                          <td className="py-5 pl-4 align-middle text-right">
                            <div className="ml-auto h-4 w-28 rounded-[4px] skeleton-shimmer" />
                            <div className="ml-auto mt-2 h-3 w-24 rounded-[4px] skeleton-shimmer" />
                          </td>
                        </tr>
                      ))
                    : displaySlots.map((slot) => {
                        const bookable = slot.tone === 'open' || slot.tone === 'limited';
                        return (
                          <tr
                            key={slot.id}
                            className="group transition-colors duration-150 hover:bg-paper-elevated/80"
                          >
                            <td className="py-5 pr-4 align-middle">
                              <span className="block font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                                {slot.timeCode}
                              </span>
                              <span className="block mt-0.5 text-sm text-ink-secondary leading-[1.45]">
                                {slot.label}
                              </span>
                            </td>
                            <td className="py-5 px-4 align-middle">
                              <span className="block text-sm font-medium text-ink-primary leading-[1.45]">
                                {slot.spaceName}
                              </span>
                              <span className="block mt-0.5 text-xs text-ink-muted leading-[1.45]">
                                {slot.capacityNote}
                              </span>
                            </td>
                            <td className="py-5 px-4 align-middle">
                              <span
                                className={[
                                  'inline-flex items-center gap-1.5 rounded-[5px] border px-2.5 py-1 text-xs font-medium leading-[1.42]',
                                  getAvailabilityBadgeClass(slot.tone),
                                ].join(' ')}
                              >
                                {slot.tone === 'member' ? (
                                  <Lock className="h-3 w-3 shrink-0" strokeWidth={1.35} aria-hidden="true" />
                                ) : (
                                  <span
                                    aria-hidden="true"
                                    className={[
                                      'h-1.5 w-1.5 rounded-full shrink-0',
                                      getAvailabilityDotClass(slot.tone),
                                    ].join(' ')}
                                  />
                                )}
                                <span>{slot.availabilityText}</span>
                              </span>
                            </td>
                            <td className="py-5 pl-4 align-middle text-right">
                              <div className="inline-flex items-center justify-end gap-5">
                                <div className="text-right">
                                  <span className="block font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                                    {formatVnd(slot.priceVnd)}
                                  </span>
                                  <span className="block mt-0.5 font-mono text-xs text-ink-muted tabular-nums leading-[1.42]">
                                    Phối vị +{formatVnd(slot.pairingVnd)}
                                  </span>
                                </div>
                                {bookable ? (
                                  <Button
                                    variant="secondary"
                                    size="compact"
                                    trailingIcon={<ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />}
                                    onClick={() => onReserveSlot(slot.id)}
                                  >
                                    Chọn đợt
                                  </Button>
                                ) : (
                                  <span className="w-[96px] text-right text-xs text-ink-muted leading-[1.42]">
                                    {slot.tone === 'member' ? 'Qua thư mời' : 'Tạm hết chỗ'}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked Editorial Ledger Cards (< 768px) */}
          {loadingDate ? (
            <div className="md:hidden mt-6 space-y-3" aria-label="Đang cập nhật lịch bàn">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-[158px] w-full rounded-[8px] border border-hairline skeleton-shimmer"
                />
              ))}
            </div>
          ) : (
            <PageTransition transitionKey={viewKey} skipInitial className="md:hidden mt-6 space-y-3">
              {displaySlots.map((slot) => {
                const bookable = slot.tone === 'open' || slot.tone === 'limited';
                return (
                  <div
                    key={slot.id}
                    className="rounded-[8px] border border-hairline bg-paper-elevated p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                          {slot.timeCode}
                        </p>
                        <p className="text-sm text-ink-secondary leading-[1.45]">{slot.label}</p>
                      </div>
                      <span
                        className={[
                          'inline-flex items-center gap-1.5 rounded-[5px] border px-2.5 py-1 text-xs font-medium leading-[1.42] shrink-0',
                          getAvailabilityBadgeClass(slot.tone),
                        ].join(' ')}
                      >
                        {slot.tone === 'member' ? (
                          <Lock className="h-3 w-3 shrink-0" strokeWidth={1.35} aria-hidden="true" />
                        ) : (
                          <span
                            aria-hidden="true"
                            className={[
                              'h-1.5 w-1.5 rounded-full shrink-0',
                              getAvailabilityDotClass(slot.tone),
                            ].join(' ')}
                          />
                        )}
                        <span>{slot.availabilityText}</span>
                      </span>
                    </div>

                    <p className="text-xs text-ink-muted leading-[1.45]">
                      {slot.spaceName} · {slot.capacityNote}
                    </p>

                    <div className="pt-3 border-t border-hairline flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                          {formatVnd(slot.priceVnd)}
                        </p>
                        <p className="font-mono text-xs text-ink-muted tabular-nums leading-[1.42]">
                          Phối vị +{formatVnd(slot.pairingVnd)}
                        </p>
                      </div>
                      {bookable ? (
                        <Button
                          variant="secondary"
                          size="standard"
                          onClick={() => onReserveSlot(slot.id)}
                        >
                          Chọn đợt
                        </Button>
                      ) : (
                        <span className="text-xs text-ink-muted leading-[1.42]">
                          {slot.tone === 'member' ? 'Qua thư mời' : 'Tạm hết chỗ'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </PageTransition>
          )}
        </div>
      </section>

      {/* Tier 2 Functional / Reading Policy Band (#dat-ban): mount immediately, user-triggered Collapsible */}
      <section id="dat-ban" className="editorial-section bg-paper-canvas border-t border-hairline">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-12 items-start">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-lacquer leading-[1.42]">
                Đặt chỗ trước tối thiểu 6 giờ
              </p>
              <h2 className="mt-3 font-display font-medium text-ink-primary tracking-[-0.02em] leading-[1.2] text-[clamp(1.75rem,3vw,2.5rem)]">
                Giữ chỗ tại quầy tám ghế
              </h2>
              <p className="mt-4 text-[15px] text-ink-secondary leading-[1.65] max-w-[44ch]">
                Bếp chuẩn bị nguyên liệu tươi đúng theo số lượng thực khách xác nhận mỗi sáng. Vui lòng ghi chú dị ứng hoặc yêu cầu không hải sản ngay khi đặt bàn.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="standard"
                  onClick={() => onReserveSlot('slot-1800')}
                >
                  Mở phiếu đặt bàn
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <Collapsible title="Thời gian đón khách & nhịp phục vụ" meta="18:00 · 20:30" defaultOpen indent>
                <p>
                  Cả tám thực khách cùng bắt đầu món khai vị đồng thời để giữ trọn độ nóng của than hoa và hương trà. Quý khách vui lòng có mặt trước giờ bắt đầu 10 phút.
                </p>
              </Collapsible>
              <Collapsible title="Điều chỉnh dị ứng & thực đơn không hải sản" meta="Báo trước 24 giờ" indent>
                <p>
                  Bếp trưởng có thể thay thế hai món hải sản đầu tiên bằng rau củ hữu cơ nướng than và nấm rừng Bạch Mã khi nhận được ghi chú trước 12:00 trưa cùng ngày.
                </p>
              </Collapsible>
              <Collapsible title="Chính sách giữ bàn & Thư phòng Trà" meta="Tối đa 8 khách" indent>
                <p>
                  Các đặt bàn từ 4 khách trở lên hoặc yêu cầu trọn quầy Bàn bếp trưởng được xác nhận trực tiếp qua điện thoại trong vòng 2 giờ. Thư phòng Trà riêng mở riêng cho hội viên Sương Bếp.
                </p>
              </Collapsible>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
