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

type ExportFormat = 'csv' | 'json';

const EXPORT_OPTIONS: SegmentedOption<ExportFormat>[] = [
  { value: 'csv', label: 'Bảng CSV' },
  { value: 'json', label: 'Tệp JSON' },
];

interface ProfileTabProps {
  night: NightRecord;
  syncState: SyncState;
  onChangeSyncState: (next: SyncState) => void;
  privacyLocked: boolean;
  onTogglePrivacy: () => void;
}

export function ProfileTab({
  night,
  syncState,
  privacyLocked,
  onTogglePrivacy,
}: ProfileTabProps) {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');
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
          type:
            exportFormat === 'json'
              ? 'application/json;charset=utf-8'
              : 'text/csv;charset=utf-8',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nhip-sau-tom-tat-${night.id}.${exportFormat}`;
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
    syncState === 'synced' ? 'sage' : syncState === 'disconnected' ? 'danger' : 'accent';
  const syncLabel =
    syncState === 'synced'
      ? 'Đã kết nối'
      : syncState === 'syncing'
        ? 'Đang cập nhật'
        : syncState === 'unworn'
          ? 'Chưa đeo'
          : 'Chưa kết nối';

  return (
    <div className="space-y-3.5">
      {/* Personal Wearable Card */}
      <section
        aria-label="Vòng tay theo dõi của bạn"
        className="rounded-2xl bg-elevated border border-line specular-top p-4 space-y-3.5"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Watch className="h-5 w-5 text-accent shrink-0" strokeWidth={1.45} aria-hidden="true" />
            <div className="min-w-0">
              <h1 className="font-display text-[16px] font-semibold leading-[1.35] text-ink truncate">
                {DEVICE_PROFILE.deviceName}
              </h1>
              <p className="text-[12px] text-ink-3 leading-[1.4]">
                {DEVICE_PROFILE.lastSyncLabel}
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
              <span>Pin vòng tay</span>
            </span>
            <span className="font-mono font-medium tabular-nums text-ink">
              {DEVICE_PROFILE.batteryPct}% · {DEVICE_PROFILE.batteryDaysLabel}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas border border-line">
            <div
              className="h-full rounded-full bg-sage"
              style={{ width: `${DEVICE_PROFILE.batteryPct}%` }}
            />
          </div>
        </div>

        {/* Scoped Copyable Device Codes (Strictly paste-worthy IDs) */}
        <div className="ml-1.5 pl-3 border-l border-line-strong divide-y divide-white/[0.06]">
          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="text-[12.5px] text-ink-3 shrink-0">Mã vòng tay</span>
            <CopyableValue value={DEVICE_PROFILE.serialNumber} label="mã vòng tay" />
          </div>
          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="text-[12.5px] text-ink-3 shrink-0">Mã chia sẻ bác sĩ</span>
            <CopyableValue value={DEVICE_PROFILE.healthExportId} label="mã chia sẻ bác sĩ" />
          </div>
        </div>
      </section>

      {/* Privacy Mode Switch */}
      <section
        aria-label="Quyền riêng tư số liệu"
        className="rounded-2xl bg-surface border border-line specular-top p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" strokeWidth={1.45} aria-hidden="true" />
              <h2 className="font-display text-[14.5px] font-semibold leading-[1.35] text-ink">
                Ẩn số liệu nơi công cộng
              </h2>
            </div>
            <p className="mt-1 text-[12.5px] leading-[1.48] text-ink-3">
              Che chi tiết giấc ngủ và nhịp tim khi mở máy cạnh người khác.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={privacyLocked}
            aria-label="Bật tắt chế độ ẩn số liệu nơi công cộng"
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

      {/* Personal Profile & Share Summary for Doctor */}
      <section
        aria-label="Hồ sơ cá nhân và chia sẻ bác sĩ"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3.5"
      >
        <div>
          <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
            {DEVICE_PROFILE.userName}
          </h2>
          <p className="mt-0.5 text-[12.5px] leading-[1.45] text-ink-2">
            {DEVICE_PROFILE.memberTag}
          </p>
          <p className="mt-1 text-[12px] leading-[1.45] text-ink-3">
            Gửi khi đi khám: {DEVICE_PROFILE.clinicianName}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2.5">
          <span className="text-[12.5px] font-medium text-ink-2">Chọn dạng tệp</span>
          <SegmentedTabs
            value={exportFormat}
            options={EXPORT_OPTIONS}
            onChange={setExportFormat}
            ariaLabel="Chọn dạng tệp tóm tắt gửi bác sĩ"
            className="w-[196px] shrink-0"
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
            ? 'Đang chuẩn bị bản tóm tắt…'
            : exportState === 'success'
              ? `Đã tải tệp ${exportFormat.toUpperCase()}`
              : 'Tải tóm tắt giấc ngủ 7 ngày'}
        </Button>

        {lastExportAt && (
          <p className="font-mono text-[11.5px] tabular-nums text-ink-3 text-center">
            Tải gần nhất: {lastExportAt}
          </p>
        )}
      </section>
    </div>
  );
}
