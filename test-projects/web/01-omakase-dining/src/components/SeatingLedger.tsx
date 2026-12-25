import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Lock } from 'lucide-react';
import {
  AvailabilityTone,
  COUNTER_SEATS,
  DATE_OPTIONS,
  DateKey,
  SeasonMenuData,
  SeatingSlot,
  buildAvailabilityVerdict,
  formatVnd,
  getSlotsForDate,
} from '../data/omakaseData';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { PageTransition } from './ui/PageTransition';

export interface ConfirmedReservationSummary {
  code: string;
  guestName: string;
  dateLabel: string;
  slotLabel: string;
  guests: number;
  seatNumbers: number[];
  estimatedTotal: number;
}

interface SeatingLedgerProps {
  menu: SeasonMenuData;
  confirmedBooking: ConfirmedReservationSummary | null;
  onReserveSlot: (payload: {
    dateKey: DateKey;
    slotId: string;
    preferredSeats: number[];
  }) => void;
}

const DATE_COMBO_OPTIONS: ComboboxOption<DateKey>[] = DATE_OPTIONS.map((d) => ({
  value: d.value,
  label: d.label,
  meta: d.meta,
}));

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
  confirmedBooking,
  onReserveSlot,
}) => {
  const [dateKey, setDateKey] = useState<DateKey>('tonight');
  const [inspectedSlotId, setInspectedSlotId] = useState<string>('slot-1800');
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [hoveredSeat, setHoveredSeat] = useState<number | null>(null);
  const [loadingDate, setLoadingDate] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const displaySlots: SeatingSlot[] = useMemo(
    () => getSlotsForDate(menu, dateKey),
    [menu, dateKey]
  );

  const availabilityVerdict = useMemo(
    () => buildAvailabilityVerdict(displaySlots, dateKey),
    [displaySlots, dateKey]
  );

  const inspectedSlot =
    displaySlots.find((s) => s.id === inspectedSlotId) ?? displaySlots[0];

  const handleDateChange = (next: DateKey) => {
    if (next === dateKey) return;
    setDateKey(next);
    setSelectedSeats([]);
    setHoveredSeat(null);
    setLoadingDate(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setLoadingDate(false), 340);
  };

  const handleInspectSlot = (slot: SeatingSlot) => {
    setInspectedSlotId(slot.id);
    setSelectedSeats([]);
    setHoveredSeat(null);
  };

  const toggleSeat = (seatNumber: number) => {
    if (!inspectedSlot.isCounterBlueprint) return;
    if (inspectedSlot.occupiedSeats.includes(seatNumber)) return;
    if (inspectedSlot.tone === 'full' || inspectedSlot.tone === 'member') return;

    setSelectedSeats((prev) => {
      if (prev.includes(seatNumber)) {
        return prev.filter((n) => n !== seatNumber);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), seatNumber].sort((a, b) => a - b);
      }
      return [...prev, seatNumber].sort((a, b) => a - b);
    });
  };

  const sideWingSeats = COUNTER_SEATS.filter((s) => s.wing === 'side');
  const mainWingSeats = COUNTER_SEATS.filter((s) => s.wing === 'main');

  const activeSeatInfo = useMemo(() => {
    const focusNum =
      hoveredSeat ??
      selectedSeats[selectedSeats.length - 1] ??
      COUNTER_SEATS.find((s) => !inspectedSlot.occupiedSeats.includes(s.seatNumber))
        ?.seatNumber ??
      4;
    return COUNTER_SEATS.find((s) => s.seatNumber === focusNum) ?? COUNTER_SEATS[3];
  }, [hoveredSeat, selectedSeats, inspectedSlot.occupiedSeats]);

  const firstBookableSlot =
    displaySlots.find((s) => s.tone === 'open' || s.tone === 'limited') ?? displaySlots[0];
  const canBookInspected =
    inspectedSlot.tone === 'open' || inspectedSlot.tone === 'limited';

  const viewKey = `${menu.id}-${dateKey}`;

  const renderSeatTile = (seatNumber: number, code: string) => {
    const occupied = inspectedSlot.occupiedSeats.includes(seatNumber);
    const chosen = selectedSeats.includes(seatNumber);
    const disabled = occupied || !canBookInspected;

    return (
      <button
        key={seatNumber}
        type="button"
        disabled={disabled}
        aria-pressed={chosen}
        aria-label={
          occupied
            ? `Ghế ${code} — Đã có thực khách đặt`
            : chosen
            ? `Ghế ${code} — Đang chọn, nhấn để bỏ chọn`
            : `Ghế ${code} — Còn trống, nhấn để chọn`
        }
        onMouseEnter={() => setHoveredSeat(seatNumber)}
        onMouseLeave={() => setHoveredSeat(null)}
        onFocus={() => setHoveredSeat(seatNumber)}
        onClick={() => toggleSeat(seatNumber)}
        className={[
          'min-h-[44px] w-full rounded-[6px] border px-1.5 py-1.5 flex flex-col items-center justify-center gap-0.5',
          'transition-colors duration-150 focus-editorial select-none',
          occupied
            ? 'border-hairline bg-paper-inset text-ink-muted/70 cursor-not-allowed'
            : chosen
            ? 'border-lacquer bg-lacquer text-[#FCFBF8]'
            : 'border-hairline-strong bg-paper-canvas text-ink-primary hover:border-lacquer hover:bg-[#FAF6EE]',
        ].join(' ')}
      >
        <span className="font-mono text-xs font-medium tabular-nums leading-[1.35]">
          {code}
        </span>
        <span
          className={[
            'text-[11px] leading-[1.35] whitespace-nowrap',
            occupied
              ? 'text-ink-muted/75'
              : chosen
              ? 'text-[#FCFBF8]/90'
              : 'text-ink-muted',
          ].join(' ')}
        >
          {occupied ? 'Đã đặt' : chosen ? 'Chọn' : 'Trống'}
        </span>
      </button>
    );
  };

  return (
    <>
      {/* Tier 2 Functional Seating Blueprint & Editorial Ledger: mount immediately, zero slide entrances */}
      <section id="lich-ban" className="editorial-section bg-paper-canvas">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 pb-9 border-b border-hairline items-end">
            <div className="lg:col-span-6">
              <h2 className="font-display font-medium text-ink-primary tracking-[-0.02em] leading-[1.2] text-[clamp(1.75rem,3vw,2.6rem)]">
                Lịch bàn & Quầy gỗ óc chó 8 chỗ
              </h2>
              <p className="mt-2.5 text-sm font-medium text-ink-primary leading-[1.5]">
                {availabilityVerdict}
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-wrap items-center justify-start lg:justify-end gap-3">
              <div className="w-full sm:w-[236px]">
                <Combobox
                  value={dateKey}
                  onChange={handleDateChange}
                  options={DATE_COMBO_OPTIONS}
                  ariaLabel="Chọn ngày xem lịch bàn"
                  menuAlign="right"
                />
              </div>
              <Button
                variant="primary"
                size="standard"
                onClick={() =>
                  onReserveSlot({
                    dateKey,
                    slotId: canBookInspected ? inspectedSlot.id : firstBookableSlot.id,
                    preferredSeats: selectedSeats,
                  })
                }
              >
                Giữ chỗ ngay
              </Button>
            </div>
          </div>

          {/* Asymmetric 12-column Split: Interactive 8-Seat Counter Blueprint (5) + Editorial Ledger (7) */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-10 items-start">
            {/* Left 5 columns: Interactive L-shaped Walnut Counter Plan */}
            <div className="lg:col-span-5 rounded-[8px] border border-hairline bg-paper-elevated p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-hairline">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                    Sơ đồ ghế quầy chính
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink-primary leading-[1.45]">
                    {inspectedSlot.timeCode} · {inspectedSlot.availabilityText}
                  </p>
                </div>

                {/* Theme-harmonized seat status legend (zero traffic-light colors) */}
                <div className="flex items-center gap-3 text-[11px] text-ink-muted leading-[1.42]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-[2px] border border-hairline-strong bg-paper-canvas" />
                    <span>Trống</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-[2px] bg-lacquer" />
                    <span>Chọn</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-[2px] bg-paper-inset border border-hairline" />
                    <span>Đã đặt</span>
                  </span>
                </div>
              </div>

              {loadingDate ? (
                <div className="mt-5 space-y-4" aria-label="Đang tải sơ đồ ghế">
                  <div className="h-[116px] w-full rounded-[6px] skeleton-shimmer" />
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="h-[52px] rounded-[6px] skeleton-shimmer" />
                    ))}
                  </div>
                  <div className="h-[64px] w-full rounded-[6px] skeleton-shimmer" />
                </div>
              ) : !inspectedSlot.isCounterBlueprint ? (
                /* Role-Locked Private Tea Room view */
                <PageTransition transitionKey={`map-private-${viewKey}`} className="mt-5">
                  <div className="rounded-[6px] border border-hairline bg-paper-canvas p-5 space-y-3">
                    <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.06em] text-ink-secondary">
                      <Lock className="h-3.5 w-3.5 text-lacquer" strokeWidth={1.35} aria-hidden="true" />
                      <span>Thư phòng Trà · 4 chỗ riêng tư</span>
                    </div>
                    <p className="text-sm text-ink-secondary leading-[1.6]">
                      Không gian tách biệt nhìn ra khoảng sân trong với bàn đá travertine liền khối. Dành riêng cho khách hội viên Sương Bếp xác nhận qua lễ tân.
                    </p>
                    <p className="pt-2 border-t border-hairline text-xs text-ink-muted leading-[1.45]">
                      Chọn Đợt 18:00 hoặc 20:30 ở bảng bên cạnh để xem ghế trống tại quầy gỗ óc chó.
                    </p>
                  </div>
                </PageTransition>
              ) : (
                <PageTransition transitionKey={`map-${inspectedSlot.id}-${viewKey}`} className="mt-5 space-y-4">
                  {/* Chef prep island & binchotan charcoal hearth */}
                  <div className="rounded-[6px] border border-dashed border-hairline-strong bg-paper-canvas p-3.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                      <span>Bàn đá travertine · Bếp trưởng</span>
                      <span>Mở trực diện</span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-[4px] border border-hairline bg-paper-elevated px-2 py-1.5 text-[11px] text-ink-secondary leading-[1.4]">
                        Sơ chế lạnh
                      </div>
                      <div className="rounded-[4px] border border-[#8C3D28]/25 bg-[#8C3D28]/[0.07] px-2 py-1.5 text-[11px] font-medium text-lacquer leading-[1.4]">
                        Bếp than hoa
                      </div>
                      <div className="rounded-[4px] border border-hairline bg-paper-elevated px-2 py-1.5 text-[11px] text-ink-secondary leading-[1.4]">
                        Góc ủ trà
                      </div>
                    </div>
                  </div>

                  {/* Walnut Counter Strip + 8 Seats (matching L-shaped counter in hero photo) */}
                  <div className="space-y-3">
                    <div className="h-2.5 w-full rounded-[3px] bg-[#5A3E2B]/20 border border-[#5A3E2B]/30 flex items-center justify-center">
                      <span className="sr-only">Mặt quầy gỗ óc chó liền tấm</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-2">
                      {/* Side wing near window: Ghế 01 - 02 */}
                      <div className="sm:col-span-4 space-y-1.5">
                        <p className="text-[11px] text-ink-muted leading-[1.4]">Cánh cửa vườn</p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {sideWingSeats.map((s) => renderSeatTile(s.seatNumber, s.code))}
                        </div>
                      </div>

                      {/* Main flank facing hearth: Ghế 03 - 08 */}
                      <div className="sm:col-span-8 space-y-1.5">
                        <p className="text-[11px] text-ink-muted leading-[1.4]">Dãy chính đối diện bếp</p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {mainWingSeats.map((s) => renderSeatTile(s.seatNumber, s.code))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Human vantage description for hovered/selected seat */}
                  <div className="pt-3.5 border-t border-hairline space-y-3">
                    <div className="pl-3 border-l border-lacquer/60">
                      <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-lacquer tabular-nums leading-[1.42]">
                        Ghế {activeSeatInfo.code} · {activeSeatInfo.zoneLabel}
                      </p>
                      <p className="mt-1 text-xs text-ink-secondary leading-[1.55]">
                        {activeSeatInfo.vantageNote}
                      </p>
                    </div>

                    {canBookInspected ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="text-xs text-ink-muted leading-[1.45]">
                          {selectedSeats.length > 0
                            ? `Đã chọn ghế ${selectedSeats.map((n) => `0${n}`).join(', ')}`
                            : 'Chạm vào ghế trống để giữ vị trí ưa thích'}
                        </span>
                        <Button
                          variant={selectedSeats.length > 0 ? 'primary' : 'secondary'}
                          size="compact"
                          trailingIcon={<ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />}
                          onClick={() =>
                            onReserveSlot({
                              dateKey,
                              slotId: inspectedSlot.id,
                              preferredSeats: selectedSeats,
                            })
                          }
                        >
                          {selectedSeats.length > 0
                            ? `Đặt ${selectedSeats.length} ghế này`
                            : `Đặt ${inspectedSlot.timeCode}`}
                        </Button>
                      </div>
                    ) : (
                      <p className="text-xs text-ink-muted leading-[1.5]">
                        Đợt này đã kín toàn bộ 8 ghế — vui lòng chọn đợt còn trống hoặc đổi sang ngày khác.
                      </p>
                    )}
                  </div>
                </PageTransition>
              )}
            </div>

            {/* Right 7 columns: Calm Editorial Seating Ledger */}
            <div className="lg:col-span-7">
              {/* Desktop Editorial Ledger (Calm Experience Mode — zero admin chrome) */}
              <div className="hidden md:block">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-hairline text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
                        <th className="py-3 pr-4 font-medium leading-[1.42]">Đợt phục vụ</th>
                        <th className="py-3 px-4 font-medium leading-[1.42]">Không gian</th>
                        <th className="py-3 px-4 font-medium leading-[1.42]">Tình trạng</th>
                        <th className="py-3 pl-4 text-right font-medium tabular-nums leading-[1.42]">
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
                                <div className="h-4 w-36 rounded-[4px] skeleton-shimmer" />
                                <div className="mt-2 h-3 w-40 rounded-[4px] skeleton-shimmer" />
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
                            const isInspected = inspectedSlot.id === slot.id;
                            return (
                              <tr
                                key={slot.id}
                                onClick={() => handleInspectSlot(slot)}
                                className={[
                                  'group cursor-pointer transition-colors duration-150',
                                  isInspected
                                    ? 'bg-paper-elevated'
                                    : 'hover:bg-paper-elevated/70',
                                ].join(' ')}
                              >
                                <td className="py-4 pr-4 align-middle">
                                  <div
                                    className={[
                                      'pl-3 border-l-2 transition-colors duration-150',
                                      isInspected ? 'border-lacquer' : 'border-transparent',
                                    ].join(' ')}
                                  >
                                    <span className="block font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                                      {slot.timeCode}
                                    </span>
                                    <span className="block mt-0.5 text-sm text-ink-secondary leading-[1.45]">
                                      {slot.label}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-4 px-4 align-middle">
                                  <span className="block text-sm font-medium text-ink-primary leading-[1.45]">
                                    {slot.spaceName}
                                  </span>
                                  <span className="block mt-0.5 text-xs text-ink-muted leading-[1.45]">
                                    {slot.capacityNote}
                                  </span>
                                </td>
                                <td className="py-4 px-4 align-middle">
                                  <span
                                    className={[
                                      'inline-flex items-center gap-1.5 rounded-[5px] border px-2.5 py-1 text-xs font-medium leading-[1.42] whitespace-nowrap',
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
                                <td className="py-4 pl-4 align-middle text-right">
                                  <div className="inline-flex items-center justify-end gap-4">
                                    <div className="text-right">
                                      <span className="block font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                                        {formatVnd(slot.priceVnd)}
                                      </span>
                                      <span className="block mt-0.5 font-mono text-xs text-ink-muted tabular-nums leading-[1.42]">
                                        Phối trà +{formatVnd(slot.pairingVnd)}
                                      </span>
                                    </div>
                                    {bookable ? (
                                      <Button
                                        variant={isInspected ? 'primary' : 'secondary'}
                                        size="compact"
                                        trailingIcon={<ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onReserveSlot({
                                            dateKey,
                                            slotId: slot.id,
                                            preferredSeats: isInspected ? selectedSeats : [],
                                          });
                                        }}
                                      >
                                        Chọn đợt
                                      </Button>
                                    ) : (
                                      <span className="w-[92px] text-right text-xs text-ink-muted leading-[1.42]">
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
                <p className="mt-3 text-xs text-ink-muted leading-[1.5]">
                  Nhấn vào từng đợt để xem vị trí ghế trống trên sơ đồ quầy gỗ óc chó. Giá đã bao gồm nước khoáng và tuần trà kết vị.
                </p>
              </div>

              {/* Mobile Stacked Editorial Ledger Cards (< 768px — strictly 3 human cues per card) */}
              {loadingDate ? (
                <div className="md:hidden space-y-3" aria-label="Đang cập nhật lịch bàn">
                  {[0, 1, 2, 3].map((row) => (
                    <div
                      key={row}
                      className="h-[154px] w-full rounded-[8px] border border-hairline skeleton-shimmer"
                    />
                  ))}
                </div>
              ) : (
                <PageTransition transitionKey={viewKey} skipInitial className="md:hidden space-y-3">
                  {displaySlots.map((slot) => {
                    const bookable = slot.tone === 'open' || slot.tone === 'limited';
                    const isInspected = inspectedSlot.id === slot.id;
                    return (
                      <div
                        key={slot.id}
                        className={[
                          'rounded-[8px] border p-4 space-y-3 transition-colors duration-150',
                          isInspected
                            ? 'border-[#8C3D28]/35 bg-paper-elevated'
                            : 'border-hairline bg-paper-elevated',
                        ].join(' ')}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => handleInspectSlot(slot)}
                            className="min-h-[44px] py-0.5 flex flex-col justify-center text-left focus-editorial rounded-[4px]"
                          >
                            <p className="font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                              {slot.timeCode}
                            </p>
                            <p className="text-sm text-ink-secondary leading-[1.45]">{slot.label}</p>
                          </button>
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

                        <div className="pt-3 border-t border-hairline flex items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                              {formatVnd(slot.priceVnd)}
                            </p>
                            <p className="text-xs text-ink-muted leading-[1.42]">
                              {slot.capacityNote}
                            </p>
                          </div>
                          {bookable ? (
                            <Button
                              variant={isInspected ? 'primary' : 'secondary'}
                              size="standard"
                              onClick={() =>
                                onReserveSlot({
                                  dateKey,
                                  slotId: slot.id,
                                  preferredSeats: isInspected ? selectedSeats : [],
                                })
                              }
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
          </div>
        </div>
      </section>

      {/* Tier 2 Functional / Reading Policy & Active Reservation Band (#dat-ban) */}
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
                Bếp chọn nguyên liệu tươi đúng theo số lượng khách xác nhận mỗi sáng. Quý khách vui lòng ghi chú dị ứng hoặc yêu cầu không hải sản ngay khi đặt bàn.
              </p>

              {confirmedBooking && (
                <div className="mt-6 rounded-[8px] border border-[#8C3D28]/25 bg-paper-elevated p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-lacquer leading-[1.42]">
                    <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>Phiếu giữ chỗ gần nhất của {confirmedBooking.guestName}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs text-ink-secondary leading-[1.45]">
                      {confirmedBooking.dateLabel} · {confirmedBooking.slotLabel} · {confirmedBooking.guests} khách
                      {confirmedBooking.seatNumbers.length > 0
                        ? ` · Ghế ${confirmedBooking.seatNumbers.map((n) => `0${n}`).join(', ')}`
                        : ''}
                    </span>
                    <CopyableValue
                      value={confirmedBooking.code}
                      label="mã giữ chỗ của bạn"
                      mono
                    />
                  </div>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="standard"
                  onClick={() =>
                    onReserveSlot({
                      dateKey,
                      slotId: canBookInspected ? inspectedSlot.id : firstBookableSlot.id,
                      preferredSeats: selectedSeats,
                    })
                  }
                >
                  {confirmedBooking ? 'Đặt thêm bàn mới' : 'Mở phiếu đặt bàn'}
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
              <Collapsible title="Chính sách giữ bàn & Thư phòng Trà" meta="Không thu cọc trước" indent>
                <p>
                  Mọi đặt bàn tại quầy chính không thu tiền cọc trước; lễ tân gọi xác nhận trong vòng 30 phút. Thư phòng Trà riêng mở riêng cho hội viên Sương Bếp qua thư mời.
                </p>
              </Collapsible>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
