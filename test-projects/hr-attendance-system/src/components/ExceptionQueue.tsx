import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Clock,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { ExceptionItem } from '../types';
import { Button, Collapsible, CopyableValue, StatusBadge } from './ui';

interface ExceptionQueueProps {
  exceptions: ExceptionItem[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onInspectEmployee: (employeeId: string) => void;
}

const TYPE_LABEL: Record<ExceptionItem['type'], string> = {
  missing_out: 'Quên check-out',
  late_threshold: 'Muộn quá ngưỡng',
  low_confidence: 'Tin cậy thấp',
  leave_request: 'Nghỉ phép',
  ot_request: 'Tăng ca (OT)',
};

export const ExceptionQueue: React.FC<ExceptionQueueProps> = ({
  exceptions,
  onApprove,
  onReject,
  onInspectEmployee,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const pending = exceptions.filter((e) => e.status === 'pending');
  const visible = showAll ? pending : pending.slice(0, 3);
  const hiddenCount = pending.length - visible.length;

  if (pending.length === 0) {
    return (
      <section className="flex items-center justify-between rounded-card border border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-ink-secondary">
          <Check className="h-4 w-4 text-ok-dot" aria-hidden="true" />
          <span className="font-medium text-ink">Hàng đợi ngoại lệ đã xử lý xong</span>
        </div>
        <span className="font-mono text-xs text-ink-muted tabular-nums">0 chờ duyệt</span>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-card border border-line bg-surface">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-subtle sm:min-h-[44px]"
        aria-expanded={expanded}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ${
              expanded ? 'rotate-0' : '-rotate-90'
            }`}
            aria-hidden="true"
          />
          <span className="truncate text-sm font-semibold text-ink">
            Hàng đợi ngoại lệ ưu tiên
          </span>
          <StatusBadge tone="warn" label={`${pending.length} chờ xử lý`} compact mono />
        </div>
        <span className="hidden font-mono text-xs text-ink-muted sm:inline">
          Tức thì · Có hoàn tác
        </span>
      </button>

      <Collapsible open={expanded}>
        <div className="divide-y divide-line border-t border-line pl-3">
          {visible.map((item) => {
            const Icon =
              item.type === 'low_confidence'
                ? ShieldAlert
                : item.type === 'missing_out'
                ? AlertCircle
                : Clock;
            const iconColor =
              item.severity === 'high'
                ? 'text-bad-dot'
                : item.severity === 'medium'
                ? 'text-warn-dot'
                : 'text-ink-muted';

            return (
              <div
                key={item.id}
                className="ml-1 flex flex-col gap-3 border-l border-line py-3 pl-3.5 pr-4 transition-colors duration-150 hover:bg-subtle sm:flex-row sm:items-center sm:justify-between"
              >
                <button
                  type="button"
                  onClick={() => onInspectEmployee(item.employeeId)}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                >
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="truncate text-sm font-medium text-ink">
                        {item.employeeName}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">
                        {item.tier} ·{' '}
                        <CopyableValue value={item.employeeId} label="mã NV" className="font-mono text-[11px] text-ink-muted" />
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] text-ink-secondary">
                      <span className="font-medium text-ink">{TYPE_LABEL[item.type]}:</span>{' '}
                      {item.summary}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">{item.detail}</p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onApprove(item.id)}
                    className="min-w-[78px]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Duyệt
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onReject(item.id)}
                    className="min-w-[78px] text-ink-secondary"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Từ chối
                  </Button>
                </div>
              </div>
            );
          })}
          {pending.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="flex min-h-[44px] w-full items-center justify-center bg-subtle px-4 text-xs font-medium text-accent transition-colors duration-150 hover:bg-recessed sm:min-h-[40px]"
            >
              {showAll ? 'Thu gọn hàng đợi' : `Xem thêm ${hiddenCount} mục chờ xử lý`}
            </button>
          )}
        </div>
      </Collapsible>
    </section>
  );
};
