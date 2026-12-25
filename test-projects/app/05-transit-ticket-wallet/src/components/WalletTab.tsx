import React from 'react';
import {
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
import {
  TransitMode,
  TransitPass,
  WalletNetworkState,
} from '../data/transitData';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';

interface WalletTabProps {
  passes: TransitPass[];
  activePassId: string;
  biometricLocked: boolean;
  simulatedState: WalletNetworkState | 'auto';
  onChangeSimulatedState: (next: WalletNetworkState | 'auto') => void;
  onToggleBiometric: (locked: boolean) => void;
  onSelectPass: (id: string, jumpToJourney?: boolean) => void;
  onOpenQr: (pass: TransitPass) => void;
  onOpenAddBooking: () => void;
}

function PassModeIcon({ mode }: { mode: TransitMode }) {
  if (mode === 'flight') return <Plane className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />;
  if (mode === 'metro') return <TramFront className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />;
  return <TrainFront className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />;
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
      {/* Multi-Pass Stack (strictly <= 3 human cues per card + instant QR button) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="text-[14.5px] font-bold text-ink leading-[1.38]">
            Vé đang lưu ({passes.length})
          </h2>
          <span className="text-[12px] text-ink-muted leading-[1.4]">
            Chạm thẻ để xem hành trình
          </span>
        </div>

        {passes.length === 0 ? (
          <div className="rounded-[14px] border border-line bg-card p-5 text-center space-y-3">
            <p className="text-[14px] font-semibold text-ink leading-[1.4]">
              Ví hiện chưa có vé nào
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
                    'rounded-[16px] p-3.5 transition-[border-color,background-color] duration-150',
                    isSelected
                      ? 'graphite-pass'
                      : 'bg-card border border-line-strong shadow-card text-ink',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    {/* Tappable main area jumps straight to the pass in Journey tab */}
                    <button
                      type="button"
                      onClick={() => onSelectPass(pass.id, true)}
                      className="flex items-start gap-2.5 text-left min-w-0 flex-1 min-h-[48px] py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[8px]"
                    >
                      <span
                        className={`mt-1 shrink-0 ${
                          isSelected ? 'text-accent-bright' : 'text-ink-secondary'
                        }`}
                      >
                        <PassModeIcon mode={pass.mode} />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        {/* Cue 1: Plain destination / title */}
                        <div
                          className={`text-[14.5px] font-bold leading-[1.38] truncate ${
                            isSelected ? 'text-graphite-ink' : 'text-ink'
                          }`}
                        >
                          {pass.humanTitle}
                        </div>
                        {/* Cue 2: Status & Gate */}
                        <div
                          className={`text-[12.5px] font-medium leading-[1.4] truncate ${
                            isSelected ? 'text-accent-bright' : 'text-accent-ink'
                          }`}
                        >
                          {pass.gateTitle}: {pass.gateLabel} · {pass.statusText}
                        </div>
                        {/* Cue 3: Time */}
                        <div
                          className={`text-[12px] leading-[1.4] truncate tabular-nums ${
                            isSelected ? 'text-graphite-muted' : 'text-ink-muted'
                          }`}
                        >
                          {pass.dateLabel}, {pass.boardingTime} · {pass.operator}
                        </div>
                      </div>
                    </button>

                    {/* 1-tap Quick QR trigger */}
                    <Button
                      variant={isSelected ? 'accent' : 'secondary'}
                      icon={<QrCode className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                      disabled={biometricLocked}
                      onClick={() => onOpenQr(pass)}
                      className="px-3 text-[12.5px] shrink-0"
                    >
                      Mã QR
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Biometric Privacy Toggle (Plain Everyday Vietnamese) */}
      <section
        aria-label="Khóa riêng tư ví vé"
        className="rounded-[16px] border border-line-strong bg-card p-3.5 space-y-3 shadow-card"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="mt-0.5 text-ink shrink-0">
              {biometricLocked ? (
                <Lock className="w-4 h-4 text-accent-ink" strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Fingerprint className="w-4 h-4 text-ink" strokeWidth={1.6} aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-ink leading-[1.38]">
                Khóa ví bằng khuôn mặt / vân tay
              </div>
              <div className="text-[12.5px] text-ink-muted leading-[1.4] mt-0.5">
                {biometricLocked
                  ? 'Đang ẩn mã QR cho tới khi bạn mở khóa'
                  : 'Mở nhanh vé ngay khi đưa điện thoại tới cổng'}
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={biometricLocked}
            aria-label="Khóa ví bằng khuôn mặt hoặc vân tay"
            onClick={() => onToggleBiometric(!biometricLocked)}
            className="relative inline-flex items-center h-11 min-h-[44px] px-1 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
            <span className="text-[12.5px] font-medium text-accent-ink leading-[1.4]">
              Khóa bảo vệ đang bật
            </span>
            <Button
              variant="secondary"
              icon={<Unlock className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />}
              onClick={() => onToggleBiometric(false)}
              className="px-3 text-[12.5px]"
            >
              Mở khóa
            </Button>
          </div>
        )}
      </section>

      {/* Offline Vault Reassurance (Collapsed by default) */}
      <Collapsible
        title="Lưu vé dùng khi không có mạng"
        summary={`${passes.length} vé đã lưu sẵn trên máy`}
        defaultOpen={false}
        indent
      >
        <div className="flex items-start gap-2 text-[12.5px] text-ink-secondary leading-[1.45]">
          <HardDrive className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
          <span>
            Mọi mã QR, số cửa và giờ lên tàu đều lưu sẵn trên điện thoại để bạn qua cổng kể cả ở chế độ máy bay.
          </span>
        </div>
        <div className="flex items-start gap-2 text-[12.5px] text-ink-secondary leading-[1.45]">
          <ShieldCheck className="w-4 h-4 text-status-ok shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
          <span>
            Khi mở mã QR, màn hình tự giữ tương phản rõ cho cổng Metro, sân bay và ga tàu.
          </span>
        </div>
      </Collapsible>
    </div>
  );
};
