import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import {
  MASTERING_FORMATS,
  SESSION_PACKAGES,
  type MasteringFormatId,
} from '../data/studioData';
import { Button, type ButtonActionState } from './ui/Button';
import { Combobox, type ComboboxOption } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { PageTransition } from './ui/PageTransition';
import { useRetainedValue } from './ui/useRetainedValue';

export interface BookingContext {
  packageId: string;
  formatId: MasteringFormatId;
  branchId?: 'nashville' | 'london';
  notePrefill?: string;
}

export interface BookingConfirmation {
  code: string;
  packageId: string;
  packageName: string;
}

interface BookingModalProps {
  bookingContext: BookingContext | null;
  isOnline: boolean;
  onClose: () => void;
  onConfirmed?: (confirmation: BookingConfirmation) => void;
}

const PACKAGE_OPTIONS: ComboboxOption<string>[] = SESSION_PACKAGES.map((pkg) => ({
  value: pkg.id,
  label: pkg.name,
  hint: `${pkg.branchLabel} · ${pkg.availabilityLabel}`,
}));

const FORMAT_OPTIONS: ComboboxOption<MasteringFormatId>[] = MASTERING_FORMATS.map(
  (fmt) => ({
    value: fmt.id,
    label: fmt.label,
    hint: fmt.spec,
  }),
);

const ROOM_OPTIONS: ComboboxOption<string>[] = [
  { value: 'nashville-a', label: 'Nashville · Studio A', hint: '1208 16th Ave S, Music Row' },
  { value: 'london-b', label: 'London · Room B', hint: '24 Berwick Street, Soho' },
];

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function BookingModal({
  bookingContext,
  isOnline,
  onClose,
  onConfirmed,
}: BookingModalProps) {
  const retainedContext = useRetainedValue(bookingContext);

  const [packageId, setPackageId] = useState(SESSION_PACKAGES[0].id);
  const [formatId, setFormatId] = useState<MasteringFormatId>('hires-24-96');
  const [roomId, setRoomId] = useState('nashville-a');
  const [artistName, setArtistName] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionState, setActionState] = useState<ButtonActionState>('idle');
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!bookingContext) return;
    setPackageId(bookingContext.packageId);
    setFormatId(bookingContext.formatId);

    const chosenPkg = SESSION_PACKAGES.find((p) => p.id === bookingContext.packageId);
    if (chosenPkg && chosenPkg.branches.length === 1 && chosenPkg.branches[0] === 'nashville') {
      setRoomId('nashville-a');
    } else if (bookingContext.branchId === 'london') {
      setRoomId('london-b');
    } else if (bookingContext.branchId === 'nashville') {
      setRoomId('nashville-a');
    }

    setNotes(bookingContext.notePrefill ?? '');
    setErrorMsg(null);
    setConfirmedCode(null);
    setActionState('idle');
  }, [bookingContext]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (actionState === 'loading') return;

    if (!artistName.trim() || !contact.trim()) {
      setErrorMsg('Please enter your artist or project name and a phone number or email.');
      setActionState('error');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setActionState('idle'), 1500);
      return;
    }

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      setErrorMsg('You are offline — your draft is preserved. Try submitting again once reconnected.');
      setActionState('error');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setActionState('idle'), 1600);
      return;
    }

    setErrorMsg(null);
    setActionState('loading');

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setActionState('success');
      const serial = `KM-${Math.floor(1000 + Math.random() * 8999)}`;
      setConfirmedCode(serial);
      const chosen =
        SESSION_PACKAGES.find((p) => p.id === packageId) ?? SESSION_PACKAGES[0];
      onConfirmed?.({
        code: serial,
        packageId: chosen.id,
        packageName: chosen.name,
      });
    }, 580);
  };

  const activePkg =
    SESSION_PACKAGES.find((p) => p.id === packageId) ?? SESSION_PACKAGES[0];
  const activeRoom = ROOM_OPTIONS.find((r) => r.value === roomId) ?? ROOM_OPTIONS[0];
  const isNashvilleOnly = activePkg.branches.length === 1 && activePkg.branches[0] === 'nashville';

  return (
    <OverlaySurface
      open={Boolean(bookingContext)}
      onClose={onClose}
      title="Book a Studio Session"
      subtitle={
        retainedContext
          ? `${activePkg.name} · Engineer replies within 4 business hours`
          : 'Kestrel Mastering'
      }
      placement="modal-center"
      maxWidthClass="max-w-xl"
      footer={
        confirmedCode ? (
          <div className="flex items-center justify-end gap-2.5">
            <Button variant="primary" size="md" onClick={onClose}>
              Done
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              Estimated rate:{' '}
              <strong className="text-ink-primary font-medium">
                {USD_FORMATTER.format(activePkg.priceUsd)}
              </strong>
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
              <Button variant="ghost" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="studio-booking-form"
                variant="primary"
                size="md"
                actionState={actionState}
                icon={
                  <Send
                    className="w-3.5 h-3.5"
                    strokeWidth={1.5}
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                }
              >
                {actionState === 'success' ? 'Session Requested' : 'Request Session'}
              </Button>
            </div>
          </div>
        )
      }
    >
      {confirmedCode ? (
        <PageTransition key="confirmed" className="space-y-4 py-1">
          <div className="p-4 rounded-[4px] bg-surface-primary border border-tube/40 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-tube-bright">
                Booking Request Received
              </p>
              <CopyableValue
                value={confirmedCode}
                label="session reference code"
                mono
              />
            </div>
            <p className="text-sm leading-[1.6] text-ink-primary">
              Our lead mastering engineer will reach out via{' '}
              <span className="font-mono text-tube-bright">{contact}</span> to confirm your slot and share 24-bit file prep guidelines.
            </p>
          </div>

          <dl className="divide-y divide-[rgba(255,255,255,0.08)] border-t border-b border-[rgba(255,255,255,0.08)] text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-ink-muted">Artist / Project</dt>
              <dd className="text-ink-primary font-medium text-right">{artistName}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-ink-muted">Session</dt>
              <dd className="text-ink-primary text-right">{activePkg.name}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-ink-muted">Studio Room</dt>
              <dd className="text-ink-primary text-right">{activeRoom.label}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-ink-muted">Target Format</dt>
              <dd className="font-mono text-xs text-ink-primary text-right">
                {MASTERING_FORMATS.find((f) => f.id === formatId)?.label}
              </dd>
            </div>
          </dl>
        </PageTransition>
      ) : (
        <PageTransition key="form">
          <form id="studio-booking-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-ink-secondary">
                  Session Package
                </span>
                <Combobox
                  value={packageId}
                  options={PACKAGE_OPTIONS}
                  onChange={(nextId) => {
                    setPackageId(nextId);
                    const pkg = SESSION_PACKAGES.find((p) => p.id === nextId);
                    if (pkg && pkg.branches.length === 1 && pkg.branches[0] === 'nashville') {
                      setRoomId('nashville-a');
                    }
                  }}
                  ariaLabel="Select session package"
                  fullWidth
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-ink-secondary">
                  Target Release Format
                </span>
                <Combobox
                  value={formatId}
                  options={FORMAT_OPTIONS}
                  onChange={setFormatId}
                  ariaLabel="Select target release format"
                  fullWidth
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-ink-secondary">
                Studio Room
              </span>
              <Combobox
                value={roomId}
                options={isNashvilleOnly ? [ROOM_OPTIONS[0]] : ROOM_OPTIONS}
                onChange={setRoomId}
                ariaLabel="Select studio room"
                fullWidth
              />
              {isNashvilleOnly && (
                <p className="text-xs text-ink-muted">
                  This service is performed in-house at our Nashville custom shop.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-artist"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Artist / Project Name
                </label>
                <input
                  id="booking-artist"
                  type="text"
                  value={artistName}
                  onChange={(event) => {
                    setArtistName(event.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="e.g. Clara Bennett Trio"
                  className="w-full h-11 sm:h-9 px-3 rounded-[4px] text-base sm:text-sm leading-[1.4] bg-surface-primary text-ink-primary placeholder:text-ink-muted border border-[rgba(255,255,255,0.12)] focus:outline-none focus:border-tube-bright"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-contact"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Phone or Email
                </label>
                <input
                  id="booking-contact"
                  type="text"
                  value={contact}
                  onChange={(event) => {
                    setContact(event.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="name@domain.com or +1 615..."
                  className="w-full h-11 sm:h-9 px-3 rounded-[4px] text-base sm:text-sm leading-[1.4] bg-surface-primary text-ink-primary placeholder:text-ink-muted border border-[rgba(255,255,255,0.12)] focus:outline-none focus:border-tube-bright"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="booking-notes"
                className="block text-xs font-medium text-ink-secondary"
              >
                Mix notes &amp; reference link (optional)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Track count, target release date, or tonal direction..."
                className="w-full px-3 py-2.5 rounded-[4px] text-base sm:text-sm leading-[1.55] bg-surface-primary text-ink-primary placeholder:text-ink-muted border border-[rgba(255,255,255,0.12)] focus:outline-none focus:border-tube-bright resize-none"
              />
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="text-xs leading-[1.5] text-tube-bright border-l-2 border-tube-bright pl-3 py-1"
              >
                {errorMsg}
              </p>
            )}
          </form>
        </PageTransition>
      )}
    </OverlaySurface>
  );
}
