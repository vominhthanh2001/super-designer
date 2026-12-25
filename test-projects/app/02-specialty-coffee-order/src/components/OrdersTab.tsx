import React, { useState } from 'react';
import { Clock, Coffee, RefreshCw, RotateCcw } from 'lucide-react';
import {
  type ActiveOrder,
  BRANCHES,
  PAST_ORDERS,
  type PastOrder,
  formatVnd,
} from '../data/coffeeData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';

interface OrdersTabProps {
  activeOrder: ActiveOrder | null;
  onAdvanceOrderStep: () => void;
  onStartNewOrder: () => void;
  onReorderPast: (order: PastOrder) => void;
}

const PROGRESS_STEPS = [
  { label: 'Đã nhận đơn', detail: 'Quầy đã xác nhận phiếu pha chế' },
  { label: 'Đang chiết xuất', detail: 'Barista đang cân hạt và pha thủ công' },
  { label: 'Sẵn sàng tại quầy', detail: 'Mời bạn đọc mã đơn tại bàn nhận đồ' },
];

export const OrdersTab: React.FC<OrdersTabProps> = ({
  activeOrder,
  onAdvanceOrderStep,
  onStartNewOrder,
  onReorderPast,
}) => {
  const [refreshState, setRefreshState] = useState<ButtonActionState>('idle');

  const activeBranch = activeOrder
    ? BRANCHES.find((b) => b.id === activeOrder.branchId) ?? BRANCHES[0]
    : null;

  const handleRefresh = () => {
    if (refreshState !== 'idle') return;
    setRefreshState('loading');
    window.setTimeout(() => {
      onAdvanceOrderStep();
      setRefreshState('success');
      window.setTimeout(() => setRefreshState('idle'), 1100);
    }, 340);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display-vi text-[22px] font-medium text-ink">Theo dõi đơn tại quầy</h1>
        <p className="text-[13px] text-ink-secondary leading-[1.5]">
          Cập nhật trực tiếp từng bước chiết xuất từ quầy pha chế.
        </p>
      </div>

      {activeOrder && activeBranch ? (
        <section
          aria-label="Đơn hàng đang thực hiện"
          className="rounded-card bg-surface-elevated border border-line-strong p-4 space-y-4"
        >
          {/* Order code row */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-line min-h-[48px]">
            <div className="min-w-0">
              <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-secondary">
                Mã nhận tại quầy
              </span>
              <CopyableValue
                value={activeOrder.code}
                label="mã đơn hàng"
                mono
                className="mt-0.5"
              />
            </div>
            <div className="text-right shrink-0">
              <span className="block font-mono text-[12px] text-accent font-medium tabular-nums">
                {activeOrder.pickupWindow}
              </span>
              <span className="block font-mono text-[11px] text-ink-secondary tabular-nums mt-0.5">
                Đặt lúc {activeOrder.placedAt}
              </span>
            </div>
          </div>

          {/* Calm 3-Step Horizontal Tracker */}
          <div className="space-y-3" aria-label="Tiến độ pha chế">
            <div className="grid grid-cols-3 gap-2">
              {PROGRESS_STEPS.map((step, index) => {
                const isDone = index < activeOrder.stepIndex;
                const isCurrent = index === activeOrder.stepIndex;
                return (
                  <div key={step.label} className="space-y-2">
                    <div
                      className={[
                        'h-1.5 w-full rounded-full transition-colors duration-200',
                        isDone
                          ? 'bg-ink'
                          : isCurrent
                            ? 'bg-accent'
                            : 'bg-ink/15',
                      ].join(' ')}
                    />
                    <span
                      className={[
                        'block text-[11px] leading-[1.45]',
                        isCurrent
                          ? 'font-semibold text-accent'
                          : isDone
                            ? 'font-medium text-ink'
                            : 'text-ink-tertiary',
                      ].join(' ')}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-surface-muted px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink leading-[1.45]">
                  {PROGRESS_STEPS[activeOrder.stepIndex].detail}
                </p>
                <p className="text-[12px] text-ink-secondary leading-[1.45] mt-0.5">
                  {activeBranch.name} · Barista {activeBranch.baristaLead}
                </p>
              </div>
              <Clock className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.5} aria-hidden="true" />
            </div>
          </div>

          {/* Ordered Items List */}
          <div className="space-y-2 pt-1">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary tabular-nums">
              Chi tiết phiếu ({activeOrder.items.reduce((s, i) => s + i.quantity, 0)} ly)
            </h2>
            <div className="ml-1 pl-3 border-l border-line space-y-2.5">
              {activeOrder.items.map((item, idx) => (
                <div key={`${item.name}-${idx}`} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-ink leading-[1.4]">
                      <span className="font-mono text-[12px] text-accent tabular-nums mr-1.5">
                        {item.quantity}×
                      </span>
                      {item.name}
                    </p>
                    <p className="text-[12px] text-ink-secondary leading-[1.45] mt-0.5">
                      {item.summary}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] font-medium text-ink tabular-nums shrink-0 text-right">
                    {formatVnd(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
            {activeOrder.note && (
              <p className="text-[12px] text-ink-secondary border-l-2 border-accent/35 pl-3 py-1 leading-[1.45]">
                Ghi chú: {activeOrder.note}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] text-ink-secondary">Tổng thanh toán</span>
              <span className="font-mono text-[16px] font-semibold text-ink tabular-nums">
                {formatVnd(activeOrder.total)}
              </span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              actionState={refreshState}
              leadingIcon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />}
              onClick={handleRefresh}
            >
              {activeOrder.stepIndex < 2 ? 'Cập nhật bước' : 'Đặt lượt mới'}
            </Button>
          </div>
        </section>
      ) : (
        <div className="rounded-card bg-surface-elevated border border-line p-6 text-center space-y-3">
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <Coffee className="h-5 w-5" strokeWidth={1.4} />
          </div>
          <p className="font-display-vi text-[17px] font-medium text-ink">
            Chưa có đơn đang pha chế
          </p>
          <p className="text-[13px] text-ink-secondary leading-[1.5]">
            Đặt trước từ thực đơn để quầy chuẩn bị sẵn ngay khi bạn tới.
          </p>
          <Button variant="primary" size="sm" onClick={onStartNewOrder}>
            Mở thực đơn hôm nay
          </Button>
        </div>
      )}

      {/* Past Orders Collapsible Ledger (Tier 2: instant mount, Collapsible owns disclosure motion) */}
      <div className="space-y-3">
        <h2 className="font-display-vi text-[18px] font-medium text-ink">Đơn gần đây</h2>
        <div className="rounded-card bg-surface-elevated border border-line divide-y divide-line px-3.5">
          {PAST_ORDERS.map((order) => (
            <div key={order.code} className="py-1.5">
              <Collapsible
                title={`${order.branchName} · ${order.code}`}
                meta={`${order.dateLabel} · ${formatVnd(order.total)}`}
                indent
              >
                <div className="space-y-2.5">
                  {order.items.map((item, i) => (
                    <div key={`${order.code}-${i}`} className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-ink leading-[1.4]">
                          {item.quantity}× {item.name}
                        </p>
                        <p className="text-[12px] text-ink-secondary leading-[1.45]">
                          {item.summary}
                        </p>
                      </div>
                      <span className="font-mono text-[12px] text-ink tabular-nums shrink-0 text-right">
                        {formatVnd(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      leadingIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />}
                      onClick={() => onReorderPast(order)}
                    >
                      Đặt lại vào giỏ
                    </Button>
                  </div>
                </div>
              </Collapsible>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
