import { useEffect, useState } from 'react';
import { BatteryCharging, Clock, CreditCard, MapPin, Square, Zap } from 'lucide-react';
import { formatVnd, type ActiveChargeSession } from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { StatusBadge } from './ui/StatusBadge';

interface ChargingSessionTabProps {
  session: ActiveChargeSession | null;
  lastStoppedSummary: { stationName: string; kwh: number; totalVnd: number } | null;
  onChangeTarget: (target: 80 | 90 | 100) => void;
  onStopSession: () => void;
  onOpenMap: () => void;
}

const TARGET_OPTIONS: { value: '80' | '90' | '100'; label: string }[] = [
  { value: '80', label: 'Giới hạn 80%' },
  { value: '90', label: '90%' },
  { value: '100', label: 'Đầy 100%' },
];

export function ChargingSessionTab({
  session,
  lastStoppedSummary,
  onChangeTarget,
  onStopSession,
  onOpenMap,
}: ChargingSessionTabProps) {
  const [stopState, setStopState] = useState<ButtonActionState>('idle');

  useEffect(() => {
    setStopState('idle');
  }, [session?.sessionCode]);

  if (!session) {
    return (
      <div className="px-3.5 py-6 space-y-4">
        <div className="rounded-2xl border border-line-strong bg-surface p-5 text-center space-y-3 shadow-card">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-surface-sub text-ink-muted mx-auto">
            <BatteryCharging className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h2 className="text-[16px] font-semibold text-ink leading-[1.35]">
              Chưa có phiên sạc đang chạy
            </h2>
            <p className="text-[13px] text-ink-muted leading-[1.45]">
              Chọn trụ sạc gần nhất trên bản đồ để cấp dòng nhanh.
            </p>
          </div>
          <Button variant="primary" fullWidth icon={<MapPin className="w-4 h-4" strokeWidth={1.5} />} onClick={onOpenMap}>
            Mở bản đồ trạm sạc
          </Button>
        </div>

        {lastStoppedSummary && (
          <div className="rounded-2xl border border-line bg-surface p-4 space-y-1.5">
            <div className="text-[12px] font-semibold uppercase tracking-[0.04em] text-ink-subtle leading-[1.4]">
              Phiên vừa kết thúc
            </div>
            <div className="text-[14px] font-semibold text-ink leading-[1.4]">
              {lastStoppedSummary.stationName}
            </div>
            <div className="flex items-center justify-between text-[13px] font-mono tabular-nums text-ink-muted pt-1">
              <span>{lastStoppedSummary.kwh.toFixed(1)} kWh</span>
              <span className="font-semibold text-ink">{formatVnd(lastStoppedSummary.totalVnd)}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  const estimatedCost = Math.round(session.kwhDelivered * session.pricePerKwh);
  const remainingPct = Math.max(0, session.targetPercent - session.currentPercent);
  const remainingMin =
    remainingPct === 0 ? 0 : Math.max(1, Math.round((remainingPct * 0.877) / (session.powerKw / 60)));
  const progressRatio = Math.min(1, Math.max(0.02, session.currentPercent / 100));
  const targetMarkerLeft = `${session.targetPercent}%`;

  const handleStopClick = () => {
    if (stopState !== 'idle') return;
    setStopState('loading');
    window.setTimeout(() => {
      setStopState('success');
      window.setTimeout(() => {
        onStopSession();
      }, 360);
    }, 420);
  };

  return (
    <div className="px-3.5 py-3 space-y-3">
      {/* Primary live telemetry card */}
      <div className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[15.5px] font-semibold text-ink leading-[1.35]">
              {session.stationName}
            </h2>
            <p className="text-[12.5px] font-mono text-ink-muted leading-[1.4] mt-0.5">
              {session.connectorLabel}
            </p>
          </div>
          <StatusBadge tone="ok" label="Đang cấp dòng" />
        </div>

        {/* Big Battery Percentage + GPU scaleX progress bar */}
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[40px] font-bold tracking-[-0.03em] text-ink leading-[1.16] font-mono tabular-nums">
                {session.currentPercent}%
              </span>
              <span className="text-[13px] font-medium text-ink-muted leading-[1.4]">
                pin hiện tại
              </span>
            </div>
            <span className="text-[12.5px] font-mono tabular-nums text-accent font-medium leading-[1.4]">
              {remainingMin > 0 ? `~${remainingMin} phút tới ${session.targetPercent}%` : 'Đã đạt mục tiêu'}
            </span>
          </div>

          <div className="relative h-3 rounded-full bg-surface-sub overflow-hidden border border-line">
            <div
              className="h-full w-full origin-left rounded-full bg-accent transition-transform duration-500"
              style={{ transform: `scaleX(${progressRatio})` }}
            />
            <span
              className="absolute top-0 bottom-0 w-0.5 bg-ink/40"
              style={{ left: targetMarkerLeft }}
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center justify-between text-[11.5px] font-mono tabular-nums text-ink-subtle leading-[1.4]">
            <span>Bắt đầu {session.startPercent}%</span>
            <span>Mục tiêu {session.targetPercent}%</span>
          </div>
        </div>

        {/* 3-metric inline telemetry strip (flat structural dividers, zero nested boxes) */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-line">
          <div className="pl-2.5 border-l-2 border-accent-line">
            <div className="text-[11.5px] text-ink-subtle leading-[1.35]">Công suất</div>
            <div className="text-[15px] font-mono font-semibold text-ink tabular-nums leading-[1.4] mt-0.5">
              {session.powerKw.toFixed(1)} kW
            </div>
          </div>
          <div className="pl-2.5 border-l border-line">
            <div className="text-[11.5px] text-ink-subtle leading-[1.35]">Đã nạp</div>
            <div className="text-[15px] font-mono font-semibold text-ink tabular-nums leading-[1.4] mt-0.5">
              {session.kwhDelivered.toFixed(1)} kWh
            </div>
          </div>
          <div className="pl-2.5 border-l border-line">
            <div className="text-[11.5px] text-ink-subtle leading-[1.35]">Tạm tính</div>
            <div className="text-[15px] font-mono font-semibold text-ink tabular-nums leading-[1.4] mt-0.5">
              {formatVnd(estimatedCost)}
            </div>
          </div>
        </div>
      </div>

      {/* Target limit selector */}
      <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-ink leading-[1.4]">
            Ngưỡng tự ngắt sạc
          </span>
          <span className="text-[12px] text-ink-subtle leading-[1.4]">Bảo vệ pin LFP/NCM</span>
        </div>
        <SegmentedTabs
          value={String(session.targetPercent) as '80' | '90' | '100'}
          options={TARGET_OPTIONS}
          onChange={(v) => onChangeTarget(Number(v) as 80 | 90 | 100)}
          ariaLabel="Ngưỡng tự ngắt sạc"
        />
      </div>

      {/* Session metadata + copyable session ID */}
      <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2">
        <div className="flex items-center justify-between text-[13px] leading-[1.4]">
          <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <Zap className="w-4 h-4 text-ink-subtle" strokeWidth={1.5} />
            Mã phiên sạc
          </span>
          <CopyableValue value={session.sessionCode} label="mã phiên sạc" />
        </div>
        <div className="flex items-center justify-between text-[13px] leading-[1.4] py-1 border-t border-line">
          <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <Clock className="w-4 h-4 text-ink-subtle" strokeWidth={1.5} />
            Thời gian
          </span>
          <span className="font-mono tabular-nums text-ink font-medium">
            {session.startedAt} · {session.elapsedMinutes} phút
          </span>
        </div>
        <div className="flex items-center justify-between text-[13px] leading-[1.4] py-1 border-t border-line">
          <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <CreditCard className="w-4 h-4 text-ink-subtle" strokeWidth={1.5} />
            Thanh toán nhanh
          </span>
          <span className="text-ink font-medium">{session.paymentMethod}</span>
        </div>
      </div>

      {/* Stop charging CTA */}
      <Button
        variant="danger"
        fullWidth
        actionState={stopState}
        icon={<Square className="w-4 h-4 fill-current" strokeWidth={1.5} />}
        onClick={handleStopClick}
      >
        Dừng sạc & chốt thanh toán
      </Button>
    </div>
  );
}
