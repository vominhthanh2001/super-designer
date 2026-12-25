import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import {
  MASTERING_FORMATS,
  type MasteringFormatId,
} from '../data/studioData';
import { BrandLogo } from './ui/BrandLogo';
import { Button } from './ui/Button';
import { Combobox, type ComboboxOption } from './ui/Combobox';
import { OverlaySurface } from './ui/OverlaySurface';
import { smoothScrollTo } from './ui/useSmoothScroll';

interface HeaderProps {
  selectedFormat: MasteringFormatId;
  onFormatChange: (format: MasteringFormatId) => void;
  onOpenBooking: () => void;
}

const NAV_LINKS = [
  { id: 'am-thanh', label: 'Âm sắc' },
  { id: 'thiet-bi', label: 'Thiết bị' },
  { id: 'chuoi-tin-hieu', label: 'Chuỗi tín hiệu' },
  { id: 'dat-lich', label: 'Đặt lịch' },
] as const;

const FORMAT_OPTIONS: ComboboxOption<MasteringFormatId>[] = MASTERING_FORMATS.map(
  (fmt) => ({
    value: fmt.id,
    label: fmt.label,
    hint: fmt.spec,
  }),
);

export function Header({
  selectedFormat,
  onFormatChange,
  onOpenBooking,
}: HeaderProps) {
  const [stuck, setStuck] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('am-thanh');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScrollState = () => {
      rafId = null;
      setStuck(window.scrollY > 12);

      const probeY = window.scrollY + 140;
      let current = 'am-thanh';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= probeY) {
          current = link.id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <header
        data-stuck={stuck}
        className="sticky top-0 z-30 studio-header"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            aria-label="Vang Âm Lab — Về đầu trang"
            className="min-h-[44px] h-11 sm:min-h-0 sm:h-9 inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright rounded-[2px]"
          >
            <BrandLogo />
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative h-9 px-3 inline-flex items-center text-sm font-medium leading-[1.4] rounded-[4px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright ${
                    isActive
                      ? 'text-ink-primary'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-3 right-3 bottom-1 h-[1.5px] bg-tube-bright transition-[transform,opacity] duration-150 origin-left ${
                      isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:inline-flex items-center">
              <Combobox
                value={selectedFormat}
                options={FORMAT_OPTIONS}
                onChange={onFormatChange}
                ariaLabel="Chọn định dạng phát hành mục tiêu"
                prefixLabel="Chuẩn xuất"
              />
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex"
            >
              Đặt lịch phòng thu
            </Button>

            <Button
              variant="primary"
              size="md"
              onClick={onOpenBooking}
              className="sm:hidden px-3.5"
            >
              Đặt lịch
            </Button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở trình đơn điều hướng"
              className="lg:hidden w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-[4px] bg-surface-elevated border border-[rgba(255,255,255,0.1)] text-ink-primary hover:bg-surface-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
            >
              <Menu
                className="w-4 h-4"
                strokeWidth={1.5}
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </button>
          </div>
        </div>
      </header>

      <OverlaySurface
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Điều hướng & Chuẩn phát hành"
        subtitle="Vang Âm Lab · Đà Nẵng & Hà Nội"
        placement="bottom-sheet"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-2">
              Định dạng phát hành mục tiêu
            </p>
            <Combobox
              value={selectedFormat}
              options={FORMAT_OPTIONS}
              onChange={onFormatChange}
              ariaLabel="Chọn định dạng phát hành mục tiêu"
              fullWidth
            />
          </div>

          <nav aria-label="Điều hướng di động" className="border-t border-[rgba(255,255,255,0.08)] pt-3">
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        setMobileMenuOpen(false);
                        window.setTimeout(() => {
                          smoothScrollTo(`#${link.id}`, { updateHash: `#${link.id}` });
                        }, 230);
                      }}
                      className={`min-h-[44px] px-3 rounded-[4px] flex items-center justify-between text-base leading-[1.4] transition-colors duration-150 ${
                        isActive
                          ? 'bg-surface-hover text-tube-bright font-medium'
                          : 'text-ink-primary hover:bg-surface-hover'
                      }`}
                    >
                      <span>{link.label}</span>
                      <span className="font-mono text-[11px] text-ink-muted">
                        #{link.id}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="pt-2">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => {
                setMobileMenuOpen(false);
                window.setTimeout(() => onOpenBooking(), 230);
              }}
            >
              Đặt lịch phòng thu
            </Button>
          </div>
        </div>
      </OverlaySurface>
    </>
  );
}
