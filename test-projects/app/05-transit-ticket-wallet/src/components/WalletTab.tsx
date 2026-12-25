import React from 'react';
import {
  Check,
  Fingerprint,
  HardDrive,
  Lock,
  Plane,
  Plus,
  QrCode,
  ShieldCheck,
  TrainFront,
  TramFront,
  Unlock,
} from 'lucide-react';
import { TransitMode, TransitPass } from '../data/transitData';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';

interface WalletTabProps {
  passes: TransitPass[];
  activePassId: string;
  biometricLocked: boolean;
  onToggleBiometric: (locked: boolean) => void;
  onSelectPass: (id: string, jumpToJourney?: boolean) => void;
  onOpenQr: (pass: TransitPass) => void;
  onOpenAddBooking: () => void;
}

function PassModeIcon({ mode }: { mode: TransitMode }) {
  if (mode === 'flight') return <Plane className="w-4 h-4" strokeWidth={1.45} aria-hidden="true" />;
  if (mode === 'metro') return <TramFront className="w-4 h-4" strokeWidth={1.45} aria-hidden="true" />;
  return <TrainFront className="w-4 h-4" strokeWidth={1.45} aria-hidden="true" />;
}

export const WalletTab: React.FC<WalletTabProps> = ({
  passes,
  activePassId,
  biometricLocked,
  onToggleBiometric,
  onSelectPass,
  onOpenQr,
  onOpenAddBooking,
}) => {
  return (
    <div className="space-y-4">
      {/* Biometric Wallet Lock Switch */}
      <section
        aria-label="Bảo mật ví vé sinh trắc học"
        className="rounded-[16px] border border-line-strong bg-card p-3.5 space-y-3 shadow-card"
      >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="mt-0.5 text-ink shrink-0">
                {biometricLocked ? (
                  <Lock className="w-4 h-4 text-accent-ink" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Fingerprint className="w-4 h-4 text-ink" strokeWidth={1.5} aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold text-ink leading-[1.35]">
                  Khóa ví vé bằng Sinh trắc
                </div>
                <div className="text-[12px] text-ink-muted leading-[1.4] mt-0.5">
                  {biometricLocked
                    ? 'Đang ẩn mã QR và PNR cho tới khi xác thực'
                    : 'Mở nhanh thẻ lên tàu khi qua cổng kiểm soát'}
                </div>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={biometricLocked}
              aria-label="Khóa ví vé bằng Sinh trắc"
              onClick={() => onToggleBiometric(!biometricLocked)}
              className={[
                'relative inline-flex items-center h-11 min-h-[44px] px-1 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              ].join(' ')}
            >
              <span
                className={[
                  'w-12 h-7 rounded-full border transition-colors duration-150 flex items-center px-0.5',
                  biometricLocked
                    ? 'bg-graphite border-graphite'
                    : 'bg-subtle border-line-strong',
                ].join(' ')}
              >
                <span
                  className={[
                    'w-5 h-5 rounded-full transition-transform duration-150',
                    biometricLocked
                      ? 'translate-x-5 bg-accent-bright'
                      : 'translate-x-0 bg-card border border-line-strong',
                  ].join(' ')}
                />
              </span>
            </button>
          </div>

          {biometricLocked && (
            <div className="ml-1 pl-3 border-l border-accent flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[12px] font-medium text-accent-ink leading-[1.4]">
                Trạng thái bảo vệ đang bật
              </span>
              <Button
                variant="secondary"
                icon={<Unlock className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />}
                onClick={() => onToggleBiometric(false)}
                className="px-3 text-[12.5px]"
              >
                Mở khóa ngay
              </Button>
            </div>
          )}
      </section>

      {/* Multi-Pass Vertical Stack */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="text-[14.5px] font-bold text-ink leading-[1.35]">
            Thẻ trong ví ({passes.length})
          </h2>
          <Button
            variant="secondary"
            icon={<Plus className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
            onClick={onOpenAddBooking}
            className="px-3 text-[13px]"
          >
            Thêm vé
          </Button>
        </div>

        {passes.length === 0 ? (
          <div className="rounded-[14px] border border-line bg-card p-5 text-center space-y-3">
            <p className="text-[13.5px] font-semibold text-ink leading-[1.4]">
              Ví vé hiện chưa có thẻ lưu sẵn
            </p>
            <Button
              variant="accent"
              fullWidth
              icon={<Plus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />}
              onClick={onOpenAddBooking}
            >
              Thêm mã đặt chỗ
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {passes.map((pass) => {
              const isSelected = pass.id === activePassId;
              return (
                <div
                  key={pass.id}
                  className={[
                    'rounded-[16px] p-4 transition-[border-color,background-color] duration-150',
                    isSelected
                      ? 'graphite-pass'
                      : 'bg-card border border-line-strong shadow-card text-ink',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectPass(pass.id, false)}
                      className="flex items-start gap-2.5 text-left min-w-0 flex-1 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[8px]"
                    >
                      <span
                        className={`mt-0.5 shrink-0 ${
                          isSelected ? 'text-accent-bright' : 'text-ink-secondary'
                        }`}
                      >
                        <PassModeIcon mode={pass.mode} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-display text-[17px] font-bold tracking-[-0.015em] leading-[1.3] tabular-nums ${
                              isSelected ? 'text-graphite-ink' : 'text-ink'
                            }`}
                          >
                            {pass.originCode} → {pass.destCode}
                          </span>
                          <span
                            className={`font-mono text-[11.5px] font-semibold px-2 py-1 rounded-[5px] leading-[1.4] ${
                              isSelected
                                ? 'bg-accent text-[#14171C]'
                                : 'bg-subtle text-ink-secondary'
                            }`}
                          >
                            {pass.routeCode}
                          </span>
                        </div>
                        <div
                          className={`text-[12px] leading-[1.4] mt-0.5 truncate ${
                            isSelected ? 'text-graphite-muted' : 'text-ink-muted'
                          }`}
                        >
                          {pass.operator} · {pass.dateLabel} · {pass.departureTime}
                        </div>
                      </div>
                    </button>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/10 text-accent-bright text-[11px] font-semibold leading-[1.4] shrink-0">
                        <Check className="w-3 h-3" strokeWidth={1.8} aria-hidden="true" />
                        Đang chọn
                      </span>
                    )}
                  </div>

                  {/* Pass quick row: Gate, Seat, PNR + action buttons */}
                  <div
                    className={`mt-3 pt-3 border-t flex items-center justify-between gap-2 ${
                      isSelected ? 'border-white/10' : 'border-line'
                    }`}
                  >
                    <div className="flex items-center gap-3 font-mono text-[12px] tabular-nums">
                      <span className={isSelected ? 'text-graphite-muted' : 'text-ink-muted'}>
                        {pass.gateLabel}
                      </span>
                      <span className={isSelected ? 'text-graphite-ink font-semibold' : 'text-ink font-semibold'}>
                        {pass.seatLabel}
                      </span>
                      <span className={isSelected ? 'text-graphite-muted' : 'text-ink-muted'}>
                        {biometricLocked ? '••••••' : pass.pnr}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        variant={isSelected ? 'accent' : 'secondary'}
                        icon={<QrCode className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                        disabled={biometricLocked}
                        onClick={() => onOpenQr(pass)}
                        className="px-3 text-[12.5px]"
                      >
                        Mã QR
                      </Button>
                      <Button
                        variant={isSelected ? 'secondary' : 'primary'}
                        onClick={() => onSelectPass(pass.id, true)}
                        className={
                          isSelected
                            ? 'px-3 text-[12.5px] bg-[#1C2028] text-graphite-ink border-white/15 hover:bg-white/10'
                            : 'px-3 text-[12.5px]'
                        }
                      >
                        Chi tiết
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Offline Vault Details (Indented Collapsible) */}
      <Collapsible
        title="Bộ nhớ ngoại tuyến & Chuẩn mã QR"
        summary={`${passes.length} thẻ đã lưu cục bộ trên thiết bị`}
        indent
      >
        <div className="flex items-start gap-2 text-[12.5px] text-ink-secondary leading-[1.45]">
          <HardDrive className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" strokeWidth={1.45} aria-hidden="true" />
          <span>
            Toàn bộ mã QR, số cửa và giờ lên tàu được mã hóa cục bộ, đọc tức thì ở chế độ máy bay.
          </span>
        </div>
        <div className="flex items-start gap-2 text-[12.5px] text-ink-secondary leading-[1.45]">
          <ShieldCheck className="w-4 h-4 text-status-ok shrink-0 mt-0.5" strokeWidth={1.45} aria-hidden="true" />
          <span>
            Dữ liệu thẻ tuân chuẩn độ sáng cao cho cổng soi chiếu T1, Metro HURC1 và ga ĐSVN.
          </span>
        </div>
      </Collapsible>
    </div>
  );
};
