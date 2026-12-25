import { useEffect, useRef, useState } from 'react';
import { BatteryCharging, Download, ShieldCheck, Watch } from 'lucide-react';
import {
  DEVICE_PROFILE,
  SEVEN_DAY_SLEEP,
  type NightRecord,
  type SyncState,
} from '../../data/biometrics';
import { Button, type ButtonActionState } from '../ui/Button';
import { CopyableValue } from '../ui/CopyableValue';
import { SegmentedTabs, type SegmentedOption } from '../ui/SegmentedTabs';
import { StatusBadge } from '../ui/StatusBadge';

type ExportFormat = 'json' | 'csv';

const EXPORT_OPTIONS: SegmentedOption<ExportFormat>[] = [
  { value: 'json', label: 'JSON' },
  { value: 'csv', label: 'CSV' },
];

interface ProfileTabProps {
  night: NightRecord;
  syncState: SyncState;
  privacyLocked: boolean;
  onTogglePrivacy: () => void;
}

export function ProfileTab({
  night,
  syncState,
  privacyLocked,
  onTogglePrivacy,
}: ProfileTabProps) {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('json');
  const [exportState, setExportState] = useState<ButtonActionState>('idle');
  const [lastExportAt, setLastExportAt] = useState<string | null>(null);
  const timerA = useRef<number | null>(null);
  const timerB = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerA.current) window.clearTimeout(timerA.current);
      if (timerB.current) window.clearTimeout(timerB.current);
    };
  }, []);

  const handleExportReport = () => {
    if (exportState === 'loading') return;
    setExportState('loading');

    timerA.current = window.setTimeout(() => {
      const payload =
        exportFormat === 'json'
          ? JSON.stringify(
              {
                exportId: DEVICE_PROFILE.healthExportId,
                member: DEVICE_PROFILE.userName,
                device: DEVICE_PROFILE.deviceName,
                serial: DEVICE_PROFILE.serialNumber,
                clinician: DEVICE_PROFILE.clinicianName,
                selectedNight: {
                  date: night.id,
                  readiness: night.readinessScore,
                  sleepMin: night.sleepDurationMin,
                  hrvMs: night.hrvMs,
                  rhrBpm: night.rhrBpm,
                },
                sevenDayHistory: SEVEN_DAY_SLEEP,
              },
              null,
              2
            )
          : [
              'date,duration_min,debt_delta_min,readiness,deep_min,rem_min',
              ...SEVEN_DAY_SLEEP.map(
                (d) =>
                  `${d.id},${d.durationMin},${d.debtDeltaMin},${d.readiness},${d.deepMin},${d.remMin}`
              ),
            ].join('\n');

      try {
        const blob = new Blob([exportFormat === 'csv' ? `\uFEFF${payload}` : payload], {
          type: exportFormat === 'json' ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nhip-sau-report-${night.id}.${exportFormat}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        // Sandboxed preview fallback still completes gracefully
      }

      const now = new Date();
      const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setLastExportAt(`${stamp} · ${exportFormat.toUpperCase()}`);
      setExportState('success');

      timerB.current = window.setTimeout(() => {
        setExportState('idle');
      }, 1300);
    }, 520);
  };

  const syncTone =
    syncState === 'synced' ? 'sage' : syncState === 'ble_error' ? 'danger' : 'accent';
  const syncLabel =
    syncState === 'synced'
      ? 'Kết nối BLE ổn định'
      : syncState === 'syncing'
        ? 'Đang đồng bộ'
        : syncState === 'unworn'
          ? 'Chưa đeo thiết bị'
          : 'Mất kết nối BLE';

  return (
    <div className="space-y-3.5">
      {/* Wearable Device Pairing Card */}
      <section
        aria-label="Thiết bị đeo sinh trắc học"
        className="rounded-2xl bg-elevated border border-line specular-top p-4 space-y-3.5"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Watch className="h-5 w-5 text-accent shrink-0" strokeWidth={1.45} aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-display text-[15.5px] font-semibold leading-[1.35] text-ink truncate">
                {DEVICE_PROFILE.deviceName}
              </h2>
              <p className="font-mono text-[11.5px] text-ink-3 leading-[1.4]">
                {DEVICE_PROFILE.firmware} · {DEVICE_PROFILE.lastSyncLabel}
              </p>
            </div>
          </div>
          <StatusBadge tone={syncTone} label={syncLabel} dot />
        </div>

        {/* Battery Level Strip */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 text-ink-2">
              <BatteryCharging className="h-3.5 w-3.5 text-sage" strokeWidth={1.45} aria-hidden="true" />
              <span>Pin cảm biến</span>
            </span>
            <span className="font-mono font-medium tabular-nums text-ink">
              {DEVICE_PROFILE.batteryPct}% · ~5 ngày
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas border border-line">
            <div
              className="h-full rounded-full bg-sage"
              style={{ width: `${DEVICE_PROFILE.batteryPct}%` }}
            />
          </div>
        </div>

        {/* Copyable Device Serial & Health Export ID (Strictly scoped paste targets) */}
        <div className="ml-1.5 pl-3 border-l border-line-strong divide-y divide-white/[0.06]">
          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="text-[12.5px] text-ink-3 shrink-0">Số sê-ri</span>
            <CopyableValue value={DEVICE_PROFILE.serialNumber} label="số sê-ri thiết bị" />
          </div>
          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="text-[12.5px] text-ink-3 shrink-0">Mã xuất y tế</span>
            <CopyableValue value={DEVICE_PROFILE.healthExportId} label="mã hồ sơ xuất y tế" />
          </div>
        </div>
      </section>

      {/* Privacy Lock Control (Demonstrates Permission / Locked State) */}
      <section
        aria-label="Quyền riêng tư dữ liệu sinh trắc"
        className="rounded-2xl bg-surface border border-line specular-top p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" strokeWidth={1.45} aria-hidden="true" />
              <h2 className="font-display text-[14.5px] font-semibold leading-[1.35] text-ink">
                Chế độ ẩn chỉ số nhạy cảm
              </h2>
            </div>
            <p className="mt-1 text-[12.5px] leading-[1.48] text-ink-3">
              Che điểm phục hồi, HRV và nhịp nghỉ khi mở máy nơi công cộng.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={privacyLocked}
            aria-label="Bật tắt chế độ ẩn chỉ số nhạy cảm"
            onClick={onTogglePrivacy}
            className={[
              'relative inline-flex h-11 w-[56px] shrink-0 items-center rounded-full p-1 transition-colors duration-200 touch-manipulation',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
              privacyLocked
                ? 'bg-accent/25 border border-accent-line'
                : 'bg-canvas border border-line-strong',
            ].join(' ')}
          >
            <span
              className={[
                'inline-block h-7 w-7 rounded-full transition-transform duration-200',
                privacyLocked
                  ? 'translate-x-[19px] bg-accent'
                  : 'translate-x-0 bg-ink-3',
              ].join(' ')}
            />
          </button>
        </div>
      </section>

      {/* Clinician Report Export with Inline Icon Morph (Zero toast spam) */}
      <section
        aria-label="Xuất báo cáo bác sĩ"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3.5"
      >
        <div>
          <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
            Hồ sơ &amp; Xuất báo cáo bác sĩ
          </h2>
          <p className="mt-1 text-[12.5px] leading-[1.45] text-ink-2">
            {DEVICE_PROFILE.userName} · {DEVICE_PROFILE.memberTag}
          </p>
          <p className="mt-0.5 text-[12px] leading-[1.45] text-ink-3">
            {DEVICE_PROFILE.clinicianName}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2.5">
          <span className="text-[12.5px] font-medium text-ink-2">Định dạng tệp</span>
          <SegmentedTabs
            value={exportFormat}
            options={EXPORT_OPTIONS}
            onChange={setExportFormat}
            ariaLabel="Định dạng xuất báo cáo bác sĩ"
            className="w-[172px] shrink-0"
          />
        </div>

        <Button
          variant="primary"
          fullWidth
          actionState={exportState}
          icon={<Download className="h-4 w-4" strokeWidth={1.6} />}
          onClick={handleExportReport}
        >
          {exportState === 'loading'
            ? 'Đang đóng gói báo cáo…'
            : exportState === 'success'
              ? `Đã tạo tệp ${exportFormat.toUpperCase()}`
              : `Xuất báo cáo bác sĩ (${exportFormat.toUpperCase()})`}
        </Button>

        {lastExportAt && (
          <p className="font-mono text-[11.5px] tabular-nums text-ink-3 text-center">
            Xuất gần nhất: {lastExportAt}
          </p>
        )}
      </section>
    </div>
  );
}
