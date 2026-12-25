import { Lock } from 'lucide-react';
import {
  formatDuration,
  formatSignedMin,
  SEVEN_DAY_SLEEP,
  STAGE_META,
  type NightRecord,
} from '../../data/biometrics';
import { SleepDebtCanvas } from '../charts/SleepDebtCanvas';
import { Button } from '../ui/Button';
import { Collapsible } from '../ui/Collapsible';

interface SleepTabProps {
  night: NightRecord;
  privacyLocked: boolean;
  onUnlockPrivacy: () => void;
}

export function SleepTab({ night, privacyLocked, onUnlockPrivacy }: SleepTabProps) {
  const netSevenDayDebt = SEVEN_DAY_SLEEP.reduce((acc, p) => acc + p.debtDeltaMin, 0);

  return (
    <div className="space-y-3.5">
      {/* Stage Ratio Breakdown */}
      <section
        aria-label="Phân bổ giai đoạn giấc ngủ"
        className="rounded-2xl bg-elevated border border-line specular-top p-4 space-y-3.5"
      >
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
              Cấu trúc chu kỳ ngủ
            </h2>
            <p className="text-[12px] text-ink-3 leading-[1.4] mt-0.5">
              {night.bedtimeLabel} → {night.waketimeLabel} · {night.shortDate}
            </p>
          </div>
          <span className="font-mono text-[15px] font-semibold tabular-nums text-ink">
            {privacyLocked ? '••g ••p' : formatDuration(night.sleepDurationMin)}
          </span>
        </div>

        {/* Horizontal Stacked Stage Ratio Bar */}
        <div
          className="flex h-3 w-full overflow-hidden rounded-full bg-canvas gap-0.5 p-0.5 border border-line"
          role="img"
          aria-label="Thanh tỷ lệ 4 giai đoạn giấc ngủ"
        >
          {night.stages.map((s) => (
            <div
              key={s.stage}
              style={{
                width: `${s.percent}%`,
                backgroundColor: STAGE_META[s.stage].color,
              }}
              className="h-full rounded-full first:rounded-l-full last:rounded-r-full"
            />
          ))}
        </div>

        {/* Structurally Indented Stage Rows */}
        <div className="ml-1.5 pl-3 border-l border-line-strong space-y-2.5">
          {night.stages.map((s) => (
            <div key={s.stage} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: STAGE_META[s.stage].color }}
                  aria-hidden="true"
                />
                <span className="text-[13px] font-medium text-ink leading-[1.4]">
                  {s.label}
                </span>
                <span className="text-[11.5px] text-ink-3 leading-[1.4] truncate">
                  {s.targetHint}
                </span>
              </div>
              <div className="flex items-baseline gap-2 font-mono text-[12.5px] tabular-nums shrink-0 text-right">
                <span className="text-ink font-medium">
                  {privacyLocked ? '••' : formatDuration(s.minutes)}
                </span>
                <span className="text-ink-3 w-9 text-right">
                  {privacyLocked ? '••%' : `${s.percent}%`}
                </span>
              </div>
            </div>
          ))}
        </div>

        {privacyLocked && (
          <div className="pt-1 flex items-center justify-between gap-2 border-t border-line">
            <span className="text-[12px] text-ink-3">Đang bật chế độ ẩn chỉ số nhạy cảm</span>
            <Button variant="ghost" compact icon={<Lock className="h-3.5 w-3.5" strokeWidth={1.45} />} onClick={onUnlockPrivacy}>
              Mở khóa
            </Button>
          </div>
        )}
      </section>

      {/* 7-Day Sleep Debt Interactive Canvas */}
      <section
        aria-label="Thời lượng ngủ và nợ ngủ 7 ngày"
        className="rounded-2xl bg-surface border border-line specular-top p-4 space-y-3"
      >
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink">
              Nợ ngủ 7 ngày
            </h2>
            <p className="text-[12px] text-ink-3 leading-[1.4] mt-0.5">
              Mục tiêu 7g 30p mỗi đêm
            </p>
          </div>
          <span
            className={`font-mono text-[13px] font-semibold tabular-nums ${
              netSevenDayDebt >= 0 ? 'text-sage' : 'text-accent'
            }`}
          >
            {privacyLocked ? '••' : formatSignedMin(netSevenDayDebt)}
          </span>
        </div>

        <SleepDebtCanvas
          points={SEVEN_DAY_SLEEP}
          selectedNightId={night.id}
          privacyLocked={privacyLocked}
        />
      </section>

      {/* Collapsible Sleep Hygiene Insights */}
      <section
        aria-label="Phân tích vệ sinh giấc ngủ"
        className="rounded-2xl bg-surface border border-line specular-top px-4 pt-3.5 pb-1"
      >
        <h2 className="font-display text-[15px] font-semibold leading-[1.35] text-ink mb-1">
          Phân tích vệ sinh giấc ngủ
        </h2>
        <div>
          {night.insights.map((item, idx) => (
            <Collapsible
              key={item.id}
              title={item.title}
              trailing={privacyLocked ? 'Ẩn' : item.metric}
              defaultOpen={idx === 0}
              indent
            >
              <p>{item.summary}</p>
              <p className="mt-1.5 text-ink-3">{item.guidance}</p>
            </Collapsible>
          ))}
        </div>
      </section>
    </div>
  );
}
