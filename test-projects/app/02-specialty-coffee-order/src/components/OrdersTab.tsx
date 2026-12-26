import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Coffee, QrCode, RefreshCw, RotateCcw } from 'lucide-react';
import {
  type ActiveOrder,
  BRANCHES,
  type PastOrder,
  formatUsd,
} from '../data/coffeeData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { PickupQrCode } from './ui/PickupQrCode';
import { useRetainedValue } from './ui/useRetainedValue';

interface OrdersTabProps {
  activeOrder: ActiveOrder | null;
  pastOrders: PastOrder[];
  onAdvanceOrderStep: () => void;
  onCompleteActiveOrder: () => void;
  onStartNewOrder: () => void;
  onReorderPast: (order: PastOrder, triggerEl?: HTMLElement | null) => void;
}

const PROGRESS_STEPS = [
  { label: 'Received' },
  { label: 'Brewing' },
  { label: 'Ready at bar' },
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
  const [qrSheetOpen, setQrSheetOpen] = useState(false);
  const timersRef = useRef<number[]>([]);

  const retainedOrder = useRetainedValue(activeOrder);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const activeBranch = activeOrder
    ? BRANCHES.find((b) => b.id === activeOrder.branchId) ?? BRANCHES[0]
    : null;
  const sheetBranch = retainedOrder
    ? BRANCHES.find((b) => b.id === retainedOrder.branchId) ?? BRANCHES[0]
    : BRANCHES[0];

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
        setQrSheetOpen(false);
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
        <h1 className="font-display-editorial text-[22px] font-medium text-ink">Your orders</h1>
        <p className="text-[13px] text-ink-secondary leading-[1.5]">
          {activeOrder && activeBranch
            ? isReadyAtCounter
              ? `Your drinks are waiting at ${activeBranch.name} — head to pickup.`
              : `Live progress from the bar at ${activeBranch.name}.`
            : 'Track active pickups or reorder a recent favorite in one tap.'}
        </p>
      </div>

      {activeOrder && activeBranch ? (
        isReadyAtCounter ? (
          /* TEMPORAL PHASE 2: READY AT BAR — Giant Pickup Number + Scannable QR + Collapsible Receipt */
          <section
            aria-label="Bar pickup pass"
            className="rounded-card bg-surface-elevated border border-accent-border p-4 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft border border-accent-border px-2.5 py-1 text-[11.5px] font-medium text-accent leading-[1.45]">
                  Ready at the bar
                </span>
                <p className="text-[12px] text-ink-secondary leading-[1.45] pt-0.5">
                  Show pass at {activeBranch.name}
                </p>
                <p
                  className="font-mono text-[38px] font-semibold text-ink tracking-[-0.02em] leading-[1.1] tabular-nums"
                  aria-label={`Pickup number ${activeOrder.pickupNumber}`}
                >
                  #{activeOrder.pickupNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setQrSheetOpen(true)}
                aria-label={`Expand pickup QR pass ${activeOrder.code}`}
                className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.985] transition-transform duration-150"
              >
                <PickupQrCode
                  seed={activeOrder.code}
                  size={84}
                  label={`Pickup QR code for order ${activeOrder.code}`}
                />
              </button>
            </div>

            <div className="rounded-xl bg-surface-muted px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[48px]">
              <div className="min-w-0">
                <span className="block text-[11px] text-ink-secondary leading-[1.4]">
                  Order reference
                </span>
                <CopyableValue value={activeOrder.code} label="order code" mono />
              </div>
              <span className="font-mono text-[12px] text-ink-secondary tabular-nums shrink-0 text-right">
                Placed {activeOrder.placedAt}
              </span>
            </div>

            {/* Receipt tucked neatly in Collapsible so pickup pass stays glare-proof */}
            <div className="rounded-xl border border-line bg-canvas px-3 py-1">
              <Collapsible
                title={`Order details · ${totalCups} ${totalCups === 1 ? 'cup' : 'cups'}`}
                meta={`Total ${formatUsd(activeOrder.total)} · ${activeBranch.shortName}`}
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
                        {formatUsd(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                  {activeOrder.note && (
                    <p className="text-[12px] text-ink-secondary pt-1 leading-[1.45]">
                      Note: {activeOrder.note}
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
              I&apos;ve picked up my order
            </Button>
          </section>
        ) : (
          /* TEMPORAL PHASES 0 & 1: CONFIRMED / BREWING — Verdict-First Wait Time + Calm Progress */
          <section
            aria-label="Order in progress"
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
                  Placed {activeOrder.placedAt}
                </span>
              </div>

              <h2 className="font-display-editorial text-[19px] font-medium text-ink">
                {activeOrder.stepIndex === 0
                  ? `Order received — ${totalCups} ${totalCups === 1 ? 'cup' : 'cups'} up next`
                  : `Brewing your ${totalCups} ${totalCups === 1 ? 'drink' : 'drinks'}`}
              </h2>
              <p className="text-[13px] text-ink-secondary leading-[1.45]">
                {activeBranch.name} · {activeBranch.crowdNote}
              </p>
            </div>

            {/* Calm 3-Step Horizontal Progress */}
            <div className="grid grid-cols-3 gap-2 pt-0.5" aria-label="Brewing progress">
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

            {/* Pickup code row + Pickup QR Sheet trigger */}
            <div className="flex items-center justify-between gap-2 py-2.5 border-y border-line min-h-[48px]">
              <div className="min-w-0">
                <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-secondary leading-[1.4]">
                  Pickup code
                </span>
                <CopyableValue value={activeOrder.code} label="order code" mono />
              </div>
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={<QrCode className="h-3.5 w-3.5 text-accent" strokeWidth={1.6} />}
                onClick={() => setQrSheetOpen(true)}
                className="shrink-0 font-mono tabular-nums"
              >
                QR · #{activeOrder.pickupNumber}
              </Button>
            </div>

            {/* Ordered Items List (indented under heading) */}
            <div className="space-y-2">
              <h3 className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-secondary tabular-nums">
                Ordered ({totalCups} {totalCups === 1 ? 'cup' : 'cups'})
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
                      {formatUsd(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
              {activeOrder.note && (
                <p className="text-[12px] text-ink-secondary border-l-2 border-accent/35 pl-3 py-1 leading-[1.45]">
                  Note: {activeOrder.note}
                </p>
              )}
              {activeOrder.discountApplied && (
                <p className="text-[12px] text-accent pl-1 leading-[1.45] tabular-nums">
                  Reward applied: -{formatUsd(activeOrder.discountApplied.amount)}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
              <div>
                <span className="block text-[11px] text-ink-secondary leading-[1.4]">
                  Total paid
                </span>
                <span className="font-mono text-[16px] font-semibold text-ink tabular-nums">
                  {formatUsd(activeOrder.total)}
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                actionState={refreshState}
                leadingIcon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />}
                onClick={handleRefreshStep}
              >
                Refresh status
              </Button>
            </div>
          </section>
        )
      ) : (
        <div className="rounded-card bg-surface-elevated border border-line p-6 text-center space-y-3">
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <Coffee className="h-5 w-5" strokeWidth={1.45} />
          </div>
          <p className="font-display-editorial text-[18px] font-medium text-ink">
            No active pickup orders
          </p>
          <p className="text-[13px] text-ink-secondary leading-[1.5]">
            Order a few minutes ahead and walk straight to the pickup shelf.
          </p>
          <Button variant="primary" size="sm" onClick={onStartNewOrder}>
            Browse drinks
          </Button>
        </div>
      )}

      {/* Recent Completed Orders */}
      <div className="space-y-3">
        <h2 className="font-display-editorial text-[18px] font-medium text-ink">Recent pickups</h2>
        <div className="rounded-card bg-surface-elevated border border-line divide-y divide-line px-3.5">
          {pastOrders.map((order) => {
            const cups = order.items.reduce((s, i) => s + i.quantity, 0);
            return (
              <div key={order.code} className="py-1.5">
                <Collapsible
                  title={`${order.branchName} · ${cups} ${cups === 1 ? 'cup' : 'cups'}`}
                  meta={`${order.dateLabel} · ${formatUsd(order.total)}`}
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
                          {formatUsd(item.lineTotal)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        leadingIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />}
                        onClick={(e) => onReorderPast(order, e.currentTarget)}
                      >
                        Reorder to bag
                      </Button>
                    </div>
                  </div>
                </Collapsible>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pickup QR Pass Sheet (retains content cleanly during exit transition) */}
      {retainedOrder && (
        <OverlaySurface
          open={qrSheetOpen}
          onClose={() => setQrSheetOpen(false)}
          title="Pickup QR pass"
          subtitle={`${sheetBranch.name} · ${retainedOrder.pickupWindow}`}
          footer={
            <Button variant="secondary" fullWidth onClick={() => setQrSheetOpen(false)}>
              Done
            </Button>
          }
        >
          <div className="flex flex-col items-center text-center space-y-4 py-2">
            <div className="space-y-1">
              <span className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-secondary">
                Bar call number
              </span>
              <p className="font-mono text-[40px] font-semibold text-ink tracking-[-0.02em] leading-[1.08] tabular-nums">
                #{retainedOrder.pickupNumber}
              </p>
            </div>

            <PickupQrCode
              seed={retainedOrder.code}
              size={156}
              label={`Scannable pickup QR code ${retainedOrder.code}`}
            />

            <div className="w-full rounded-xl bg-surface-elevated border border-line px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="text-left min-w-0">
                <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-secondary leading-[1.4]">
                  Order code
                </span>
                <span className="font-mono text-[13px] font-medium text-ink tabular-nums">
                  {retainedOrder.code}
                </span>
              </div>
              <span className="font-mono text-[12px] text-accent font-medium tabular-nums shrink-0">
                {retainedOrder.stepIndex === 2 ? 'Ready at bar' : 'Brewing now'}
              </span>
            </div>

            <p className="text-[12.5px] text-ink-secondary max-w-[260px] leading-[1.5]">
              Scan at the {sheetBranch.shortName} pickup shelf or mention order #{retainedOrder.pickupNumber}.
            </p>
          </div>
        </OverlaySurface>
      )}
    </div>
  );
};
