import { useEffect, useState } from 'react';
import {
  KILN_SERVICE_ROWS,
  PRODUCTS,
  WORKSHOP_SESSIONS,
  type GlazeFamily,
  type Product,
  type WorkshopSession,
} from './data/studioData';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { StorySection } from './components/StorySection';
import { CatalogSection } from './components/CatalogSection';
import { ProductModal } from './components/ProductModal';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { WorkshopSection, type WorkshopBookingRecord } from './components/WorkshopSection';
import { WorkshopBookingModal } from './components/WorkshopBookingModal';
import { KilnServiceSection } from './components/KilnServiceSection';
import { ContactSection } from './components/ContactSection';
import { ToastHost, type ToastItem } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

const STORAGE_CART = 'mocsuong_cart_v1';
const STORAGE_BOOKINGS = 'mocsuong_bookings_v1';

function readStoredCart(): CartEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_CART);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { id: string; quantity: number }[];
    return parsed
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.id);
        return product ? { product, quantity: Math.min(item.quantity, product.stock) } : null;
      })
      .filter((x): x is CartEntry => Boolean(x && x.quantity > 0));
  } catch {
    return [];
  }
}

function readStoredBookings(): WorkshopBookingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_BOOKINGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  useSmoothScroll();

  const [glazeFilter, setGlazeFilter] = useState<GlazeFamily>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartEntry[]>(() => readStoredCart());
  const [bookings, setBookings] = useState<WorkshopBookingRecord[]>(() => readStoredBookings());
  const [sessions, setSessions] = useState<WorkshopSession[]>(() => {
    const saved = readStoredBookings();
    return WORKSHOP_SESSIONS.map((s) => {
      const taken = saved
        .filter((b) => b.sessionId === s.id && !b.isWaitlist)
        .reduce((acc, b) => acc + b.seats, 0);
      return { ...s, remaining: Math.max(0, s.remaining - taken) };
    });
  });
  const [selectedSession, setSelectedSession] = useState<WorkshopSession | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_CART,
        JSON.stringify(cartItems.map((i) => ({ id: i.product.id, quantity: i.quantity }))),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  const pushToast = (toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const handleAddToCart = (product: Product, qty = 1) => {
    if (product.stock <= 0) return;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.stock, i.quantity + qty) }
            : i,
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, qty) }];
    });
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => {
          if (i.product.id !== productId) return i;
          const nextQty = i.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...i, quantity: Math.min(i.product.stock, nextQty) };
        })
        .filter((x): x is CartEntry => Boolean(x)),
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    const removed = cartItems.find((i) => i.product.id === productId);
    if (!removed) return;
    setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
    // Toast strictly reserved for Undo/Rollback actions
    pushToast({
      kind: 'undo',
      message: `Đã xóa ${removed.product.name}`,
      onUndo: () => {
        setCartItems((prev) => [...prev, removed]);
      },
    });
  };

  const handleOrderConfirmed = () => {
    setCartItems([]);
  };

  const handleConfirmBooking = (record: WorkshopBookingRecord) => {
    setBookings((prev) => [record, ...prev]);
    if (!record.isWaitlist) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === record.sessionId
            ? { ...s, remaining: Math.max(0, s.remaining - record.seats) }
            : s,
        ),
      );
    }
  };

  const handleCancelBooking = (bookingCode: string) => {
    const target = bookings.find((b) => b.bookingCode === bookingCode);
    if (!target) return;
    setBookings((prev) => prev.filter((b) => b.bookingCode !== bookingCode));
    if (!target.isWaitlist) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === target.sessionId
            ? { ...s, remaining: Math.min(s.capacity, s.remaining + target.seats) }
            : s,
        ),
      );
    }
    pushToast({
      kind: 'undo',
      message: `Đã hủy phiếu ${bookingCode}`,
      onUndo: () => {
        setBookings((prev) => [target, ...prev]);
        if (!target.isWaitlist) {
          setSessions((prev) =>
            prev.map((s) =>
              s.id === target.sessionId
                ? { ...s, remaining: Math.max(0, s.remaining - target.seats) }
                : s,
            ),
          );
        }
      },
    });
  };

  return (
    <div
      data-surface-mode="experience"
      data-motion-style="architectural-editorial"
      className="min-h-[100svh] flex flex-col bg-canvas text-ink"
    >
      <Header cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main className="flex-1">
        <HeroSection />
        <StorySection onSelectGlaze={(g) => setGlazeFilter(g)} />
        <CatalogSection
          products={PRODUCTS}
          glazeFilter={glazeFilter}
          onGlazeFilterChange={setGlazeFilter}
          onSelectProduct={setSelectedProduct}
          onQuickAdd={(p) => handleAddToCart(p, 1)}
          isOffline={isOffline}
        />
        <WorkshopSection
          sessions={sessions}
          bookings={bookings}
          onOpenBooking={setSelectedSession}
          onCancelBooking={handleCancelBooking}
        />
        <KilnServiceSection rows={KILN_SERVICE_ROWS} />
      </main>

      <ContactSection />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onPreorder={(_, phone) => {
          pushToast({
            kind: 'undo',
            message: `Đã lưu SĐT ${phone} chờ mẻ lò mới`,
          });
        }}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onOrderConfirmed={handleOrderConfirmed}
      />

      <WorkshopBookingModal
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
        onConfirm={handleConfirmBooking}
      />

      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
