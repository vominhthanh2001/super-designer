import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Clock, Coffee, type LucideIcon, ShoppingBag, UserRound } from 'lucide-react';
import { CartCheckoutSheet } from './components/CartCheckoutSheet';
import { DrinkCustomizeSheet } from './components/DrinkCustomizeSheet';
import { MemberTab } from './components/MemberTab';
import { MenuTab } from './components/MenuTab';
import { OrdersTab } from './components/OrdersTab';
import { TastingTab } from './components/TastingTab';
import { BrandLogo } from './components/ui/BrandLogo';
import { Combobox, type ComboboxOption } from './components/ui/Combobox';
import { PageTransition } from './components/ui/PageTransition';
import { useSmoothScroll } from './components/ui/useSmoothScroll';
import {
  type ActiveOrder,
  BRANCHES,
  type CartItem,
  type DrinkItem,
  ICE_OPTIONS,
  INITIAL_ACTIVE_ORDER,
  MILK_OPTIONS,
  type PastOrder,
  SIGNATURE_DRINKS,
  SIZE_OPTIONS,
  formatVnd,
  optionLabel,
} from './data/coffeeData';

type AppTab = 'menu' | 'orders' | 'tasting' | 'member';

const NAV_TABS: { id: AppTab; label: string; icon: LucideIcon }[] = [
  { id: 'menu', label: 'Thực đơn', icon: Coffee },
  { id: 'orders', label: 'Đơn hàng', icon: Clock },
  { id: 'tasting', label: 'Ưu đãi', icon: Award },
  { id: 'member', label: 'Thành viên', icon: UserRound },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('menu');
  const [branchId, setBranchId] = useState<string>(BRANCHES[0].id);
  const [isLoadingBranch, setIsLoadingBranch] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);

  const [selectedDrink, setSelectedDrink] = useState<DrinkItem | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(INITIAL_ACTIVE_ORDER);
  const [stampCount, setStampCount] = useState(5);
  const [redeemedIds, setRedeemedIds] = useState<string[]>([]);

  const scrollRef = useRef<HTMLElement>(null);
  const branchTimerRef = useRef<number | null>(null);
  useSmoothScroll(scrollRef);

  useEffect(() => {
    return () => {
      if (branchTimerRef.current !== null) window.clearTimeout(branchTimerRef.current);
    };
  }, []);

  const currentBranch = useMemo(
    () => BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0],
    [branchId]
  );

  const branchOptions: ComboboxOption[] = useMemo(
    () =>
      BRANCHES.map((b) => ({
        value: b.id,
        label: b.name,
        meta: b.waitLabel,
        detail: `${b.address} · ${b.hours}`,
      })),
    []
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
    }, 460);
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

  const handleUpdateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleSubmitOrder = ({ pickupWindow, note }: { pickupWindow: string; note: string }) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const codeNumber = String(100 + Math.floor(Math.random() * 899));
    const cupsEarned = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    const nextOrder: ActiveOrder = {
      code: `HM-2612-${codeNumber}`,
      branchId: currentBranch.id,
      pickupWindow,
      placedAt: `${hh}:${mm}`,
      stepIndex: 0,
      note: note || undefined,
      items: cart.map((item) => ({
        name: item.drinkName,
        summary: [
          optionLabel(SIZE_OPTIONS, item.size),
          optionLabel(ICE_OPTIONS, item.ice),
          `${item.sugar}% đường`,
          item.milk ? optionLabel(MILK_OPTIONS, item.milk) : null,
        ]
          .filter(Boolean)
          .join(' · '),
        quantity: item.quantity,
        lineTotal: item.unitPrice * item.quantity,
      })),
      total,
    };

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
    } else {
      setActiveTab('menu');
    }
  };

  const handleReorderPast = (order: PastOrder) => {
    const first = order.items[0];
    const matched = SIGNATURE_DRINKS.find((d) => d.name === first?.name) ?? SIGNATURE_DRINKS[0];
    if (matched.availabilityTone === 'sold-out') {
      setActiveTab('menu');
      return;
    }
    handleAddToCart({
      key: `${matched.id}|${matched.defaultSize}|${matched.defaultIce}|${matched.defaultSugar}|${
        matched.supportsMilk ? matched.defaultMilk : 'none'
      }`,
      drinkId: matched.id,
      drinkName: matched.name,
      artwork: matched.artwork,
      size: matched.defaultSize,
      ice: matched.defaultIce,
      sugar: matched.defaultSugar,
      milk: matched.supportsMilk ? matched.defaultMilk : null,
      unitPrice: matched.basePrice,
      quantity: 1,
    });
    setCartOpen(true);
  };

  const handleRedeemReward = (rewardId: string, cost: number) => {
    setStampCount((prev) => Math.max(0, prev - cost));
    setRedeemedIds((prev) => (prev.includes(rewardId) ? prev : [...prev, rewardId]));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div
      data-surface-mode="experience"
      data-motion-style="architectural-editorial"
      className="w-full h-[100dvh] sm:min-h-[100dvh] sm:py-6 sm:px-4 bg-canvas sm:bg-backdrop flex items-center justify-center overflow-x-clip"
    >
      {/* Mobile Phone Shell: full-bleed on <640px, calibrated 430x844 frame on >=640px */}
      <div className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[28px] sm:border sm:border-line-strong sm:shadow-phone bg-canvas overflow-hidden flex flex-col relative">
        {/* Compact Sticky Mobile Header */}
        <header className="shrink-0 relative z-30 bg-canvas border-b border-line pt-safe px-4 pb-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 min-h-[36px]">
            <BrandLogo compact />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted border border-line px-2.5 py-1 text-[11px] font-medium text-ink-secondary leading-[1.45] shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
              <span className="tabular-nums">Đang mở · {currentBranch.hours}</span>
            </span>
          </div>

          <Combobox
            options={branchOptions}
            value={branchId}
            onChange={handleBranchChange}
            ariaLabel="Chọn quầy nhận cà phê"
          />
        </header>

        {/* Scrollable Content Region */}
        <main
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain phone-scroll px-4 pt-4 pb-6"
        >
          <PageTransition transitionKey={activeTab}>
            {activeTab === 'menu' && (
              <MenuTab
                isLoadingBranch={isLoadingBranch}
                hasLoadError={hasLoadError}
                onRetryLoad={() => {
                  setHasLoadError(false);
                  setIsLoadingBranch(false);
                }}
                onSelectDrink={(drink) => setSelectedDrink(drink)}
              />
            )}

            {activeTab === 'orders' && (
              <OrdersTab
                activeOrder={activeOrder}
                onAdvanceOrderStep={handleAdvanceOrderStep}
                onStartNewOrder={() => setActiveTab('menu')}
                onReorderPast={handleReorderPast}
              />
            )}

            {activeTab === 'tasting' && (
              <TastingTab
                beanBalance={stampCount}
                redeemedIds={redeemedIds}
                onRedeemReward={handleRedeemReward}
              />
            )}

            {activeTab === 'member' && (
              <MemberTab stampCount={stampCount} branch={currentBranch} />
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
                    Giỏ đặt · <span className="font-mono tabular-nums">{cartCount}</span> ly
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
        <DrinkCustomizeSheet
          drink={selectedDrink}
          onClose={() => setSelectedDrink(null)}
          onAddToCart={handleAddToCart}
        />

        <CartCheckoutSheet
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          branch={currentBranch}
          onUpdateQty={handleUpdateCartQty}
          onClearCart={() => setCart([])}
          onSubmitOrder={handleSubmitOrder}
        />
      </div>
    </div>
  );
};

export default App;
