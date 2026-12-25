import { useEffect, useState } from 'react';
import { Building2, Compass, Table2, Scale, Calculator, FlaskConical } from 'lucide-react';
import { BrandLogo, Combobox, RevealRegion, type ComboboxOption } from './ui';

export type AppTab = 'explore' | 'table' | 'compare' | 'mortgage';
export type AppSimState = 'normal' | 'loading' | 'empty' | 'error' | 'locked';

export interface TopHeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  compareCount: number;
  simState: AppSimState;
  onSimStateChange: (state: AppSimState) => void;
  savedCount: number;
  bookedCount: number;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string; shortLabel: string; icon: typeof Compass }> = [
  { id: 'explore', label: 'Khám phá', shortLabel: 'Khám phá', icon: Compass },
  { id: 'table', label: 'Bảng giá', shortLabel: 'Bảng giá', icon: Table2 },
  { id: 'compare', label: 'So sánh', shortLabel: 'So sánh', icon: Scale },
  { id: 'mortgage', label: 'Tính vay', shortLabel: 'Tính vay', icon: Calculator },
];

const SIM_OPTIONS: ComboboxOption<AppSimState>[] = [
  { value: 'normal', label: 'Hoạt động', meta: 'Dữ liệu thực' },
  { value: 'loading', label: 'Đang tải', meta: 'Skeleton khớp' },
  { value: 'empty', label: 'Trống (0 KQ)', meta: 'Khôi phục bộ lọc' },
  { value: 'error', label: 'Lỗi mạng', meta: 'Giữ nguyên bộ lọc' },
  { value: 'locked', label: 'Khóa quyền', meta: 'Pháp lý nội bộ' },
];

export function TopHeader({
  activeTab,
  onTabChange,
  compareCount,
  simState,
  onSimStateChange,
  savedCount,
  bookedCount,
}: TopHeaderProps) {
  // Stably pinned visible header with pre-painted stuck hairline shadow (never auto-hides).
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      setStuck(window.scrollY > 6);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <header
        data-stuck={stuck ? 'true' : 'false'}
        className="smart-header sticky top-0 z-40 bg-surface border-b border-hairline safe-top"
      >
        <RevealRegion
          direction="from-top"
          className="max-w-[1600px] mx-auto px-4 lg:px-6 h-14 sm:h-16 flex items-center justify-between gap-3"
        >
          <button
            type="button"
            onClick={() => onTabChange('explore')}
            aria-label="Về trang chủ An Gia Estate"
            className="flex items-center text-left h-11 sm:h-9 touch-manipulation shrink-0"
          >
            <BrandLogo size={26} />
          </button>

          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={[
                    'inline-flex items-center gap-1.5 h-9 px-3 py-1 rounded-input text-sm leading-[1.4] font-medium transition-colors duration-150 whitespace-nowrap',
                    active
                      ? 'bg-forest-soft text-forest'
                      : 'text-ink-secondary hover:bg-sunken hover:text-ink',
                  ].join(' ')}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'compare' && compareCount > 0 ? (
                    <span className="ml-0.5 inline-flex items-center justify-center font-mono text-[11px] tabular-nums bg-forest text-white rounded-full px-1.5 py-1 min-w-[22px] leading-[1.4]">
                      {compareCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex items-center gap-3 mr-1 text-xs font-mono text-ink-secondary tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                {savedCount} đã lưu
              </span>
              <span className="text-hairline-strong" aria-hidden="true">·</span>
              <span>{bookedCount} lịch hẹn</span>
            </div>

            <div className="flex items-center gap-1.5 min-w-0">
              <FlaskConical
                className="hidden sm:block h-4 w-4 text-ink-muted shrink-0"
                aria-hidden="true"
              />
              <Combobox
                value={simState}
                onChange={onSimStateChange}
                options={SIM_OPTIONS}
                ariaLabel="Kiểm thử 5 trạng thái giao diện"
                align="right"
                className="w-[156px] sm:w-[168px]"
                menuClassName="min-w-[216px]"
              />
            </div>
          </div>
        </RevealRegion>
      </header>

      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-hairline safe-bottom-bar"
      >
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={active ? 'page' : undefined}
                className={[
                  'relative flex flex-col items-center justify-center min-h-[48px] rounded-input text-[11px] font-medium touch-manipulation transition-colors',
                  active ? 'text-forest bg-forest-soft' : 'text-ink-secondary',
                ].join(' ')}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="mt-0.5 leading-tight whitespace-nowrap">
                  {item.shortLabel}
                  {item.id === 'compare' && compareCount > 0 ? ` (${compareCount})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
