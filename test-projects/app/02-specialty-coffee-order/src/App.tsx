import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Clock,
  Coffee,
  type LucideIcon,
  ShoppingBag,
  UserRound,
  WifiOff,
} from 'lucide-react';
import { CartCheckoutSheet } from './components/CartCheckoutSheet';
import { DrinkCustomizeSheet } from './components/DrinkCustomizeSheet';
import { MemberTab } from './components/MemberTab';
import { MenuTab } from './components/MenuTab';
import { OrdersTab } from './components/OrdersTab';
import { RewardsTab } from './components/RewardsTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { PageTransition } from './components/ui/PageTransition';
import { StoreCombobox } from './components/ui/StoreCombobox';
import { bounceReceiver, launchParabolicFlyToken } from './components/ui/flyToTarget';
import { useSmoothScroll } from './components/ui/useSmoothScroll';
import {
  type ActiveOrder,
  BRANCHES,
  type CartItem,
  type DrinkItem,
  INITIAL_ACTIVE_ORDER,
  INITIAL_PAST_ORDERS,
  MEMBER_REWARDS,
  MILK_OPTIONS,
  type PastOrder,
  SIGNATURE_DRINKS,
  SIZE_OPTIONS,
  SUGAR_OPTIONS,
  type SugarOptionId,
  TEMP_OPTIONS,
  formatUsd,
  optionLabel,
} from './data/coffeeData';

type AppTab = 'menu' | 'orders' | 'rewards' | 'member';

const NAV_TABS: { id: AppTab; label: string; icon: LucideIcon }[] = [
  { id: 'menu', label: 'Menu', icon: Coffee },
  { id: 'orders', label: 'Orders', icon: Clock },
  { id: 'rewards', label: 'Rewards', icon: Award },
  { id: 'member', label: 'Account', icon: UserRound },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('menu');
  const [branchId, setBranchId] = useState<string>(BRANCHES[0].id);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [isLoadingBranch, setIsLoadingBranch] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);

  const [isOffline, setIsOffline] = useState<boolean>(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  const [preferredSugar, setPreferredSugar] = useState<SugarOptionId>('30');
  const [selectedDrink, setSelectedDrink] = useState<DrinkItem | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(INITIAL_ACTIVE_ORDER);
  const [pastOrders, setPastOrders] = useState<PastOrder[]>(INITIAL_PAST_ORDERS);
  const [stampCount, setStampCount] = useState(5);
  const [redeemedIds, setRedeemedIds] = useState<string[]>([]);
  const [usedVoucherIds, setUsedVoucherIds] = useState<string[]>([]);

  const scrollRef = useRef<HTMLElement>(null);
  const branchTimerRef = useRef<number | null>(null);
  const cartDockRef = useRef<HTMLButtonElement>(null);
  const cartBadgeRef = useRef<HTMLSpanElement>(null);
  const ordersBadgeRef = useRef<HTMLSpanElement>(null);

  useSmoothScroll(scrollRef);

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      if (branchTimerRef.current !== null) window.clearTimeout(branchTimerRef.current);
    };
  }, []);

  const currentBranch = useMemo(
    () => BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0],
    [branchId]
  );

  const availableVouchers = useMemo(
    () =>
      MEMBER_REWARDS.filter(
        (reward) => redeemedIds.includes(reward.id) && !usedVoucherIds.includes(reward.id)
      ),
    [redeemedIds, usedVoucherIds]
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [activeTab]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const activeOrderCups = activeOrder
    ? activeOrder.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const triggerFlyToBag = (triggerEl?: HTMLElement | null) => {
    launchParabolicFlyToken(triggerEl ?? null, cartBadgeRef.current, {
      dockEl: cartDockRef.current,
      targetOffsetY: cartCount === 0 ? -12 : 0,
    });
  };

  const handleBranchChange = (nextBranchId: string) => {
    if (nextBranchId === branchId) return;
    if (branchTimerRef.current !== null) window.clearTimeout(branchTimerRef.current);
    setBranchId(nextBranchId);
    setHasLoadError(false);
    setIsLoadingBranch(true);
    branchTimerRef.current = window.setTimeout(() => {
      setIsLoadingBranch(false);
      branchTimerRef.current = null;
    }, 420);
  };

  const handleAddToCart = (newItem: CartItem, triggerEl?: HTMLElement | null) => {
    if (triggerEl) {
      triggerFlyToBag(triggerEl);
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.key === newItem.key);
      if (existing) {
        return prev.map((item) =>
          item.key === newItem.key
            ? { ...item, quantity: Math.min(10, item.quantity + newItem.quantity) }
            : item
        );
      }
      return [...prev, newItem];
    });
  };

  const handleQuickAddDrink = (drink: DrinkItem, triggerEl?: HTMLElement | null) => {
    if (drink.availabilityTone === 'sold-out') return;
    if (triggerEl) {
      triggerFlyToBag(triggerEl);
    }

    const sugar = drink.defaultSugar === '0' ? '0' : preferredSugar;
    const milkKey = drink.supportsMilk ? drink.defaultMilk : 'none';
    const defaultKey = `${drink.id}|${drink.defaultSize}|${drink.defaultTemp}|${sugar}|${milkKey}`;
    const sizeExtra = SIZE_OPTIONS.find((s) => s.id === drink.defaultSize)?.extraPrice ?? 0;
    const milkExtra = drink.supportsMilk
      ? (MILK_OPTIONS.find((m) => m.id === drink.defaultMilk)?.extraPrice ?? 0)
      : 0;

    setCart((prev) => {
      const matchingByDrink = prev.filter((item) => item.drinkId === drink.id);
      if (matchingByDrink.length === 1) {
        const only = matchingByDrink[0];
        return prev.map((item) =>
          item.key === only.key
            ? { ...item, quantity: Math.min(10, item.quantity + 1) }
            : item
        );
      }
      const existingDefault = prev.find((item) => item.key === defaultKey);
      if (existingDefault) {
        return prev.map((item) =>
          item.key === defaultKey
            ? { ...item, quantity: Math.min(10, item.quantity + 1) }
            : item
        );
      }
      return [
        ...prev,
        {
          key: defaultKey,
          drinkId: drink.id,
          drinkName: drink.name,
          artwork: drink.artwork,
          size: drink.defaultSize,
          temp: drink.defaultTemp,
          sugar,
          milk: drink.supportsMilk ? drink.defaultMilk : null,
          unitPrice: drink.basePrice + sizeExtra + milkExtra,
          quantity: 1,
        },
      ];
    });
  };

  const handleDecrementDrink = (drink: DrinkItem) => {
    setCart((prev) => {
      let targetIndex = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].drinkId === drink.id) {
          targetIndex = i;
          break;
        }
      }
      if (targetIndex === -1) return prev;
      return prev
        .map((item, idx) =>
          idx === targetIndex ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0);
    });
  };

  const handleUpdateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(10, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleSubmitOrder = ({
    pickupWindow,
    note,
    voucherId,
  }: {
    pickupWindow: string;
    note: string;
    voucherId: string | null;
  }) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const pickupNumber = String(100 + Math.floor(Math.random() * 899));
    const cupsEarned = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const appliedVoucher = voucherId
      ? availableVouchers.find((v) => v.id === voucherId) ?? null
      : null;
    const discountAmount = appliedVoucher
      ? Math.min(subtotal, appliedVoucher.discountAmount)
      : 0;
    const finalTotal = Math.max(0, subtotal - discountAmount);

    const nextOrder: ActiveOrder = {
      code: `AL-2612-${pickupNumber}`,
      pickupNumber,
      branchId: currentBranch.id,
      pickupWindow,
      placedAt: `${hh}:${mm}`,
      stepIndex: 0,
      note: note || undefined,
      discountApplied:
        appliedVoucher && discountAmount > 0
          ? { title: appliedVoucher.title, amount: discountAmount }
          : undefined,
      items: cart.map((item) => ({
        name: item.drinkName,
        summary: [
          optionLabel(SIZE_OPTIONS, item.size),
          optionLabel(TEMP_OPTIONS, item.temp, true),
          optionLabel(SUGAR_OPTIONS, item.sugar, true),
          item.milk ? optionLabel(MILK_OPTIONS, item.milk) : null,
        ]
          .filter(Boolean)
          .join(' · '),
        quantity: item.quantity,
        lineTotal: item.unitPrice * item.quantity,
      })),
      total: finalTotal,
    };

    if (appliedVoucher) {
      setUsedVoucherIds((prev) =>
        prev.includes(appliedVoucher.id) ? prev : [...prev, appliedVoucher.id]
      );
    }

    setActiveOrder(nextOrder);
    setStampCount((prev) => prev + cupsEarned);
    setCart([]);
    setCartOpen(false);
    setActiveTab('orders');
    requestAnimationFrame(() => {
      bounceReceiver(ordersBadgeRef.current);
    });
  };

  const handleAdvanceOrderStep = () => {
    if (!activeOrder) return;
    if (activeOrder.stepIndex < 2) {
      setActiveOrder({
        ...activeOrder,
        stepIndex: (activeOrder.stepIndex + 1) as 0 | 1 | 2,
      });
    }
  };

  const handleCompleteActiveOrder = () => {
    if (!activeOrder) return;
    const branch = BRANCHES.find((b) => b.id === activeOrder.branchId) ?? currentBranch;
    const archived: PastOrder = {
      code: activeOrder.code,
      dateLabel: `Today · ${activeOrder.placedAt}`,
      branchName: branch.name,
      total: activeOrder.total,
      items: activeOrder.items,
    };
    setPastOrders((prev) => [archived, ...prev.filter((o) => o.code !== archived.code)]);
    setActiveOrder(null);
  };

  const handleReorderPast = (order: PastOrder, triggerEl?: HTMLElement | null) => {
    const first = order.items[0];
    const matched = SIGNATURE_DRINKS.find((d) => d.name === first?.name) ?? SIGNATURE_DRINKS[0];
    if (matched.availabilityTone === 'sold-out') {
      setActiveTab('menu');
      return;
    }
    handleQuickAddDrink(matched, triggerEl);
  };

  const handleRedeemReward = (rewardId: string, cost: number) => {
    setStampCount((prev) => Math.max(0, prev - cost));
    setRedeemedIds((prev) => (prev.includes(rewardId) ? prev : [...prev, rewardId]));
  };

  return (
    <div
      data-audience="consumer"
      data-surface-mode="experience"
      data-motion-style="architectural-editorial"
      className="w-full h-[100dvh] sm:min-h-[100dvh] sm:py-6 sm:px-4 bg-canvas sm:bg-backdrop flex items-center justify-center overflow-x-clip"
    >
      {/* Mobile Phone Shell: full-bleed on <640px, calibrated 430x844 frame on >=640px */}
      <div className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas overflow-hidden flex flex-col relative">
        {/* Clean Single-Row Mobile Consumer Header: 1 Brand Anchor + 1 Portaled Store Combobox */}
        <header className="shrink-0 relative z-30 bg-canvas border-b border-line pt-safe px-4 pb-2.5">
          <div className="flex items-center justify-between gap-2 min-h-[44px]">
            <BrandLogo compact />

            <StoreCombobox
              branches={BRANCHES}
              selectedBranchId={branchId}
              open={branchMenuOpen}
              onOpenChange={setBranchMenuOpen}
              onSelectBranch={handleBranchChange}
            />
          </div>
        </header>

        {/* Calm Passive Offline Banner (appears ONLY when offline — zero dev chrome in header) */}
        {isOffline && (
          <div
            role="status"
            className="shrink-0 bg-surface-muted border-b border-line px-4 py-2 flex items-center gap-2 text-[12.5px] text-ink leading-[1.4]"
          >
            <WifiOff className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>You&apos;re offline — your bag and member pass are safely saved.</span>
          </div>
        )}

        {/* Scrollable Content Region */}
        <main
          ref={scrollRef}
          className={`flex-1 min-h-0 overflow-y-auto overscroll-contain phone-scroll px-4 pt-3.5 ${
            cartCount > 0 ? 'pb-24' : 'pb-6'
          }`}
        >
          <PageTransition transitionKey={activeTab}>
            {activeTab === 'menu' && (
              <MenuTab
                branch={currentBranch}
                cart={cart}
                isLoadingBranch={isLoadingBranch}
                hasLoadError={hasLoadError}
                onRetryLoad={() => {
                  setHasLoadError(false);
                  setIsLoadingBranch(false);
                }}
                onSelectDrink={(drink) => setSelectedDrink(drink)}
                onQuickAddDrink={handleQuickAddDrink}
                onDecrementDrink={handleDecrementDrink}
              />
            )}

            {activeTab === 'orders' && (
              <OrdersTab
                activeOrder={activeOrder}
                pastOrders={pastOrders}
                onAdvanceOrderStep={handleAdvanceOrderStep}
                onCompleteActiveOrder={handleCompleteActiveOrder}
                onStartNewOrder={() => setActiveTab('menu')}
                onReorderPast={handleReorderPast}
              />
            )}

            {activeTab === 'rewards' && (
              <RewardsTab
                beanBalance={stampCount}
                redeemedIds={redeemedIds}
                usedVoucherIds={usedVoucherIds}
                onRedeemReward={handleRedeemReward}
              />
            )}

            {activeTab === 'member' && (
              <MemberTab
                stampCount={stampCount}
                branch={currentBranch}
                preferredSugar={preferredSugar}
                onChangePreferredSugar={setPreferredSugar}
                onOpenBranchPicker={() => setBranchMenuOpen(true)}
              />
            )}
          </PageTransition>
        </main>

        {/* Floating Thumb-Zone Cart Dock above Bottom Nav: GPU-only transform + opacity */}
        <div
          aria-hidden={cartCount === 0}
          className={[
            'pointer-events-none absolute left-4 right-4 z-20 ed-cart-dock',
            'bottom-[calc(max(8px,env(safe-area-inset-bottom,0px))+64px)]',
            cartCount > 0
              ? 'opacity-100 translate-y-0 visible'
              : 'opacity-0 translate-y-3 invisible',
          ].join(' ')}
        >
          <button
            ref={cartDockRef}
            type="button"
            tabIndex={cartCount > 0 ? 0 : -1}
            onClick={() => setCartOpen(true)}
            className={[
              'w-full min-h-[52px] px-3.5 py-2 rounded-2xl bg-accent hover:bg-accent-hover active:scale-[0.99] text-accent-ink shadow-dock',
              'border border-white/15 flex items-center justify-between gap-3 transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
              cartCount > 0 ? 'pointer-events-auto' : 'pointer-events-none',
            ].join(' ')}
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <span
                ref={cartBadgeRef}
                className="h-8 min-w-[32px] px-2 rounded-xl bg-white/15 inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span className="font-mono text-[13px] font-semibold tabular-nums leading-[1.3]">
                  {cartCount}
                </span>
              </span>
              <span className="text-[14px] font-medium leading-[1.4] truncate">
                View bag · {cartCount === 1 ? '1 cup' : `${cartCount} cups`}
              </span>
            </span>
            <span className="font-mono text-[14px] font-semibold tabular-nums shrink-0 leading-[1.4]">
              {formatUsd(cartTotal)}
            </span>
          </button>
        </div>

        {/* 4-Tab Bottom Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="shrink-0 z-20 bg-surface-elevated border-t border-line px-2 pt-1.5 pb-safe-nav min-h-[56px]"
        >
          <div className="grid grid-cols-4 gap-1">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const showActiveOrderBadge = tab.id === 'orders' && Boolean(activeOrder);

              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(tab.id)}
                  className={[
                    'relative min-h-[48px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 leading-[1.4]',
                    'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                    isActive
                      ? 'text-accent bg-accent-soft font-semibold'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface-muted font-medium',
                  ].join(' ')}
                >
                  <span className="relative inline-flex items-center justify-center">
                    <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 1.7 : 1.45} />
                  </span>
                  <span className="text-[11px] leading-[1.4] tracking-[0.01em] whitespace-nowrap">
                    {tab.label}
                  </span>
                  {showActiveOrderBadge && (
                    <span
                      ref={ordersBadgeRef}
                      aria-hidden="true"
                      className="absolute top-1 right-[calc(50%-20px)] min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-accent-ink font-mono text-[10px] font-semibold leading-none inline-flex items-center justify-center tabular-nums"
                    >
                      {activeOrderCups}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Sheets contained cleanly inside the phone shell */}
        <DrinkCustomizeSheet
          drink={selectedDrink}
          preferredSugar={preferredSugar}
          onClose={() => setSelectedDrink(null)}
          onAddToCart={handleAddToCart}
        />

        <CartCheckoutSheet
          open={cartOpen}
          isOffline={isOffline}
          onClose={() => setCartOpen(false)}
          items={cart}
          branch={currentBranch}
          availableVouchers={availableVouchers}
          onUpdateQty={handleUpdateCartQty}
          onClearCart={() => setCart([])}
          onSubmitOrder={handleSubmitOrder}
        />
      </div>
    </div>
  );
};

export default App;
