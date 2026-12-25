import { useEffect, useState } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { BrandLogo } from './ui/BrandLogo';
import { NAV_SCROLL_EVENT, smoothScrollTo } from './ui/useSmoothScroll';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS = [
  { id: 'cau-chuyen', label: 'Câu chuyện' },
  { id: 'san-pham', label: 'Sản phẩm' },
  { id: 'workshop', label: 'Workshop' },
  { id: 'nung-gui', label: 'Nung gửi' },
  { id: 'lien-he', label: 'Liên hệ' },
] as const;

/**
 * Stably pinned desktop header (>= 768px) with stuck hairline shadow & active scroll-spy.
 * Mobile menu sheet closes cleanly on anchor click; nav lock prevents any hide glitch.
 */
export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const [stuck, setStuck] = useState(false);
  const [activeId, setActiveId] = useState<string>('cau-chuyen');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setStuck(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0.05, 0.2, 0.5] },
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onNavLock = () => {
      setMenuOpen(false);
    };
    window.addEventListener(NAV_SCROLL_EVENT, onNavLock);
    return () => window.removeEventListener(NAV_SCROLL_EVENT, onNavLock);
  }, []);

  return (
    <header
      data-stuck={stuck ? 'true' : 'false'}
      className="sticky top-0 z-30 surface-chrome header-stuck-line"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            if (window.location.hash) {
              window.history.pushState(null, '', window.location.pathname + window.location.search);
            }
            smoothScrollTo(0);
            setMenuOpen(false);
          }}
          className="inline-flex h-11 sm:h-9 items-center rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25 touch-manipulation"
          aria-label="Mộc Sương — Về đầu trang"
        >
          <BrandLogo />
        </a>

        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? 'page' : undefined}
                className={[
                  'inline-flex h-9 items-center rounded-control px-3 text-sm leading-[1.4] whitespace-nowrap transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25',
                  active
                    ? 'text-kiln font-medium bg-kiln-soft/70'
                    : 'text-ink-secondary hover:text-ink hover:bg-band/70',
                ].join(' ')}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Mở giỏ hàng (${cartCount} món)`}
            className="inline-flex h-11 sm:h-9 items-center gap-2 rounded-control border border-line-strong bg-surface px-3 text-sm font-medium leading-[1.4] text-ink hover:bg-band transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25 touch-manipulation"
          >
            <ShoppingBag className="w-4 h-4 text-kiln shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <span
              className={`font-mono text-xs tabular-nums min-w-[1.25rem] text-center rounded-full px-1.5 py-0.5 leading-[1.3] ${
                cartCount > 0 ? 'bg-kiln text-white' : 'bg-band text-ink-secondary'
              }`}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-control border border-line-strong bg-surface text-ink hover:bg-band transition-colors touch-manipulation"
          >
            {menuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile collapsible navigation drawer */}
      <div
        className="md:hidden collapsible-grid border-b border-line bg-surface"
        data-open={menuOpen ? 'true' : 'false'}
      >
        <div className="overflow-hidden">
          <nav aria-label="Menu di động" className="flex flex-col px-4 py-2 divide-y divide-line/60">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[46px] items-center justify-between py-2 text-sm font-medium leading-[1.4] ${
                  activeId === item.id ? 'text-kiln' : 'text-ink-secondary'
                }`}
              >
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
