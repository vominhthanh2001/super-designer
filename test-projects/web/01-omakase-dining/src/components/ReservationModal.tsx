import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Minus, Plus, WifiOff } from 'lucide-react';
import {
  DATE_OPTIONS,
  DateKey,
  SEASON_MENUS,
  SeasonId,
  formatVnd,
  getSlotsForDate,
} from '../data/omakaseData';
import { ConfirmedReservationSummary } from './SeatingLedger';
import { Button, ButtonActionState } from './ui/Button';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

export interface ReservationDraftContext {
  season: SeasonId;
  initialDateKey: DateKey;
  initialSlotId: string;
  preferredSeats: number[];
}

interface ReservationModalProps {
  context: ReservationDraftContext | null;
  isOnline: boolean;
  onClose: () => void;
  onConfirmed: (summary: ConfirmedReservationSummary) => void;
}

type PairingKey = 'none' | 'tea' | 'full';

const DRAFT_STORAGE_KEY = 'suong-bep-reservation-draft-v2';

const DATE_COMBO_OPTIONS: ComboboxOption<DateKey>[] = DATE_OPTIONS.map((d) => ({
  value: d.value,
  label: d.label,
  meta: d.meta,
}));

function loadSavedDraft(): { guestName: string; phone: string; dietaryNotes: string } {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { guestName: '', phone: '', dietaryNotes: '' };
    const parsed = JSON.parse(raw) as Partial<{
      guestName: string;
      phone: string;
      dietaryNotes: string;
    }>;
    return {
      guestName: typeof parsed.guestName === 'string' ? parsed.guestName : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      dietaryNotes: typeof parsed.dietaryNotes === 'string' ? parsed.dietaryNotes : '',
    };
  } catch {
    return { guestName: '', phone: '', dietaryNotes: '' };
  }
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  context,
  isOnline,
  onClose,
  onConfirmed,
}) => {
  const retained = useRetainedValue(context);
  const [guestName, setGuestName] = useState(() => loadSavedDraft().guestName);
  const [phone, setPhone] = useState(() => loadSavedDraft().phone);
  const [dateKey, setDateKey] = useState<DateKey>('tonight');
  const [guests, setGuests] = useState(2);
  const [slotId, setSlotId] = useState('slot-1800');
  const [preferredSeats, setPreferredSeats] = useState<number[]>([]);
  const [pairing, setPairing] = useState<PairingKey>('tea');
  const [dietaryNotes, setDietaryNotes] = useState(() => loadSavedDraft().dietaryNotes);

  const [submitState, setSubmitState] = useState<ButtonActionState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedSummary, setConfirmedSummary] =
    useState<ConfirmedReservationSummary | null>(null);

  useEffect(() => {
    if (context) {
      setDateKey(context.initialDateKey || 'tonight');
      setSlotId(context.initialSlotId || 'slot-1800');
      setPreferredSeats(context.preferredSeats || []);
      if (context.preferredSeats.length > 0) {
        setGuests(Math.max(1, Math.min(8, context.preferredSeats.length)));
      }
      setErrorMessage(null);
      setSubmitState('idle');
      setConfirmedSummary(null);
    }
  }, [context]);

  // Persist user draft cleanly so no input is lost on accidental close or offline drop
  useEffect(() => {
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ guestName, phone, dietaryNotes })
      );
    } catch {
      // Ignore storage quota restrictions
    }
  }, [guestName, phone, dietaryNotes]);

  if (!retained) return null;

  const activeMenu = SEASON_MENUS[retained.season];
  const dateSlots = getSlotsForDate(activeMenu, dateKey);
  const slotOptions: ComboboxOption<string>[] = dateSlots.map((slot) => ({
    value: slot.id,
    label: `${slot.timeCode} · ${slot.label.split(' · ')[0]}`,
    meta: `${slot.availabilityText} · ${formatVnd(slot.priceVnd)}`,
    disabled: slot.tone === 'full' || slot.tone === 'member',
  }));

  const selectedSlot =
    dateSlots.find((s) => s.id === slotId && s.tone !== 'full' && s.tone !== 'member') ??
    dateSlots.find((s) => s.tone === 'open' || s.tone === 'limited') ??
    dateSlots[0];

  const teaPairingVnd = selectedSlot.pairingVnd;
  const fullPairingVnd = selectedSlot.pairingVnd + 400000;
  const pairingOptions: ComboboxOption<PairingKey>[] = [
    { value: 'none', label: 'Không ghép đồ uống', meta: 'Đã gồm nước suối & trà kết vị' },
    { value: 'tea', label: 'Tuần trà bản địa 4 ly', meta: `+${formatVnd(teaPairingVnd)} / khách` },
    { value: 'full', label: 'Trà & Rượu ủ gạo lứt', meta: `+${formatVnd(fullPairingVnd)} / khách` },
  ];

  const isWholeCounter = selectedSlot.id === 'slot-chef';
  const pairingAdd = pairing === 'full' ? fullPairingVnd : pairing === 'tea' ? teaPairingVnd : 0;
  const estimatedTotal = isWholeCounter
    ? selectedSlot.priceVnd + pairingAdd
    : (selectedSlot.priceVnd + pairingAdd) * guests;

  const currentDateMeta = DATE_OPTIONS.find((d) => d.value === dateKey) ?? DATE_OPTIONS[0];

  const handleSubmit = (event?: React.FormEvent) => {
    if (event) event.preventDefault();
    setErrorMessage(null);

    if (guestName.trim().length < 2) {
      setErrorMessage('Vui lòng nhập họ tên thực khách để bếp ghi nhận chỗ.');
      setSubmitState('error');
      window.setTimeout(() => setSubmitState('idle'), 1400);
      return;
    }

    const cleanPhone = phone.replace(/[\s.-]+/g, '');
    if (cleanPhone.length < 9 || !/^\+?\d+$/.test(cleanPhone)) {
      setErrorMessage('Số điện thoại cần tối thiểu 9 chữ số để lễ tân xác nhận.');
      setSubmitState('error');
      window.setTimeout(() => setSubmitState('idle'), 1400);
      return;
    }

    if (!isOnline) {
      setSubmitState('error');
      setErrorMessage('Đang mất kết nối mạng. Bản nháp đặt bàn đã được giữ nguyên, hãy thử lại khi có mạng.');
      window.setTimeout(() => setSubmitState('idle'), 1600);
      return;
    }

    setSubmitState('loading');

    window.setTimeout(() => {
      if (!navigator.onLine) {
        setSubmitState('error');
        setErrorMessage('Mạng vừa gián đoạn. Bản nháp vẫn an toàn — quý khách nhấn thử lại nhé.');
        window.setTimeout(() => setSubmitState('idle'), 1600);
        return;
      }

      const suffix = String(Math.floor(420 + Math.random() * 540));
      const nextCode = `SB-HUE-0${suffix}`;
      const summary: ConfirmedReservationSummary = {
        code: nextCode,
        guestName: guestName.trim(),
        dateLabel: currentDateMeta.shortLabel,
        slotLabel: selectedSlot.timeCode,
        guests,
        seatNumbers: preferredSeats,
        estimatedTotal,
      };
      setSubmitState('success');
      setConfirmedSummary(summary);
      onConfirmed(summary);
    }, 520);
  };

  return (
    <OverlaySurface
      open={Boolean(context)}
      onClose={onClose}
      title={confirmedSummary ? 'Đã tiếp nhận yêu cầu giữ bàn' : 'Đặt bàn tại Sương Bếp'}
      subtitle={`${activeMenu.label} · 14 Lê Lợi, Huế`}
      maxWidthClass="max-w-[600px]"
      footer={
        confirmedSummary ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-muted leading-[1.45]">
              Không thu đặt cọc trước — thanh toán tại quầy sau bữa tối.
            </span>
            <Button variant="primary" size="standard" onClick={onClose}>
              Hoàn tất
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.4]">
                Ước tính ({isWholeCounter ? 'trọn quầy 8 ghế' : `${guests} khách`})
              </span>
              <span className="block font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                {formatVnd(estimatedTotal)}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Button variant="secondary" size="standard" onClick={onClose}>
                Để sau
              </Button>
              <Button
                variant="primary"
                size="standard"
                actionState={submitState}
                trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />}
                className="min-w-[176px]"
                onClick={() => handleSubmit()}
              >
                {submitState === 'loading' ? 'Đang ghi nhận' : 'Xác nhận đặt bàn'}
              </Button>
            </div>
          </div>
        )
      }
    >
      {confirmedSummary ? (
        <div className="space-y-5 py-2">
          <div className="flex items-start gap-3.5 rounded-[8px] border border-hairline bg-paper-canvas p-5">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#8C3D28]/30 bg-[#8C3D28]/10 text-lacquer">
              <Check className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-ink-primary leading-[1.45]">
                Cảm ơn {confirmedSummary.guestName}, chỗ ngồi của quý khách đang được giữ tạm.
              </p>
              <p className="text-sm text-ink-secondary leading-[1.55]">
                Lễ tân Sương Bếp sẽ gọi xác nhận trong 30 phút tới số{' '}
                <span className="font-mono text-ink-primary tabular-nums">{phone}</span>.
              </p>
            </div>
          </div>

          <dl className="divide-y divide-hairline border-y border-hairline text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Mã giữ chỗ</dt>
              <dd>
                <CopyableValue
                  value={confirmedSummary.code}
                  label="mã giữ chỗ"
                  mono
                  className="text-lacquer font-medium"
                />
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Ngày & đợt phục vụ</dt>
              <dd className="font-mono text-ink-primary tabular-nums">
                {confirmedSummary.dateLabel} · {confirmedSummary.slotLabel}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Số khách & vị trí</dt>
              <dd className="font-mono text-ink-primary tabular-nums text-right">
                {confirmedSummary.guests} thực khách
                {confirmedSummary.seatNumbers.length > 0
                  ? ` · Ghế ${confirmedSummary.seatNumbers.map((n) => `0${n}`).join(', ')}`
                  : ' · Quầy gỗ óc chó'}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Ước tính</dt>
              <dd className="font-mono font-medium text-ink-primary tabular-nums">
                {formatVnd(confirmedSummary.estimatedTotal)}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {!isOnline && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-[6px] border border-hairline-strong bg-paper-inset px-3.5 py-3 text-sm text-ink-primary"
            >
              <WifiOff className="h-4 w-4 mt-0.5 shrink-0 text-lacquer" strokeWidth={1.35} aria-hidden="true" />
              <span className="leading-[1.45]">
                Đang mất kết nối mạng. Bạn vẫn điền bình thường — bản nháp được lưu sẵn trên máy để gửi ngay khi có mạng.
              </span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-[6px] border border-[#9A2C1F]/30 bg-[#9A2C1F]/[0.07] px-3.5 py-3 text-sm text-[#9A2C1F]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.35} aria-hidden="true" />
                <span className="leading-[1.45]">{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="shrink-0 min-h-[44px] sm:min-h-0 px-1 inline-flex items-center text-xs font-medium underline underline-offset-2 focus-editorial"
              >
                Thử lại
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="guest-name"
                className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]"
              >
                Họ tên thực khách
              </label>
              <input
                id="guest-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Nguyễn Minh Khuê"
                autoComplete="name"
                className="h-11 sm:h-9 w-full rounded-[6px] border border-hairline-strong bg-paper-canvas px-3 text-base sm:text-sm text-ink-primary placeholder:text-ink-muted/75 focus-editorial"
              />
            </div>

            <div>
              <label
                htmlFor="guest-phone"
                className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]"
              >
                Số điện thoại liên hệ
              </label>
              <input
                id="guest-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0905 418 290"
                autoComplete="tel"
                className="h-11 sm:h-9 w-full rounded-[6px] border border-hairline-strong bg-paper-canvas px-3 font-mono text-base sm:text-sm tabular-nums text-ink-primary placeholder:text-ink-muted/75 focus-editorial"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-6">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Ngày dùng bữa
              </span>
              <Combobox
                value={dateKey}
                onChange={(nextDate) => {
                  setDateKey(nextDate);
                  setPreferredSeats([]);
                }}
                options={DATE_COMBO_OPTIONS}
                ariaLabel="Chọn ngày dùng bữa"
                className="w-full"
              />
            </div>

            <div className="sm:col-span-6">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Đợt phục vụ
              </span>
              <Combobox
                value={selectedSlot.id}
                onChange={(nextSlot) => {
                  setSlotId(nextSlot);
                  setPreferredSeats([]);
                }}
                options={slotOptions}
                ariaLabel="Chọn đợt phục vụ"
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-4">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Số thực khách
              </span>
              <div className="h-11 sm:h-9 inline-flex w-full items-center justify-between rounded-[6px] border border-hairline-strong bg-paper-canvas px-0.5 sm:px-1">
                <button
                  type="button"
                  aria-label="Giảm số khách"
                  disabled={guests <= 1}
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:h-7 sm:w-7 inline-flex items-center justify-center rounded-[4px] text-ink-primary hover:bg-paper-inset disabled:opacity-40 focus-editorial"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
                </button>
                <span className="font-mono text-sm font-medium tabular-nums text-ink-primary">
                  {guests}
                </span>
                <button
                  type="button"
                  aria-label="Tăng số khách"
                  disabled={guests >= 8}
                  onClick={() => setGuests((g) => Math.min(8, g + 1))}
                  className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:h-7 sm:w-7 inline-flex items-center justify-center rounded-[4px] text-ink-primary hover:bg-paper-inset disabled:opacity-40 focus-editorial"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-8">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Ghép tuần trà & rượu ủ
              </span>
              <Combobox
                value={pairing}
                onChange={setPairing}
                options={pairingOptions}
                ariaLabel="Chọn gói ghép đồ uống"
                className="w-full"
              />
            </div>
          </div>

          {preferredSeats.length > 0 && (
            <div className="rounded-[6px] border border-[#8C3D28]/25 bg-[#8C3D28]/[0.06] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-ink-primary leading-[1.45]">
                Ưu tiên vị trí quầy gỗ óc chó:{' '}
                <strong className="font-mono font-medium text-lacquer tabular-nums">
                  Ghế {preferredSeats.map((n) => `0${n}`).join(', ')}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setPreferredSeats([])}
                className="text-ink-muted hover:text-ink-primary underline underline-offset-2 focus-editorial"
              >
                Để bếp sắp xếp
              </button>
            </div>
          )}

          <div>
            <label
              htmlFor="dietary-notes"
              className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]"
            >
              Ghi chú dị ứng hoặc dịp đặc biệt
            </label>
            <textarea
              id="dietary-notes"
              rows={3}
              value={dietaryNotes}
              onChange={(e) => setDietaryNotes(e.target.value)}
              placeholder="Ví dụ: Không dùng hải sản có vỏ, kỷ niệm ngày cưới..."
              className="w-full rounded-[6px] border border-hairline-strong bg-paper-canvas px-3 py-2.5 text-base sm:text-sm text-ink-primary placeholder:text-ink-muted/75 leading-[1.5] focus-editorial resize-none"
            />
          </div>

          <p className="pt-2 border-t border-hairline text-xs text-ink-muted leading-[1.5]">
            Không thu đặt cọc trước. Lễ tân xác nhận trực tiếp qua điện thoại trong 30 phút.
          </p>
        </form>
      )}
    </OverlaySurface>
  );
};
