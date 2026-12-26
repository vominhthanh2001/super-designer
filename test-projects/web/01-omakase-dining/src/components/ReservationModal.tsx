import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Minus, Plus, WifiOff } from 'lucide-react';
import {
  DATE_OPTIONS,
  DateKey,
  SEASON_MENUS,
  SeasonId,
  formatUsd,
  getSlotsForDate,
} from '../data/omakaseData';
import { ConfirmedReservationSummary } from './SeatingLedger';
import { Button, ButtonActionState } from './ui/Button';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { RESERVE_RECEIVER_ID, pulseElement } from './ui/spatialFeedback';
import { useRetainedValue } from './ui/useRetainedValue';

export interface ReservationDraftContext {
  season: SeasonId;
  initialDateKey: DateKey;
  initialSlotId: string;
  preferredSeats: number[];
  highlightedCourseName?: string | null;
}

interface ReservationModalProps {
  context: ReservationDraftContext | null;
  isOnline: boolean;
  onClose: () => void;
  onConfirmed: (summary: ConfirmedReservationSummary) => void;
}

type PairingKey = 'none' | 'tea' | 'full';

const DRAFT_STORAGE_KEY = 'kiri-counter-reservation-draft-v1';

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
  const [highlightedCourseName, setHighlightedCourseName] = useState<string | null>(null);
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
      setHighlightedCourseName(context.highlightedCourseName ?? null);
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
    meta: `${slot.availabilityText} · ${formatUsd(slot.priceUsd)}`,
    disabled: slot.tone === 'full' || slot.tone === 'member',
  }));

  const selectedSlot =
    dateSlots.find((s) => s.id === slotId && s.tone !== 'full' && s.tone !== 'member') ??
    dateSlots.find((s) => s.tone === 'open' || s.tone === 'limited') ??
    dateSlots[0];

  const teaPairingUsd = selectedSlot.pairingUsd;
  const fullPairingUsd = selectedSlot.pairingUsd + 30;
  const pairingOptions: ComboboxOption<PairingKey>[] = [
    { value: 'none', label: 'No beverage pairing', meta: 'Includes spring water & closing tea' },
    { value: 'tea', label: '4-Pour Regional Tea Pairing', meta: `+${formatUsd(teaPairingUsd)} / guest` },
    { value: 'full', label: 'Tea & Sake Reserve Pairing', meta: `+${formatUsd(fullPairingUsd)} / guest` },
  ];

  const isWholeCounter = selectedSlot.id === 'slot-chef';
  const pairingAdd = pairing === 'full' ? fullPairingUsd : pairing === 'tea' ? teaPairingUsd : 0;
  const estimatedTotal = isWholeCounter
    ? selectedSlot.priceUsd + pairingAdd
    : (selectedSlot.priceUsd + pairingAdd) * guests;

  const currentDateMeta = DATE_OPTIONS.find((d) => d.value === dateKey) ?? DATE_OPTIONS[0];

  const handleSubmit = (event?: React.FormEvent) => {
    if (event) event.preventDefault();
    setErrorMessage(null);

    if (guestName.trim().length < 2) {
      setErrorMessage('Please enter a guest name so our host can hold your seat.');
      setSubmitState('error');
      window.setTimeout(() => setSubmitState('idle'), 1400);
      return;
    }

    const cleanPhone = phone.replace(/[\s().-]+/g, '');
    if (cleanPhone.length < 10 || !/^\+?\d+$/.test(cleanPhone)) {
      setErrorMessage('Please enter a 10-digit phone number for host confirmation.');
      setSubmitState('error');
      window.setTimeout(() => setSubmitState('idle'), 1400);
      return;
    }

    if (!isOnline) {
      setSubmitState('error');
      setErrorMessage('You are offline. Your reservation draft is saved locally—please retry once reconnected.');
      window.setTimeout(() => setSubmitState('idle'), 1600);
      return;
    }

    setSubmitState('loading');

    window.setTimeout(() => {
      if (!navigator.onLine) {
        setSubmitState('error');
        setErrorMessage('Connection dropped briefly. Your draft is safe—please try submitting again.');
        window.setTimeout(() => setSubmitState('idle'), 1600);
        return;
      }

      const suffix = String(Math.floor(420 + Math.random() * 540));
      const nextCode = `KC-PDX-0${suffix}`;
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
      pulseElement(document.getElementById(RESERVE_RECEIVER_ID), 'spring');
    }, 520);
  };

  return (
    <OverlaySurface
      open={Boolean(context)}
      onClose={onClose}
      title={confirmedSummary ? 'Reservation request received' : 'Reserve at Kiri Counter'}
      subtitle={`${activeMenu.label} · 418 NW 11th Ave, Portland`}
      maxWidthClass="max-w-[600px]"
      footer={
        confirmedSummary ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-muted leading-[1.45]">
              No deposit required — settle at the counter following dinner.
            </span>
            <Button variant="primary" size="standard" onClick={onClose}>
              Done
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.4]">
                Estimated ({isWholeCounter ? 'full 8-seat counter' : `${guests} ${guests === 1 ? 'guest' : 'guests'}`})
              </span>
              <span className="block font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                {formatUsd(estimatedTotal)}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Button variant="secondary" size="standard" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="standard"
                actionState={submitState}
                trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />}
                className="min-w-[176px]"
                onClick={() => handleSubmit()}
              >
                {submitState === 'loading' ? 'Confirming' : 'Request reservation'}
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
                Thank you, {confirmedSummary.guestName}—your seats are tentatively held.
              </p>
              <p className="text-sm text-ink-secondary leading-[1.55]">
                Our Kiri Counter host will confirm within 30 minutes at{' '}
                <span className="font-mono text-ink-primary tabular-nums">{phone}</span>.
              </p>
            </div>
          </div>

          <dl className="divide-y divide-hairline border-y border-hairline text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Confirmation code</dt>
              <dd>
                <CopyableValue
                  value={confirmedSummary.code}
                  label="confirmation code"
                  mono
                  className="text-lacquer font-medium"
                />
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Evening &amp; seating</dt>
              <dd className="font-mono text-ink-primary tabular-nums">
                {confirmedSummary.dateLabel} · {confirmedSummary.slotLabel}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Party &amp; counter seats</dt>
              <dd className="font-mono text-ink-primary tabular-nums text-right">
                {confirmedSummary.guests} {confirmedSummary.guests === 1 ? 'guest' : 'guests'}
                {confirmedSummary.seatNumbers.length > 0
                  ? ` · Seat ${confirmedSummary.seatNumbers.map((n) => `0${n}`).join(', ')}`
                  : ' · Black Walnut Counter'}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Estimated total</dt>
              <dd className="font-mono font-medium text-ink-primary tabular-nums">
                {formatUsd(confirmedSummary.estimatedTotal)}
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
                Currently offline. You can complete your details—this draft stays saved on your device until you reconnect.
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
                className="shrink-0 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 px-2.5 sm:px-1 inline-flex items-center justify-center text-xs font-medium underline underline-offset-2 focus-editorial"
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="guest-name"
                className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]"
              >
                Guest name
              </label>
              <input
                id="guest-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Claire Takahashi"
                autoComplete="name"
                className="h-11 sm:h-9 w-full rounded-[6px] border border-hairline-strong bg-paper-canvas px-3 text-base sm:text-sm text-ink-primary placeholder:text-ink-muted/75 focus-editorial"
              />
            </div>

            <div>
              <label
                htmlFor="guest-phone"
                className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]"
              >
                Mobile phone
              </label>
              <input
                id="guest-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(503) 482-0194"
                autoComplete="tel"
                className="h-11 sm:h-9 w-full rounded-[6px] border border-hairline-strong bg-paper-canvas px-3 font-mono text-base sm:text-sm tabular-nums text-ink-primary placeholder:text-ink-muted/75 focus-editorial"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-6">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Evening
              </span>
              <Combobox
                value={dateKey}
                onChange={(nextDate) => {
                  setDateKey(nextDate);
                  setPreferredSeats([]);
                }}
                options={DATE_COMBO_OPTIONS}
                ariaLabel="Choose reservation evening"
                className="w-full"
              />
            </div>

            <div className="sm:col-span-6">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Seating
              </span>
              <Combobox
                value={selectedSlot.id}
                onChange={(nextSlot) => {
                  setSlotId(nextSlot);
                  setPreferredSeats([]);
                }}
                options={slotOptions}
                ariaLabel="Choose seating time"
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-4">
              <span className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]">
                Guests
              </span>
              <div className="min-h-[46px] sm:min-h-0 sm:h-9 inline-flex w-full items-center justify-between rounded-[6px] border border-hairline-strong bg-paper-canvas px-0.5 sm:px-1">
                <button
                  type="button"
                  aria-label="Decrease guests"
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
                  aria-label="Increase guests"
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
                Tea &amp; sake pairing
              </span>
              <Combobox
                value={pairing}
                onChange={setPairing}
                options={pairingOptions}
                ariaLabel="Choose beverage pairing"
                className="w-full"
              />
            </div>
          </div>

          {preferredSeats.length > 0 && (
            <div className="rounded-[6px] border border-[#8C3D28]/25 bg-[#8C3D28]/[0.06] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-ink-primary leading-[1.45]">
                Preferred counter {preferredSeats.length === 1 ? 'seat' : 'seats'}:{' '}
                <strong className="font-mono font-medium text-lacquer tabular-nums">
                  Seat {preferredSeats.map((n) => `0${n}`).join(', ')}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setPreferredSeats([])}
                className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center text-ink-muted hover:text-ink-primary underline underline-offset-2 focus-editorial"
              >
                Let chef assign
              </button>
            </div>
          )}

          {highlightedCourseName && (
            <div className="rounded-[6px] border border-hairline bg-paper-canvas px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-ink-secondary leading-[1.45]">
                Noted tasting highlight:{' '}
                <strong className="font-medium text-ink-primary">{highlightedCourseName}</strong>
              </span>
              <button
                type="button"
                onClick={() => setHighlightedCourseName(null)}
                className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center text-ink-muted hover:text-ink-primary underline underline-offset-2 focus-editorial"
              >
                Clear
              </button>
            </div>
          )}

          <div>
            <label
              htmlFor="dietary-notes"
              className="block mb-1.5 text-xs font-medium text-ink-secondary leading-[1.42]"
            >
              Allergies or evening notes
            </label>
            <textarea
              id="dietary-notes"
              rows={3}
              value={dietaryNotes}
              onChange={(e) => setDietaryNotes(e.target.value)}
              placeholder="e.g., Shellfish allergy, seafood-free preference, anniversary evening..."
              className="w-full rounded-[6px] border border-hairline-strong bg-paper-canvas px-3 py-2.5 text-base sm:text-sm text-ink-primary placeholder:text-ink-muted/75 leading-[1.5] focus-editorial resize-none"
            />
          </div>

          <p className="pt-2 border-t border-hairline text-xs text-ink-muted leading-[1.5]">
            No upfront deposit. Our host confirms directly by phone within 30 minutes.
          </p>
        </form>
      )}
    </OverlaySurface>
  );
};
