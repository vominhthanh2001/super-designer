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
  branchId?: 'danang' | 'hanoi';
  notePrefill?: string;
}

interface BookingModalProps {
  bookingContext: BookingContext | null;
  isOnline: boolean;
  onClose: () => void;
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
  { value: 'danang-r02', label: 'Đà Nẵng · Phòng R-02', hint: '48 Bạch Đằng, Hải Châu' },
  { value: 'hanoi-b', label: 'Hà Nội · Phòng B', hint: '19 Tràng Thi, Hoàn Kiếm' },
];

export function BookingModal({ bookingContext, isOnline, onClose }: BookingModalProps) {
  const retainedContext = useRetainedValue(bookingContext);

  const [packageId, setPackageId] = useState(SESSION_PACKAGES[0].id);
  const [formatId, setFormatId] = useState<MasteringFormatId>('hires-24-96');
  const [roomId, setRoomId] = useState('danang-r02');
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
    if (chosenPkg && chosenPkg.branches.length === 1 && chosenPkg.branches[0] === 'danang') {
      setRoomId('danang-r02');
    } else if (bookingContext.branchId === 'hanoi') {
      setRoomId('hanoi-b');
    } else if (bookingContext.branchId === 'danang') {
      setRoomId('danang-r02');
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
      setErrorMsg('Hãy điền tên nghệ sĩ và số điện thoại hoặc email để kỹ sư liên hệ lại.');
      setActionState('error');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setActionState('idle'), 1500);
      return;
    }

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      setErrorMsg('Đang mất mạng — nội dung bạn điền vẫn được giữ nguyên, hãy thử gửi lại khi có mạng.');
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
      const serial = `VAL-${Math.floor(1000 + Math.random() * 8999)}`;
      setConfirmedCode(serial);
    }, 580);
  };

  const activePkg =
    SESSION_PACKAGES.find((p) => p.id === packageId) ?? SESSION_PACKAGES[0];
  const activeRoom = ROOM_OPTIONS.find((r) => r.value === roomId) ?? ROOM_OPTIONS[0];
  const isDanangOnly = activePkg.branches.length === 1 && activePkg.branches[0] === 'danang';

  return (
    <OverlaySurface
      open={Boolean(bookingContext)}
      onClose={onClose}
      title="Đặt lịch thu âm & Mastering"
      subtitle={
        retainedContext
          ? `${activePkg.name} · Kỹ sư phản hồi trong 4 giờ làm việc`
          : 'Vang Âm Lab'
      }
      placement="modal-center"
      maxWidthClass="max-w-xl"
      footer={
        confirmedCode ? (
          <div className="flex items-center justify-end gap-2.5">
            <Button variant="primary" size="md" onClick={onClose}>
              Hoàn tất
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              Chi phí dự kiến:{' '}
              <strong className="text-ink-primary font-medium">
                {new Intl.NumberFormat('vi-VN').format(activePkg.priceVnd)} ₫
              </strong>
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
              <Button variant="ghost" size="md" onClick={onClose}>
                Huỷ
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
                {actionState === 'success' ? 'Đã ghi nhận lịch' : 'Gửi yêu cầu đặt lịch'}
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
                Đã tiếp nhận yêu cầu đặt phiên
              </p>
              <CopyableValue
                value={confirmedCode}
                label="mã xác nhận phiên"
                mono
              />
            </div>
            <p className="text-sm leading-[1.6] text-ink-primary">
              Kỹ sư trưởng phòng thu sẽ liên hệ qua{' '}
              <span className="font-mono text-tube-bright">{contact}</span> để chốt khung giờ và gửi hướng dẫn chuẩn bị tệp bản phối 24-bit.
            </p>
          </div>

          <dl className="divide-y divide-[rgba(255,255,255,0.08)] border-t border-b border-[rgba(255,255,255,0.08)] text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-ink-muted">Nghệ sĩ / Dự án</dt>
              <dd className="text-ink-primary font-medium text-right">{artistName}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-ink-muted">Hạng mục</dt>
              <dd className="text-ink-primary text-right">{activePkg.name}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-ink-muted">Phòng thu thực hiện</dt>
              <dd className="text-ink-primary text-right">{activeRoom.label}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-ink-muted">Định dạng mục tiêu</dt>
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
                  Hạng mục dịch vụ
                </span>
                <Combobox
                  value={packageId}
                  options={PACKAGE_OPTIONS}
                  onChange={(nextId) => {
                    setPackageId(nextId);
                    const pkg = SESSION_PACKAGES.find((p) => p.id === nextId);
                    if (pkg && pkg.branches.length === 1 && pkg.branches[0] === 'danang') {
                      setRoomId('danang-r02');
                    }
                  }}
                  ariaLabel="Chọn hạng mục dịch vụ"
                  fullWidth
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-ink-secondary">
                  Định dạng phát hành
                </span>
                <Combobox
                  value={formatId}
                  options={FORMAT_OPTIONS}
                  onChange={setFormatId}
                  ariaLabel="Chọn định dạng phát hành"
                  fullWidth
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-ink-secondary">
                Cơ sở phòng nghe
              </span>
              <Combobox
                value={roomId}
                options={isDanangOnly ? [ROOM_OPTIONS[0]] : ROOM_OPTIONS}
                onChange={setRoomId}
                ariaLabel="Chọn cơ sở phòng nghe"
                fullWidth
              />
              {isDanangOnly && (
                <p className="text-xs text-ink-muted">
                  Hạng mục này thực hiện trực tiếp tại xưởng Đà Nẵng.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-artist"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Tên nghệ sĩ / Ban nhạc
                </label>
                <input
                  id="booking-artist"
                  type="text"
                  value={artistName}
                  onChange={(event) => {
                    setArtistName(event.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="VD: Nguyễn Minh Quân"
                  className="w-full h-11 sm:h-9 px-3 rounded-[4px] text-base sm:text-sm leading-[1.4] bg-surface-primary text-ink-primary placeholder:text-ink-muted border border-[rgba(255,255,255,0.12)] focus:outline-none focus:border-tube-bright"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-contact"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Điện thoại hoặc Email
                </label>
                <input
                  id="booking-contact"
                  type="text"
                  value={contact}
                  onChange={(event) => {
                    setContact(event.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="0905 xxx xxx hoặc email"
                  className="w-full h-11 sm:h-9 px-3 rounded-[4px] text-base sm:text-sm leading-[1.4] bg-surface-primary text-ink-primary placeholder:text-ink-muted border border-[rgba(255,255,255,0.12)] focus:outline-none focus:border-tube-bright"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="booking-notes"
                className="block text-xs font-medium text-ink-secondary"
              >
                Ghi chú dòng nhạc &amp; liên kết bản phối (tuỳ chọn)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Số lượng bài, ngày dự kiến phát hành hoặc chất âm mong muốn..."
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
