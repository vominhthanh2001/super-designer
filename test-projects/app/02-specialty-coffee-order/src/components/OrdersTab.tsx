import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Coffee, RefreshCw, RotateCcw } from 'lucide-react';
import {
  type ActiveOrder,
  BRANCHES,
  type PastOrder,
  formatVnd,
} from '../data/coffeeData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { PickupQrCode } from './ui/PickupQrCode';

interface OrdersTabProps {
  activeOrder: ActiveOrder | null;
  pastOrders: PastOrder[];
  onAdvanceOrderStep: () => void;
  onCompleteActiveOrder: () => void;
  onStartNewOrder: () => void;
  onReorderPast: (order: PastOrder) => void;
}

const PROGRESS_STEPS = [
  { label: 'Đã nhận đơn' },
  { label: 'Đang pha ly' },
  { label: 'Lấy tại quầy' },
];

export const OrdersTab: React.FC<OrdersTabProps> = ({
  activeOrder,
  pastOrders,
  onAdvanceOrderStep,
  onCompleteActiveOrder,
  onStartNewOrder,
  onReorderPast,
}) => {
  const [refreshState, setRefreshState] = useState<ButtonActionState>('idle');
  const [completeState, setCompleteState] = useState<ButtonActionState>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const activeBranch = activeOrder
    ? BRANCHES.find((b) => b.id === activeOrder.branchId) ?? BRANCHES[0]
    : null;

  const totalCups = activeOrder
    ? activeOrder.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const handleRefreshStep = () => {
    if (refreshState !== 'idle') return;
    setRefreshState('loading');
    const t1 = window.setTimeout(() => {
      onAdvanceOrderStep();
      setRefreshState('success');
      const t2 = window.setTimeout(() => setRefreshState('idle'), 900);
      timersRef.current.push(t2);
    }, 320);
    timersRef.current.push(t1);
  };

  const handleMarkPickedUp = () => {
    if (completeState !== 'idle') return;
    setCompleteState('loading');
    const t1 = window.setTimeout(() => {
      setCompleteState('success');
      const t2 = window.setTimeout(() => {
        onCompleteActiveOrder();
        setCompleteState('idle');
      }, 480);
      timersRef.current.push(t2);
    }, 260);
    timersRef.current.push(t1);
  };

  const isReadyAtCounter = activeOrder?.stepIndex === 2;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display-vi text-[22px] font-medium text-ink">Đơn hàng của bạn</h1>
        <p className="text-[13px] text-ink-secondary leading-[1.5]">
          {activeOrder && activeBranch
            ? isReadyAtCounter
              ? `Đồ uống đã xong tại ${activeBranch.name} — ghé lấy ngay nhé.`
              : `Theo dõi đơn đang pha tại ${activeBranch.name}.`
            : 'Xem đơn đang chờ nhận hoặc đặt lại ly bạn hay uống.'}
        </p>
      </div>

      {activeOrder && activeBranch ? (
        isReadyAtCounter ? (
          /* TEMPORAL PHASE 2: READY AT COUNTER — Giant Pickup Number + Scannable QR + Collapsible Receipt */
          <section
            aria-label="Phiếu nhận đồ uống tại quầy"
            className="rounded-card bg-surface-elevated border border-accent-border p-4 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft border border-accent-border px-2.5 py-1 text-[11.5px] font-medium text-accent leading-[1.45]">
                  Sẵn sàng tại quầy
                </span>
                <p className="text-[12px] text-ink-secondary leading-[1.45] pt-0.5">
                  Đọc số nhận đồ tại {activeBranch.name}
                </p>
                <p
                  className="font-mono text-[38px] font-semibold text-ink tracking-[-0.02em] leading-[1.1] tabular-nums"
                  aria-label={`Số nhận đồ ${activeOrder.pickupNumber}`}
                >
                  #{activeOrder.pickupNumber}
                </p>
              </div>

              <PickupQrCode
                seed={activeOrder.code}
                size={84}
                label={`Mã QR nhận đơn ${activeOrder.code}`}
              />
            </div>

            <div className="rounded-xl bg-surface-muted px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[48px]">
              <div className="min-w-0">
                <span className="block text-[11px] text-ink-secondary leading-[1.4]">
                  Mã đơn đầy đủ
                </span>
                <CopyableValue value={activeOrder.code} label="mã đơn hàng" mono />
              </div>
              <span className="font-mono text-[12px] text-ink-secondary tabular-nums shrink-0 text-right">
                Đặt lúc {activeOrder.placedAt}
              </span>
            </div>

            {/* Receipt tucked neatly in Collapsible so pickup pass stays glare-proof */}
            <div className="rounded-xl border border-line bg-canvas px-3 py-1">
              <Collapsible
                title={`Chi tiết ${totalCups} ly đã đặt`}
                meta={`Tổng ${formatVnd(activeOrder.total)} · Nhận tại ${activeBranch.shortName}`}
                indent
              >
                <div className="space-y-2.5">
                  {activeOrder.items.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-ink leading-[1.4]">
                          <span className="font-mono text-[12px] text-accent tabular-nums mr-1">
                            {item.quantity}×
                          </span>
                          {item.name}
                        </p>
                        <p className="text-[12px] text-ink-secondary leading-[1.45]">
                          {item.summary}
                        </p>
                      </div>
                      <span className="font-mono text-[12px] font-medium text-ink tabular-nums shrink-0 text-right">
                        {formatVnd(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                  {activeOrder.note && (
                    <p className="text-[12px] text-ink-secondary pt-1 leading-[1.45]">
                      Ghi chú: {activeOrder.note}
                    </p>
                  )}
                </div>
              </Collapsible>
            </div>

            <Button
              variant="primary"
              fullWidth
              actionState={completeState}
              leadingIcon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.7} />}
              onClick={handleMarkPickedUp}
            >
              Tôi đã nhận đồ uống
            </Button>
          </section>
        ) : (
          /* TEMPORAL PHASES 0 & 1: CONFIRMED / PREPARING — Verdict-First Wait Time + Calm Progress */
          <section
            aria-label="Đơn hàng đang chuẩn bị"
            className="rounded-card bg-surface-elevated border border-line-strong p-4 space-y-4"
          >
            {/* Verdict-First Hero Headline */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-accent leading-[1.4] tabular-nums">
                  <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span>{activeOrder.pickupWindow}</span>
                </span>
                <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
                  Đặt lúc {activeOrder.placedAt}
                </span>
              </div>

              <h2 className="font-display-vi text-[19px] font-medium text-ink">
                {activeOrder.stepIndex === 0
                  ? `Quầy đã nhận đơn ${totalCups} ly — sắp tới lượt pha`
                  : `Đang pha ${totalCups} ly cho bạn`}
              </h2>
              <p className="text-[13px] text-ink-secondary leading-[1.45]">
                {activeBranch.name} · {activeBranch.crowdNote}
              </p>
            </div>

            {/* Calm 3-Step Horizontal Progress */}
            <div className="grid grid-cols-3 gap-2 pt-0.5" aria-label="Tiến độ chuẩn bị">
              {PROGRESS_STEPS.map((step, index) => {
                const isDone = index < activeOrder.stepIndex;
                const isCurrent = index === activeOrder.stepIndex;
                return (
                  <div key={step.label} className="space-y-1.5">
                    <div
                      className={[
                        'h-1.5 w-full rounded-full transition-colors duration-200',
                        isDone ? 'bg-ink' : isCurrent ? 'bg-accent' : 'bg-ink/15',
                      ].join(' ')}
                    />
                    <span
                      className={[
                        'block text-[11.5px] leading-[1.45]',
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

            {/* Pickup code row */}
            <div className="flex items-center justify-between gap-2 py-2.5 border-y border-line min-h-[48px]">
              <div className="min-w-0">
                <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-secondary leading-[1.4]">
                  Mã nhận tại quầy
                </span>
                <CopyableValue value={activeOrder.code} label="mã đơn hàng" mono />
              </div>
              <div className="text-right shrink-0">
                <span className="block text-[11px] text-ink-secondary leading-[1.4]">Số gọi món</span>
                <span className="font-mono text-[16px] font-semibold text-ink tabular-nums">
                  #{activeOrder.pickupNumber}
                </span>
              </div>
            </div>

            {/* Ordered Items List (indented under heading) */}
            <div className="space-y-2">
              <h3 className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary tabular-nums">
                Món đã đặt ({totalCups} ly)
              </h3>
              <div className="ml-1 pl-3 border-l border-line space-y-2.5">
                {activeOrder.items.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="flex items-start justify-between gap-3"
                  >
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
              {activeOrder.discountApplied && (
                <p className="text-[12px] text-accent pl-1 leading-[1.45] tabular-nums">
                  Đã áp dụng ưu đãi: -{formatVnd(activeOrder.discountApplied.amount)}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
              <div>
                <span className="block text-[11px] text-ink-secondary leading-[1.4]">
                  Tổng thanh toán
                </span>
                <span className="font-mono text-[16px] font-semibold text-ink tabular-nums">
                  {formatVnd(activeOrder.total)}
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                actionState={refreshState}
                leadingIcon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />}
                onClick={handleRefreshStep}
              >
                Cập nhật tiến độ
              </Button>
            </div>
          </section>
        )
      ) : (
        <div className="rounded-card bg-surface-elevated border border-line p-6 text-center space-y-3">
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <Coffee className="h-5 w-5" strokeWidth={1.45} />
          </div>
          <p className="font-display-vi text-[18px] font-medium text-ink">
            Bạn chưa có đơn đang chờ
          </p>
          <p className="text-[13px] text-ink-secondary leading-[1.5]">
            Đặt trước vài phút để ghé quầy lấy ngay mà không cần đứng đợi.
          </p>
          <Button variant="primary" size="sm" onClick={onStartNewOrder}>
            Chọn đồ uống ngay
          </Button>
        </div>
      )}

      {/* Recent Completed Orders */}
      <div className="space-y-3">
        <h2 className="font-display-vi text-[18px] font-medium text-ink">Đơn đã nhận gần đây</h2>
        <div className="rounded-card bg-surface-elevated border border-line divide-y divide-line px-3.5">
          {pastOrders.map((order) => {
            const cups = order.items.reduce((s, i) => s + i.quantity, 0);
            return (
              <div key={order.code} className="py-1.5">
                <Collapsible
                  title={`${order.branchName} · ${cups} ly`}
                  meta={`${order.dateLabel} · ${formatVnd(order.total)}`}
                  indent
                >
                  <div className="space-y-2.5">
                    {order.items.map((item, i) => (
                      <div
                        key={`${order.code}-${i}`}
                        className="flex items-start justify-between gap-2"
                      >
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
            );
          })}
        </div>
      </div>
    </div>
  );
};
