import React, { useState } from 'react';
import {
  ArrowRight,
  Fingerprint,
  Lock,
  Plane,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Ticket,
  TrainFront,
  TramFront,
  WifiOff,
} from 'lucide-react';
import { TransitMode, TransitPass, WalletNetworkState } from '../data/transitData';
import { Button, ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';

interface JourneyTabProps {
  pass: TransitPass | null;
  networkState: WalletNetworkState;
  biometricLocked: boolean;
  onUnlockBiometric: () => void;
  onOpenQr: (pass: TransitPass) => void;
  onOpenAddBooking: () => void;
  onRetrySync: () => void;
}

function ModeGlyph({ mode, className = 'w-4 h-4' }: { mode: TransitMode; className?: string }) {
  if (mode === 'flight') return <Plane className={className} strokeWidth={1.45} aria-hidden="true" />;
  if (mode === 'metro') return <TramFront className={className} strokeWidth={1.45} aria-hidden="true" />;
  return <TrainFront className={className} strokeWidth={1.45} aria-hidden="true" />;
}

export const JourneyTab: React.FC<JourneyTabProps> = ({
  pass,
  networkState,
  biometricLocked,
  onUnlockBiometric,
  onOpenQr,
  onOpenAddBooking,
  onRetrySync,
}) => {
  const [retryState, setRetryState] = useState<ButtonActionState>('idle');
  const [unlockStage, setUnlockStage] = useState<'idle' | 'scanning' | 'pin'>('idle');
  const [pinCode, setPinCode] = useState('');
  const [pinError, setPinError] = useState('');

  const handleRetryGate = () => {
    if (retryState === 'loading') return;
    setRetryState('loading');
    window.setTimeout(() => {
      if (networkState === 'offline') {
        setRetryState('error');
        window.setTimeout(() => setRetryState('idle'), 1500);
      } else {
        onRetrySync();
        setRetryState('success');
        window.setTimeout(() => setRetryState('idle'), 1200);
      }
    }, 580);
  };

  const handleBiometricScan = () => {
    if (unlockStage === 'scanning') return;
    setUnlockStage('scanning');
    window.setTimeout(() => {
      setUnlockStage('idle');
      onUnlockBiometric();
    }, 950);
  };

  const handlePinUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode.trim() === '2468') {
      setPinCode('');
      setPinError('');
      setUnlockStage('idle');
      onUnlockBiometric();
    } else {
      setPinError('Mã PIN mặc định là 2468.');
    }
  };

  // STATE 2: LOADING (Geometry-matched GPU translateX shimmer skeleton)
  if (networkState === 'loading') {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Đang cập nhật cổng và hành trình">
        <div className="graphite-pass rounded-[18px] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-4 w-36 rounded-[6px] skeleton-shimmer-dark" />
            <div className="h-6 w-24 rounded-full skeleton-shimmer-dark" />
          </div>
          <div className="flex items-center justify-between gap-3 py-1">
            <div className="space-y-2">
              <div className="h-8 w-16 rounded-[6px] skeleton-shimmer-dark" />
              <div className="h-3.5 w-24 rounded-[4px] skeleton-shimmer-dark" />
            </div>
            <div className="h-5 w-16 rounded-[6px] skeleton-shimmer-dark" />
            <div className="space-y-2 flex flex-col items-end">
              <div className="h-8 w-16 rounded-[6px] skeleton-shimmer-dark" />
              <div className="h-3.5 w-24 rounded-[4px] skeleton-shimmer-dark" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
            <div className="h-12 rounded-[8px] skeleton-shimmer-dark" />
            <div className="h-12 rounded-[8px] skeleton-shimmer-dark" />
            <div className="h-12 rounded-[8px] skeleton-shimmer-dark" />
          </div>
          <div className="h-11 w-full rounded-[10px] skeleton-shimmer-dark" />
        </div>

        <div className="rounded-[14px] border border-line bg-card p-4 space-y-3">
          <div className="h-4 w-40 rounded-[5px] skeleton-shimmer" />
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-3 py-1">
              <div className="h-4 w-12 rounded-[4px] skeleton-shimmer shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-4 w-3/4 rounded-[4px] skeleton-shimmer" />
                <div className="h-3 w-1/2 rounded-[4px] skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // STATE 3: EMPTY (Zero active passes + clear reset/add CTA)
  if (networkState === 'empty' || !pass) {
    return (
      <div className="page-settle pt-4">
        <div className="rounded-[18px] border border-line-strong bg-card p-6 text-center space-y-4 shadow-card">
          <div className="mx-auto w-12 h-12 rounded-[12px] bg-subtle border border-line flex items-center justify-center text-ink">
            <Ticket className="w-6 h-6" strokeWidth={1.45} aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-[16px] font-bold text-ink leading-[1.35]">
              Chưa có vé hành trình nào
            </h2>
            <p className="text-[13.5px] text-ink-muted leading-[1.5]">
              Thêm mã đặt chỗ máy bay, Metro Tuyến 1 hoặc tàu Thống Nhất để dùng ngoại tuyến.
            </p>
          </div>
          <Button
            variant="accent"
            fullWidth
            icon={<Plus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />}
            onClick={onOpenAddBooking}
          >
            Thêm mã đặt chỗ
          </Button>
        </div>
      </div>
    );
  }

  // STATE 5: PERMISSION / BIOMETRIC LOCKED
  if (biometricLocked) {
    return (
      <div className="page-settle space-y-3.5">
        <div className="graphite-pass rounded-[18px] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[12px] font-mono uppercase tracking-[0.06em] text-accent-bright leading-[1.4]">
              <Lock className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
              Đã khóa sinh trắc học
            </span>
            <span className="font-mono text-[12px] text-graphite-muted tabular-nums">
              {pass.routeCode}
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-[17px] font-bold text-graphite-ink leading-[1.35]">
              Thẻ lên tàu {pass.originCode} → {pass.destCode} đang ẩn
            </h2>
            <p className="text-[13px] text-graphite-muted leading-[1.5]">
              Xác thực sinh trắc hoặc mã PIN để hiển thị mã QR qua cửa và mã đặt chỗ.
            </p>
          </div>

          <div className="graphite-pass-elev rounded-[12px] p-3.5 flex items-center justify-between text-[12.5px]">
            <span className="text-graphite-muted">Mã đặt chỗ · Cửa</span>
            <span className="font-mono font-semibold tracking-[0.14em] text-graphite-ink">
              •••••• · •••
            </span>
          </div>

          {unlockStage === 'pin' ? (
            <form onSubmit={handlePinUnlock} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinCode}
                  onChange={(e) => {
                    setPinCode(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  placeholder="Nhập PIN 4 số (2468)"
                  aria-label="Mã PIN mở khóa ví vé"
                  className="flex-1 h-11 min-h-[44px] px-3 rounded-[10px] bg-[#1C2028] border border-white/15 text-base font-mono tracking-[0.2em] text-graphite-ink placeholder:text-graphite-muted/70 focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <Button type="submit" variant="accent">
                  Mở
                </Button>
              </div>
              {pinError && (
                <p className="text-[12px] text-accent-bright leading-[1.4]">{pinError}</p>
              )}
              <Button
                variant="ghost"
                fullWidth
                className="text-graphite-muted hover:text-graphite-ink hover:bg-white/5"
                onClick={() => setUnlockStage('idle')}
              >
                Quay lại Face ID / Vân tay
              </Button>
            </form>
          ) : (
            <div className="space-y-2">
              <Button
                variant="accent"
                fullWidth
                icon={<Fingerprint className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />}
                actionState={unlockStage === 'scanning' ? 'loading' : 'idle'}
                loadingLabel="Đang quét sinh trắc..."
                onClick={handleBiometricScan}
              >
                Mở khóa bằng Sinh trắc
              </Button>
              <Button
                variant="ghost"
                fullWidth
                className="text-graphite-muted hover:text-graphite-ink hover:bg-white/5"
                onClick={() => setUnlockStage('pin')}
              >
                Dùng mã PIN dự phòng
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // STATE 1 & 4: POPULATED + OFFLINE (AIRPLANE MODE RETAINS FULL READABLE PASS)
  const isOffline = networkState === 'offline';

  return (
    <div className="space-y-4">
      {/* STATE 4: Explicit Offline Banner (<= 15 words, pass stays 100% readable) */}
      {isOffline && (
        <div
          role="status"
          className="page-settle rounded-[12px] border border-accent/40 bg-accent-soft px-3.5 py-2.5 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <WifiOff className="w-4 h-4 text-accent-ink shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-ink leading-[1.4]">
                Chế độ máy bay · Dùng vé lưu sẵn
              </p>
              <p className="text-[11.5px] text-ink-secondary leading-[1.4] truncate">
                {pass.cachedAt}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            aria-label="Thử kết nối lại"
            icon={<RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />}
            actionState={retryState}
            onClick={handleRetryGate}
            className="shrink-0 px-2.5 text-[12.5px]"
          >
            Thử lại
          </Button>
        </div>
      )}

      {/* SIGNATURE MATTE-GRAPHITE HERO BOARDING PASS */}
      <section
        aria-label={`Thẻ lên tàu ${pass.routeCode}`}
        className="graphite-pass rounded-[18px] p-4 relative overflow-hidden"
      >
          {/* Top bar: carrier, route code & calibrated status pill */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-accent-bright shrink-0">
                <ModeGlyph mode={pass.mode} className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-graphite-ink leading-[1.35] truncate">
                  {pass.operator}
                </div>
                <div className="font-mono text-[11px] text-graphite-muted leading-[1.35] tabular-nums">
                  {pass.routeCode} · {pass.dateLabel}
                </div>
              </div>
            </div>

            <span
              className={[
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold leading-[1.4] shrink-0',
                isOffline
                  ? 'bg-white/10 text-graphite-ink'
                  : pass.statusTone === 'ok'
                  ? 'bg-[#1C7C54]/25 text-[#A4E8C7]'
                  : 'bg-accent/20 text-accent-bright',
              ].join(' ')}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor: isOffline
                    ? '#E59A45'
                    : pass.statusTone === 'ok'
                    ? '#4FD19B'
                    : '#E59A45',
                }}
                aria-hidden="true"
              />
              <span>{isOffline ? 'Bản lưu máy' : pass.statusText}</span>
            </span>
          </div>

          {/* Primary Route Axis: SGN ── 02g 10p ── HAN */}
          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="min-w-0">
              <div className="font-display text-[32px] font-bold tracking-[-0.025em] text-graphite-ink leading-[1.16] tabular-nums">
                {pass.originCode}
              </div>
              <div className="text-[12px] text-graphite-muted leading-[1.4] truncate mt-0.5">
                {pass.originName}
              </div>
              <div className="font-mono text-[12px] font-medium text-graphite-ink tabular-nums leading-[1.4] mt-0.5">
                {pass.departureTime}
              </div>
            </div>

            <div className="flex flex-col items-center px-1">
              <span className="font-mono text-[11.5px] font-semibold text-accent-bright tabular-nums leading-[1.4]">
                {pass.durationLabel}
              </span>
              <div className="mt-1 flex items-center gap-1 text-graphite-muted">
                <span className="w-6 border-t border-dashed border-white/30" />
                <ArrowRight className="w-3.5 h-3.5 text-accent-bright" strokeWidth={1.6} aria-hidden="true" />
                <span className="w-6 border-t border-dashed border-white/30" />
              </div>
              <span className="font-mono text-[11px] text-graphite-muted uppercase tracking-[0.06em] mt-1 leading-[1.35]">
                {pass.mode === 'flight' ? 'Bay thẳng' : pass.mode === 'metro' ? 'Tuyến 1' : 'Thống Nhất'}
              </span>
            </div>

            <div className="min-w-0 text-right">
              <div className="font-display text-[32px] font-bold tracking-[-0.025em] text-graphite-ink leading-[1.16] tabular-nums">
                {pass.destCode}
              </div>
              <div className="text-[12px] text-graphite-muted leading-[1.4] truncate mt-0.5">
                {pass.destName}
              </div>
              <div className="font-mono text-[12px] font-medium text-graphite-ink tabular-nums leading-[1.4] mt-0.5">
                {pass.arrivalTime}
              </div>
            </div>
          </div>

          {/* 3-Column Gate / Seat / Boarding Telemetry */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="graphite-pass-elev rounded-[10px] px-2.5 py-2">
              <div className="text-[11px] uppercase tracking-[0.04em] text-graphite-muted leading-[1.4]">
                {pass.gateTitle}
              </div>
              <div className="font-mono text-[17px] font-bold text-accent-bright tabular-nums leading-[1.35]">
                {pass.gateLabel}
              </div>
            </div>
            <div className="graphite-pass-elev rounded-[10px] px-2.5 py-2">
              <div className="text-[11px] uppercase tracking-[0.04em] text-graphite-muted leading-[1.4]">
                {pass.seatTitle}
              </div>
              <div className="font-mono text-[17px] font-bold text-graphite-ink tabular-nums leading-[1.35]">
                {pass.seatLabel}
              </div>
            </div>
            <div className="graphite-pass-elev rounded-[10px] px-2.5 py-2">
              <div className="text-[11px] uppercase tracking-[0.04em] text-graphite-muted leading-[1.4]">
                {pass.boardingTitle}
              </div>
              <div className="font-mono text-[17px] font-bold text-graphite-ink tabular-nums leading-[1.35]">
                {pass.boardingTime}
              </div>
            </div>
          </div>

          {/* Authentic Ticket Perforation Seam */}
          <div className="ticket-perforation my-4">
            <span className="ticket-notch-left" aria-hidden="true" />
            <span className="ticket-notch-right" aria-hidden="true" />
          </div>

          {/* Passenger & Copyable PNR */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-[0.05em] text-graphite-muted leading-[1.4]">
                Hành khách · Hạng vé
              </div>
              <div className="text-[13px] font-semibold text-graphite-ink leading-[1.4] truncate">
                {pass.passengerName}
              </div>
              <div className="text-[11.5px] text-graphite-muted leading-[1.4] truncate">
                {pass.cabinClass}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[11px] uppercase tracking-[0.05em] text-graphite-muted leading-[1.4]">
                Mã đặt chỗ
              </div>
              <CopyableValue
                value={pass.pnr}
                label="mã đặt chỗ PNR"
                tone="dark"
                className="min-h-[44px] text-[15px] justify-end"
              />
            </div>
          </div>

          {/* Primary Action: Full-Brightness QR Pass Bottom Sheet */}
          <div className="mt-4 flex items-center gap-2">
            <Button
              variant="accent"
              fullWidth
              icon={<QrCode className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />}
              onClick={() => onOpenQr(pass)}
            >
              Hiện mã QR qua cửa
            </Button>
            {!isOffline && (
              <Button
                variant="secondary"
                size="icon"
                aria-label="Cập nhật trạng thái cửa"
                title="Cập nhật cửa"
                icon={<RefreshCw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                actionState={retryState}
                onClick={handleRetryGate}
                className="bg-[#1C2028] text-graphite-ink border-white/15 hover:bg-[#242934] shrink-0"
              />
            )}
          </div>
      </section>

      {/* LIVE VERTICAL JOURNEY TIMELINE */}
      <section aria-label="Tiến trình cửa và chuyến đi" className="rounded-[16px] border border-line bg-card p-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
          <h2 className="text-[14.5px] font-bold text-ink leading-[1.35]">
            Tiến trình hành trình
          </h2>
          <span className="font-mono text-[11.5px] text-ink-muted tabular-nums leading-[1.4]">
            {pass.originTerminal.split('·')[0].trim()}
          </span>
        </div>

        <ol className="mt-3.5 space-y-0">
          {pass.milestones.map((step, index) => {
            const isLast = index === pass.milestones.length - 1;
            const isActive = step.status === 'active';
            const isDone = step.status === 'done';

            return (
              <li key={step.id} className="grid grid-cols-[48px_20px_1fr] gap-2.5 items-start">
                {/* Left timestamp column */}
                <span
                  className={`font-mono text-[12.5px] tabular-nums leading-[1.4] pt-0.5 text-right ${
                    isActive
                      ? 'font-bold text-accent-ink'
                      : isDone
                      ? 'font-medium text-ink-muted'
                      : 'font-semibold text-ink'
                  }`}
                >
                  {step.time}
                </span>

                {/* Center vertical machined track */}
                <div className="flex flex-col items-center self-stretch">
                  <span
                    className={[
                      'mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 border',
                      isActive
                        ? 'bg-accent border-ink ring-4 ring-accent/20'
                        : isDone
                        ? 'bg-ink border-ink'
                        : 'bg-card border-line-strong',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                  {!isLast && (
                    <span
                      className={`w-[1.5px] flex-1 my-1 min-h-[28px] ${
                        isDone ? 'bg-ink/40' : 'bg-line-strong'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Right stage details */}
                <div className={`${isLast ? 'pb-0.5' : 'pb-4'} min-w-0`}>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-[13.5px] leading-[1.4] ${
                        isActive
                          ? 'font-bold text-ink'
                          : isDone
                          ? 'font-medium text-ink-secondary'
                          : 'font-semibold text-ink'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span
                      className={[
                        'shrink-0 px-2 py-1 rounded-[6px] text-[11px] font-semibold leading-[1.4]',
                        isActive
                          ? 'bg-accent-soft text-accent-ink'
                          : isDone
                          ? 'bg-subtle text-ink-muted'
                          : 'bg-subtle/70 text-ink-secondary',
                      ].join(' ')}
                    >
                      {step.tag}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-ink-muted leading-[1.45] mt-0.5">
                    {step.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* INDENTED COLLAPSIBLE BAGGAGE & TERMINAL TIPS */}
      <div className="space-y-2.5">
        {pass.tipGroups.map((group, idx) => (
          <Collapsible
            key={group.id}
            title={group.title}
            summary={group.summary}
            defaultOpen={idx === 0}
            indent
          >
            {group.items.map((item) => (
              <div key={item.label} className="space-y-0.5">
                <div className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-ink-muted leading-[1.4]">
                  {item.label}
                </div>
                <div className="text-[13px] text-ink leading-[1.45]">{item.value}</div>
              </div>
            ))}
          </Collapsible>
        ))}

        <div className="flex items-center gap-2 px-1 pt-0.5 text-[12px] text-ink-muted leading-[1.4]">
          <ShieldCheck className="w-4 h-4 text-status-ok shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>Vé điện tử lưu cục bộ, mở ngay khi không có sóng di động.</span>
        </div>
      </div>
    </div>
  );
};
