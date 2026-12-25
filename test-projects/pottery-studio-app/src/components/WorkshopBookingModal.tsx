import { useEffect, useState } from 'react';
import { CheckCircle2, CalendarDays } from 'lucide-react';
import { GLAZE_FAMILIES, type WorkshopSession } from '../data/studioData';
import { formatVnd, makeBookingCode } from '../lib/format';
import { Button, type ActionState } from './ui/Button';
import { Combobox, type ComboboxOption } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';
import type { WorkshopBookingRecord } from './WorkshopSection';

interface WorkshopBookingModalProps {
  session: WorkshopSession | null;
  onClose: () => void;
  onConfirm: (record: WorkshopBookingRecord) => void;
}

const GLAZE_CHOICES: ComboboxOption<string>[] = GLAZE_FAMILIES.map((g) => ({
  value: g.name,
  label: g.name,
  meta: g.temp,
}));

export function WorkshopBookingModal({ session, onClose, onConfirm }: WorkshopBookingModalProps) {
  const displaySession = useRetainedValue(session);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [seats, setSeats] = useState(1);
  const [glazeChoice, setGlazeChoice] = useState(GLAZE_FAMILIES[0].name);
  const [error, setError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<ActionState>('idle');
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      setSeats(1);
      setError(null);
      setSubmitState('idle');
      setConfirmedCode(null);
    }
  }, [session?.id]);

  const open = Boolean(session);
  if (!displaySession) return null;

  const isWaitlist = displaySession.remaining <= 0;
  const maxSeats = isWaitlist ? 4 : Math.max(1, displaySession.remaining);
  const totalFee = displaySession.fee * seats;

  const handleSubmit = () => {
    if (guestName.trim().length < 2) {
      setError('Vui lòng nhập họ tên người tham dự.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^[0-9]{9,11}$/.test(cleanPhone)) {
      setError('Số điện thoại cần có 9–11 chữ số.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Địa chỉ email chưa đúng định dạng.');
      return;
    }
    setError(null);
    setSubmitState('loading');
    window.setTimeout(() => {
      const code = makeBookingCode(isWaitlist ? 'WL' : 'WS');
      const record: WorkshopBookingRecord = {
        bookingCode: code,
        sessionId: displaySession.id,
        sessionTitle: displaySession.title,
        dateLabel: displaySession.dateLabel,
        timeRange: displaySession.timeRange,
        guestName: guestName.trim(),
        phone: cleanPhone,
        seats,
        glazeChoice,
        totalFee,
        isWaitlist,
      };
      onConfirm(record);
      setConfirmedCode(code);
      setSubmitState('success');
      setGuestName('');
      setPhone('');
      setEmail('');
    }, 380);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      maxWidthClass="max-w-[540px]"
      title={isWaitlist ? 'Đăng ký danh sách chờ' : 'Giữ chỗ workshop'}
      subtitle={`${displaySession.dayLabel}, ${displaySession.dateLabel} · ${displaySession.timeRange}`}
      footer={
        confirmedCode ? (
          <Button variant="primary" className="w-full" onClick={onClose}>
            Đóng
          </Button>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm">
              <span className="text-ink-muted">{isWaitlist ? 'Dự kiến: ' : 'Tạm tính: '}</span>
              <span className="font-mono text-base font-semibold text-ink tabular-nums">
                {formatVnd(totalFee)}
              </span>
            </div>
            <Button
              variant="primary"
              actionState={submitState}
              icon={<CalendarDays className="w-4 h-4" aria-hidden="true" />}
              onClick={handleSubmit}
              className="w-full sm:w-auto sm:min-w-[180px]"
            >
              {isWaitlist ? 'Vào danh sách chờ' : 'Xác nhận giữ chỗ'}
            </Button>
          </div>
        )
      }
    >
      {confirmedCode ? (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-kiln-soft text-kiln">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <h4 className="font-display text-2xl font-medium text-ink">
            {isWaitlist ? 'Đã ghi nhận danh sách chờ' : 'Hẹn gặp bạn ở xưởng gốm'}
          </h4>
          <p className="text-sm text-ink-secondary max-w-[38ch] mx-auto leading-[1.6]">
            {isWaitlist
              ? 'Nếu có khách hủy chỗ, xưởng sẽ ưu tiên gọi báo bạn trước 24 giờ.'
              : `Xưởng đã giữ ${seats} ghế cho buổi ${displaySession.title}. Bạn thanh toán trực tiếp tại tiệm khi đến lớp.`}
          </p>
          <div className="inline-flex items-center gap-2 rounded-control border border-line-strong bg-band px-4 py-2.5 text-sm">
            <span className="text-ink-muted">Mã phiếu:</span>
            <CopyableValue value={confirmedCode} label="mã phiếu giữ chỗ" mono className="font-medium text-ink" />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-control border border-line bg-band/55 px-4 py-3 text-sm">
            <p className="font-medium text-ink">{displaySession.title}</p>
            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
              {displaySession.instructor} ·{' '}
              {isWaitlist
                ? 'Hiện đã đủ học viên'
                : `Còn ${displaySession.remaining}/${displaySession.capacity} chỗ trống`}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ws-name" className="block text-xs font-medium text-ink-secondary mb-1">
                Họ và tên *
              </label>
              <input
                id="ws-name"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  setError(null);
                }}
                placeholder="Nguyễn Hải Yến"
                className="h-11 sm:h-9 w-full rounded-control border border-line-strong bg-canvas px-3 text-base sm:text-sm text-ink focus:outline-none focus:border-kiln focus:ring-2 focus:ring-kiln/20"
              />
            </div>
            <div>
              <label htmlFor="ws-phone" className="block text-xs font-medium text-ink-secondary mb-1">
                Số điện thoại *
              </label>
              <input
                id="ws-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setError(null);
                }}
                placeholder="0908 412 735"
                className="h-11 sm:h-9 w-full rounded-control border border-line-strong bg-canvas px-3 text-base sm:text-sm text-ink focus:outline-none focus:border-kiln focus:ring-2 focus:ring-kiln/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ws-email" className="block text-xs font-medium text-ink-secondary mb-1">
                Email (không bắt buộc)
              </label>
              <input
                id="ws-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="tenban@email.com"
                className="h-11 sm:h-9 w-full rounded-control border border-line-strong bg-canvas px-3 text-base sm:text-sm text-ink focus:outline-none focus:border-kiln focus:ring-2 focus:ring-kiln/20"
              />
            </div>
            <div>
              <span className="block text-xs font-medium text-ink-secondary mb-1">
                Dòng men dự kiến tráng
              </span>
              <Combobox
                value={glazeChoice}
                onChange={setGlazeChoice}
                options={GLAZE_CHOICES}
                label="Chọn dòng men dự kiến"
                className="w-full"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-control border border-line bg-canvas px-3.5 py-2.5">
            <div>
              <p className="text-xs font-medium text-ink">Số người tham dự</p>
              <p className="text-[11px] text-ink-muted tabular-nums">
                Tối đa {maxSeats} chỗ cho lượt đăng ký này
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4].map((n) => {
                const disabled = n > maxSeats;
                const active = seats === n;
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSeats(n)}
                    className={`h-10 w-10 sm:h-8 sm:w-8 rounded-control border font-mono text-sm tabular-nums transition-colors touch-manipulation ${
                      active
                        ? 'border-kiln bg-kiln text-white'
                        : 'border-line-strong bg-surface text-ink hover:bg-band disabled:opacity-35'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="text-xs font-medium text-bad">{error}</p>}
        </div>
      )}
    </OverlaySurface>
  );
}
