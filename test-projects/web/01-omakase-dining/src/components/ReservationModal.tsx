import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Minus, Plus, WifiOff } from 'lucide-react';
import { SeasonId, SEASON_MENUS, formatVnd } from '../data/omakaseData';
import { Button, ButtonActionState } from './ui/Button';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

export interface ReservationDraftContext {
  season: SeasonId;
  initialSlotId: string;
}

interface ReservationModalProps {
  context: ReservationDraftContext | null;
  onClose: () => void;
  onConfirmed: (referenceCode: string) => void;
}

type PairingKey = 'none' | 'tea' | 'full';

export const ReservationModal: React.FC<ReservationModalProps> = ({
  context,
  onClose,
  onConfirmed,
}) => {
  const retained = useRetainedValue(context);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(2);
  const [slotId, setSlotId] = useState('slot-1800');
  const [pairing, setPairing] = useState<PairingKey>('tea');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [simulateOffline, setSimulateOffline] = useState(false);

  const [submitState, setSubmitState] = useState<ButtonActionState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  useEffect(() => {
    if (context) {
      setSlotId(context.initialSlotId || 'slot-1800');
      setErrorMessage(null);
      setSubmitState('idle');
      setConfirmedCode(null);
    }
  }, [context]);

  if (!retained) return null;

  const activeMenu = SEASON_MENUS[retained.season];
  const slotOptions: ComboboxOption<string>[] = activeMenu.seatingSlots.map((slot) => ({
    value: slot.id,
    label: `${slot.timeCode} · ${slot.label.split(' · ')[0]}`,
    meta: `${slot.availabilityText} · ${formatVnd(slot.priceVnd)}`,
    disabled: slot.tone === 'full' || slot.tone === 'member',
  }));

  const selectedSlot =
    activeMenu.seatingSlots.find((s) => s.id === slotId) ?? activeMenu.seatingSlots[0];
  const teaPairingVnd = selectedSlot.pairingVnd;
  const fullPairingVnd = selectedSlot.pairingVnd + 400000;
  const pairingOptions: ComboboxOption<PairingKey>[] = [
    { value: 'none', label: 'Không ghép đồ uống', meta: 'Gồm nước suối & trà kết vị' },
    { value: 'tea', label: 'Tuần trà bản địa 4 ly', meta: `+${formatVnd(teaPairingVnd)} / khách` },
    { value: 'full', label: 'Trà & Rượu ủ gạo lứt', meta: `+${formatVnd(fullPairingVnd)} / khách` },
  ];
  const pairingAdd = pairing === 'full' ? fullPairingVnd : pairing === 'tea' ? teaPairingVnd : 0;
  const estimatedTotal = (selectedSlot.priceVnd + pairingAdd) * guests;

  const handleSubmit = (event?: React.FormEvent) => {
    if (event) event.preventDefault();
    setErrorMessage(null);

    if (guestName.trim().length < 2) {
      setErrorMessage('Vui lòng nhập họ tên thực khách để bếp ghi nhận chỗ.');
      setSubmitState('error');
      window.setTimeout(() => setSubmitState('idle'), 1400);
      return;
    }

    const cleanPhone = phone.replace(/\s+/g, '');
    if (cleanPhone.length < 9) {
      setErrorMessage('Số điện thoại chưa đủ 9 chữ số. Vui lòng kiểm tra lại.');
      setSubmitState('error');
      window.setTimeout(() => setSubmitState('idle'), 1400);
      return;
    }

    setSubmitState('loading');

    window.setTimeout(() => {
      if (simulateOffline || !navigator.onLine) {
        setSubmitState('error');
        setErrorMessage('Mất kết nối tới sổ đặt bàn. Bản nháp đã được giữ nguyên, hãy thử lại.');
        window.setTimeout(() => setSubmitState('idle'), 1600);
        return;
      }

      const suffix = String(Math.floor(420 + Math.random() * 540));
      const nextCode = `SB-HUE-0${suffix}`;
      setSubmitState('success');
      setConfirmedCode(nextCode);
      onConfirmed(nextCode);
    }, 560);
  };

  return (
    <OverlaySurface
      open={Boolean(context)}
      onClose={onClose}
      title={confirmedCode ? 'Đã tiếp nhận yêu cầu giữ bàn' : 'Đặt bàn tại Sương Bếp'}
      subtitle={`${activeMenu.label} · 14 Lê Lợi, Huế`}
      maxWidthClass="max-w-[600px]"
      footer={
        confirmedCode ? (
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              Mã tham chiếu đã cập nhật ở cuối trang
            </span>
            <Button variant="primary" size="standard" onClick={onClose}>
              Hoàn tất
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.4]">
                Ước tính ({guests} khách)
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
      {confirmedCode ? (
        <div className="space-y-5 py-2">
          <div className="flex items-start gap-3.5 rounded-[8px] border border-hairline bg-paper-canvas p-5">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#8C3D28]/30 bg-[#8C3D28]/10 text-lacquer">
              <Check className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-ink-primary leading-[1.45]">
                Cảm ơn {guestName.trim()}, chỗ ngồi của quý khách đang được giữ tạm.
              </p>
              <p className="text-sm text-ink-secondary leading-[1.55]">
                Lễ tân Sương Bếp sẽ gọi xác nhận trong 30 phút tới số{' '}
                <span className="font-mono text-ink-primary tabular-nums">{phone}</span>.
              </p>
            </div>
          </div>

          <dl className="divide-y divide-hairline border-y border-hairline text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Mã tham chiếu</dt>
              <dd className="font-mono font-medium text-lacquer tabular-nums">{confirmedCode}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Đợt phục vụ</dt>
              <dd className="font-mono text-ink-primary tabular-nums">{selectedSlot.timeCode}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Số khách</dt>
              <dd className="font-mono text-ink-primary tabular-nums">{guests} thực khách</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Ước tính</dt>
              <dd className="font-mono font-medium text-ink-primary tabular-nums">
                {formatVnd(estimatedTotal)}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-[6px] border border-[#9A2C1F]/30 bg-[#9A2C1F]/[0.07] px-3.5 py-3 text-sm text-[#9A2C1F]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.35} aria-hidden="true" />
                <span className="leading-[1.45]">{errorMessage}</span>
              </div>
              {simulateOffline && (
                <button
                  type="button"
                  onClick={() => {
                    setSimulateOffline(false);
                    setErrorMessage(null);
                  }}
                  className="shrink-0 min-h-[44px] sm:min-h-0 px-1 inline-flex items-center text-xs font-medium underline underline-offset-2 focus-editorial"
                >
                  Thử lại
                </button>
              )}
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
                placeholder="Nguyễn Bảo Trân"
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
            <div className="sm:col-span-8">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Đợt phục vụ
              </span>
              <Combobox
                value={slotId}
                onChange={setSlotId}
                options={slotOptions}
                ariaLabel="Chọn đợt phục vụ"
                className="w-full"
              />
            </div>

            <div className="sm:col-span-4">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Số thực khách
              </span>
              <div className="h-11 sm:h-9 inline-flex w-full items-center justify-between rounded-[6px] border border-hairline-strong bg-paper-canvas px-1">
                <button
                  type="button"
                  aria-label="Giảm số khách"
                  disabled={guests <= 1}
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  className="h-9 w-9 sm:h-7 sm:w-7 inline-flex items-center justify-center rounded-[4px] text-ink-primary hover:bg-paper-inset disabled:opacity-40 focus-editorial"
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
                  className="h-9 w-9 sm:h-7 sm:w-7 inline-flex items-center justify-center rounded-[4px] text-ink-primary hover:bg-paper-inset disabled:opacity-40 focus-editorial"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div>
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
              placeholder="Ví dụ: Không dùng động vật có vỏ, ít ngọt..."
              className="w-full rounded-[6px] border border-hairline-strong bg-paper-canvas px-3 py-2.5 text-base sm:text-sm text-ink-primary placeholder:text-ink-muted/75 leading-[1.5] focus-editorial resize-none"
            />
          </div>

          <div className="pt-2 border-t border-hairline flex items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer select-none min-h-[44px] sm:min-h-[32px]">
              <input
                type="checkbox"
                checked={simulateOffline}
                onChange={(e) => {
                  setSimulateOffline(e.target.checked);
                  if (!e.target.checked) setErrorMessage(null);
                }}
                className="h-4 w-4 rounded border-hairline-strong accent-[#8C3D28]"
              />
              <WifiOff className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
              <span>Kiểm tra trạng thái ngoại tuyến</span>
            </label>
            <span className="text-xs text-ink-muted">Không thu cọc trước</span>
          </div>
        </form>
      )}
    </OverlaySurface>
  );
};
