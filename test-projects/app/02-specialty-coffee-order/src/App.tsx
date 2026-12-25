import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  ChevronDown,
  Clock,
  Coffee,
  type LucideIcon,
  MapPin,
  ShoppingBag,
  UserRound,
  WifiOff,
} from 'lucide-react';
import { BranchPickerSheet } from './components/BranchPickerSheet';
import { CartCheckoutSheet } from './components/CartCheckoutSheet';
import { DrinkCustomizeSheet } from './components/DrinkCustomizeSheet';
import { MemberTab } from './components/MemberTab';
import { MenuTab } from './components/MenuTab';
import { OrdersTab } from './components/OrdersTab';
import { RewardsTab } from './components/RewardsTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { PageTransition } from './components/ui/PageTransition';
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
  formatVnd,
  optionLabel,
} from './data/coffeeData';

type AppTab = 'menu' | 'orders' | 'rewards' | 'member';

const NAV_TABS: { id: AppTab; label: string; icon: LucideIcon }[] = [
  { id: 'menu', label: 'Thực đơn', icon: Coffee },
  { id: 'orders', label: 'Đơn hàng', icon: Clock },
  { id: 'rewards', label: 'Tích điểm', icon: Award },
  { id: 'member', label: 'Tài khoản', icon: UserRound },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('menu');
  const [branchId, setBranchId] = useState<string>(BRANCHES[0].id);
  const [branchSheetOpen, setBranchSheetOpen] = useState(false);
  const [isLoadingBranch, setIsLoadingBranch] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);

  const [browserOffline, setBrowserOffline] = useState<boolean>(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [simulatedOffline, setSimulatedOffline] = useState(false);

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
  useSmoothScroll(scrollRef);

  const isOffline = browserOffline || simulatedOffline;

  useEffect(() => {
    const goOnline = () => setBrowserOffline(false);
    const goOffline = () => setBrowserOffline(true);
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

  const handleAddToCart = (newItem: CartItem) => {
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

  const handleQuickAddDrink = (drink: DrinkItem) => {
    if (drink.availabilityTone === 'sold-out') return;
    const sugar = drink.defaultSugar === '0' ? '0' : preferredSugar;
    const milkKey = drink.supportsMilk ? drink.defaultMilk : 'none';
    const sizeExtra = SIZE_OPTIONS.find((s) => s.id === drink.defaultSize)?.extraPrice ?? 0;
    const milkExtra = drink.supportsMilk
      ? (MILK_OPTIONS.find((m) => m.id === drink.defaultMilk)?.extraPrice ?? 0)
      : 0;

    handleAddToCart({
      key: `${drink.id}|${drink.defaultSize}|${drink.defaultTemp}|${sugar}|${milkKey}`,
      drinkId: drink.id,
      drinkName: drink.name,
      artwork: drink.artwork,
      size: drink.defaultSize,
      temp: drink.defaultTemp,
      sugar,
      milk: drink.supportsMilk ? drink.defaultMilk : null,
      unitPrice: drink.basePrice + sizeExtra + milkExtra,
      quantity: 1,
    });
  };

  const handleUpdateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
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
      code: `HM-2612-${pickupNumber}`,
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
      dateLabel: `Hôm nay · ${activeOrder.placedAt}`,
      branchName: branch.name,
      total: activeOrder.total,
      items: activeOrder.items,
    };
    setPastOrders((prev) => [archived, ...prev.filter((o) => o.code !== archived.code)]);
    setActiveOrder(null);
  };

  const handleReorderPast = (order: PastOrder) => {
    const first = order.items[0];
    const matched = SIGNATURE_DRINKS.find((d) => d.name === first?.name) ?? SIGNATURE_DRINKS[0];
    if (matched.availabilityTone === 'sold-out') {
      setActiveTab('menu');
      return;
    }
    handleQuickAddDrink(matched);
    setCartOpen(true);
  };

  const handleRedeemReward = (rewardId: string, cost: number) => {
    setStampCount((prev) => Math.max(0, prev - cost));
    setRedeemedIds((prev) => (prev.includes(rewardId) ? prev : [...prev, rewardId]));
  };

  const handleResetDemo = () => {
    setSimulatedOffline(false);
    setHasLoadError(false);
    setIsLoadingBranch(false);
    setActiveOrder(INITIAL_ACTIVE_ORDER);
    setPastOrders(INITIAL_PAST_ORDERS);
    setStampCount(5);
    setRedeemedIds([]);
    setUsedVoucherIds([]);
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div
      data-audience="consumer"
      data-surface-mode="experience"
      data-motion-style="architectural-editorial"
      className="w-full h-[100dvh] sm:min-h-[100dvh] sm:py-6 sm:px-4 bg-canvas sm:bg-backdrop flex items-center justify-center overflow-x-clip"
    >
      {/* Mobile Phone Shell: full-bleed on <640px, calibrated 430x844 frame on >=640px */}
      <div className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas overflow-hidden flex flex-col relative">
        {/* Clean Single-Row Mobile Consumer Header: 1 Brand Anchor + 1 Pickup Counter Action */}
        <header className="shrink-0 relative z-30 bg-canvas border-b border-line pt-safe px-4 pb-2.5">
          <div className="flex items-center justify-between gap-2 min-h-[44px]">
            <BrandLogo compact />

            <button
              type="button"
              onClick={() => setBranchSheetOpen(true)}
              aria-label={`Đổi quầy nhận đồ, đang chọn ${currentBranch.name}`}
              className="h-11 min-h-[44px] max-w-[225px] px-3 py-1.5 rounded-full bg-surface-elevated border border-line-strong hover:border-ink/30 active:scale-[0.985] inline-flex items-center gap-1.5 text-[13px] leading-[1.4] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 shrink-0"
            >
              <MapPin className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.65} aria-hidden="true" />
              <span className="font-medium text-ink truncate">{currentBranch.shortName}</span>
              <span className="font-mono text-[12px] text-accent tabular-nums shrink-0">
                · {currentBranch.waitLabel}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 text-ink-secondary shrink-0"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </button>
          </div>
        </header>

        {/* Calm Passive Offline Banner (appears ONLY when offline — zero dev chrome in header) */}
        {isOffline && (
          <div
            role="status"
            className="shrink-0 bg-surface-muted border-b border-line px-4 py-2 flex items-center gap-2 text-[12.5px] text-ink leading-[1.4]"
          >
            <WifiOff className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Đang mất mạng — giỏ hàng và thẻ điểm của bạn vẫn an toàn.</span>
          </div>
        )}

        {/* Scrollable Content Region */}
        <main
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain phone-scroll px-4 pt-4 pb-6"
        >
          <PageTransition transitionKey={activeTab}>
            {activeTab === 'menu' && (
              <MenuTab
                branch={currentBranch}
                isLoadingBranch={isLoadingBranch}
                hasLoadError={hasLoadError}
                onRetryLoad={() => {
                  setHasLoadError(false);
                  setIsLoadingBranch(false);
                }}
                onSelectDrink={(drink) => setSelectedDrink(drink)}
                onQuickAddDrink={handleQuickAddDrink}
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
                onOpenBranchPicker={() => setBranchSheetOpen(true)}
                simulatedOffline={simulatedOffline}
                onToggleSimulatedOffline={() => setSimulatedOffline((prev) => !prev)}
                hasMenuError={hasLoadError}
                onToggleMenuError={() => setHasLoadError((prev) => !prev)}
                onResetDemo={handleResetDemo}
              />
            )}
          </PageTransition>
        </main>

        {/* Thumb-Zone Cart Bar: sits cleanly in flex flow above bottom nav — zero content overlap */}
        <div
          aria-hidden={cartCount === 0}
          className={`shrink-0 z-20 ed-collapsible-grid ${
            cartCount > 0 ? 'grid-rows-[1fr] opacity-100 visible' : 'grid-rows-[0fr] opacity-0 invisible'
          }`}
        >
          <div className="overflow-hidden">
            <div className="px-4 py-2.5 bg-canvas border-t border-line">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover active:scale-[0.99] text-accent-ink shadow-dock flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span className="text-[14px] font-medium leading-[1.4] truncate">
                    Xem giỏ · <span className="font-mono tabular-nums">{cartCount}</span> ly
                  </span>
                </span>
                <span className="font-mono text-[14px] font-semibold tabular-nums shrink-0 leading-[1.4]">
                  {formatVnd(cartTotal)}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 4-Tab Bottom Navigation Bar */}
        <nav
          aria-label="Điều hướng chính"
          className="shrink-0 z-20 bg-surface-elevated border-t border-line px-2 pt-1.5 pb-safe-nav min-h-[56px]"
        >
          <div className="grid grid-cols-4 gap-1">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const showActiveOrderDot = tab.id === 'orders' && Boolean(activeOrder);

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
                    {showActiveOrderDot && (
                      <span
                        className="absolute -top-0.5 -right-1.5 h-1.5 w-1.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="text-[11px] leading-[1.4] tracking-[0.01em] whitespace-nowrap">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Sheets contained cleanly inside the phone shell */}
        <BranchPickerSheet
          open={branchSheetOpen}
          selectedBranchId={branchId}
          onSelectBranch={handleBranchChange}
          onClose={() => setBranchSheetOpen(false)}
        />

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
