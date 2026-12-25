import { useState } from 'react';
import { ChevronRight, Lock } from 'lucide-react';
import {
  BIOMETRIC_ANOMALIES,
  HEART_TREND_30D,
  HEART_TREND_7D,
  type BiometricAnomaly,
  type NightRecord,
} from '../../data/biometrics';
import { HrvRhrCanvas } from '../charts/HrvRhrCanvas';
import { Button } from '../ui/Button';
import { SegmentedTabs, type SegmentedOption } from '../ui/SegmentedTabs';
import { StatusBadge, type StatusTone } from '../ui/StatusBadge';

type HeartRange = '7d' | '30d';

const RANGE_OPTIONS: SegmentedOption<HeartRange>[] = [
  { value: '7d', label: '7 ngày' },
  { value: '30d', label: '30 ngày' },
];

interface HeartTabProps {
  night: NightRecord;
  privacyLocked: boolean;
  onUnlockPrivacy: () => void;
  onSelectAnomaly: (anomaly: BiometricAnomaly) => void;
}

function mapSeverityToTone(severity: BiometricAnomaly['severity']): StatusTone {
  if (severity === 'ok') return 'sage';
  if (severity === 'bad') return 'danger';
  return 'accent';
}

export function HeartTab({
  night,
  privacyLocked,
  onUnlockPrivacy,
  onSelectAnomaly,
}: HeartTabProps) {
  const [range, setRange] = useState<HeartRange>('7d');
  const series = range === '7d' ? HEART_TREND_7D : HEART_TREND_30D;
  const avgHrv = Math.round(series.reduce((sum, p) => sum + p.hrvMs, 0) / series.length);
  const avgRhr = Math.round(series.reduce((sum, p) => sum + p.rhrBpm, 0) / series.length);

  return (
    <div className="space-y-3.5">
      {/* Range Switcher & Calm Summary Strip */}
      <section
        aria-label="Xu hướng HRV và nhịp tim nghỉ"
        className="rounded-2xl bg-elevated border border-line specular-top p-4 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2.5">
          <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
            HRV &amp; Nhịp nghỉ
          </h2>
          <SegmentedTabs
            value={range}
            options={RANGE_OPTIONS}
            onChange={setRange}
            ariaLabel="Khoảng thời gian biểu đồ tim mạch"
            className="w-[186px] shrink-0"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl bg-canvas border border-line p-2.5">
          <div className="min-w-0">
            <p className="text-[11px] text-ink-3 leading-[1.4]">TB HRV</p>
            <p className="font-mono text-[14px] font-semibold tabular-nums text-sage mt-0.5">
              {privacyLocked ? '•• ms' : `${avgHrv} ms`}
            </p>
          </div>
          <div className="min-w-0 border-l border-line pl-2.5">
            <p className="text-[11px] text-ink-3 leading-[1.4]">TB RHR</p>
            <p className="font-mono text-[14px] font-semibold tabular-nums text-accent mt-0.5">
              {privacyLocked ? '•• bpm' : `${avgRhr} bpm`}
            </p>
          </div>
          <div className="min-w-0 border-l border-line pl-2.5">
            <p className="text-[11px] text-ink-3 leading-[1.4]">SpO2 đêm</p>
            <p className="font-mono text-[14px] font-semibold tabular-nums text-ink mt-0.5">
              {privacyLocked ? '••%' : `${night.spo2Pct}%`}
            </p>
          </div>
        </div>

        {privacyLocked ? (
          <div className="rounded-xl bg-surface border border-line p-4 flex flex-col items-center text-center gap-2.5">
            <Lock className="h-5 w-5 text-ink-3" strokeWidth={1.45} aria-hidden="true" />
            <p className="text-[13px] leading-[1.45] text-ink-2">
              Biểu đồ HRV &amp; nhịp nghỉ đang ẩn theo chế độ riêng tư.
            </p>
            <Button variant="secondary" compact onClick={onUnlockPrivacy}>
              Mở khóa chỉ số tim mạch
            </Button>
          </div>
        ) : (
          <HrvRhrCanvas points={series} privacyLocked={privacyLocked} />
        )}
      </section>

      {/* Mobile Stacked Biometric Anomaly Log Cards (No squished desktop table!) */}
      <section aria-label="Nhật ký biến động sinh trắc học" className="space-y-2.5">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
            Nhật ký biến động tim mạch
          </h2>
          <span className="font-mono text-[11.5px] tabular-nums text-ink-3">
            {BIOMETRIC_ANOMALIES.length} sự kiện
          </span>
        </div>

        <div className="space-y-2">
          {BIOMETRIC_ANOMALIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectAnomaly(item)}
              className="w-full rounded-2xl bg-surface border border-line specular-top-subtle p-3.5 text-left hover:bg-elevated active:scale-[0.99] transition-[transform,background-color,border-color] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium leading-[1.42] text-ink">
                    {item.title}
                  </p>
                  <p className="mt-1 font-mono text-[11.5px] tabular-nums text-ink-3">
                    {item.timestamp} · {privacyLocked ? 'Chỉ số đã ẩn' : item.metricSummary}
                  </p>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-ink-3 mt-0.5"
                  strokeWidth={1.45}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-line">
                <StatusBadge tone={mapSeverityToTone(item.severity)} label={item.statusLabel} dot />
                <span className="font-mono text-[12.5px] font-medium tabular-nums text-ink-2">
                  {privacyLocked ? '••' : item.deltaLabel}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
