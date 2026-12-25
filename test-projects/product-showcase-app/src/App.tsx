import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, RotateCcw, X } from 'lucide-react';
import {
  ACCESSORIES,
  EDITIONS,
  EditionId,
  FINISHES,
  FinishId,
  SHOWROOMS,
  StageView,
  ViewState,
  formatEtaDate,
  formatVnd,
} from './data/kineta';
import { HardwareStage } from './components/HardwareStage';
import { Configurator } from './components/Configurator';
import { AcousticChapters } from './components/AcousticChapters';
import { AcousticStudio } from './components/AcousticStudio';
import { SpecMatrix } from './components/SpecMatrix';
import { ConfirmedOrder, OrderDraft, PreOrderDrawer } from './components/PreOrderDrawer';
import { StickySummaryBar } from './components/StickySummaryBar';
import { ShowcaseSkeleton } from './components/ShowcaseSkeleton';
import { BrandLogo } from './components/ui/BrandLogo';
import { Button } from './components/ui/Button';
import { StatePanel } from './components/ui/StatePanel';
import { RevealRegion } from './components/ui/RevealRegion';
import { smoothScrollTo, useSmoothScroll } from './components/ui/useSmoothScroll';
import { useSmartNavbar } from './components/ui/useSmartNavbar';
import { cn } from './components/ui/cn';

const INITIAL_DRAFT: OrderDraft = {
  fullName: '',
  email: '',
  phone: '',
  studio: '',
  showroomId: 'ship',
  note: '',
};

const STATE_OPTIONS: Array<{ value: ViewState | 'locked'; label: string }> = [
  { value: 'populated', label: 'Đầy đủ' },
  { value: 'loading', label: 'Đang tải' },
  { value: 'empty', label: 'Trống' },
  { value: 'error', label: 'Lỗi / Offline' },
  { value: 'locked', label: 'Khóa quyền' },
];

export function App() {
  useSmoothScroll();
  const [stageView, setStageView] = useState<StageView>('exterior');
  const [finishId, setFinishId] = useState<FinishId>('silver');
  const [editionId, setEditionId] = useState<EditionId>('studio');
  const [selectedAccessoryIds, setSelectedAccessoryIds] = useState<string[]>(['xlr-pair']);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState<OrderDraft>(INITIAL_DRAFT);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; undoLabel?: string; onUndo?: () => void } | null>(null);
  const [viewState, setViewState] = useState<ViewState | 'locked'>('populated');
  const [navFocused, setNavFocused] = useState(false);
  const smartNav = useSmartNavbar(drawerOpen || navFocused);
  const toastTimerRef = useRef<number | null>(null);

  const finish = useMemo(() => FINISHES.find((f) => f.id === finishId) ?? FINISHES[0], [finishId]);
  const edition = useMemo(() => EDITIONS.find((e) => e.id === editionId) ?? EDITIONS[1], [editionId]);
  const selectedAccessories = useMemo(
    () => ACCESSORIES.filter((a) => selectedAccessoryIds.includes(a.id)),
    [selectedAccessoryIds],
  );
  const showroom = useMemo(
    () => SHOWROOMS.find((s) => s.id === draft.showroomId) ?? SHOWROOMS[0],
    [draft.showroomId],
  );

  const totalPrice = useMemo(() => {
    const accTotal = selectedAccessories.reduce((sum, a) => sum + a.price, 0);
    return edition.price + finish.priceDelta + accTotal;
  }, [edition.price, finish.priceDelta, selectedAccessories]);

  const etaRange = useMemo(() => {
    const baseMin = edition.id === 'compact' ? 5 : edition.id === 'studio' ? 7 : 14;
    const baseMax = edition.id === 'compact' ? 7 : edition.id === 'studio' ? 10 : 21;
    const extraAcc = selectedAccessories.reduce((m, a) => Math.max(m, a.leadDays), 0);
    return formatEtaDate(baseMin + finish.leadDays + extraAcc + showroom.extraDays, baseMax + finish.leadDays + extraAcc + showroom.extraDays);
  }, [edition.id, finish.leadDays, selectedAccessories, showroom.extraDays]);

  const showToast = useCallback((text: string, onUndo?: () => void, undoLabel = 'Hoàn tác') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToastMessage({ text, onUndo, undoLabel });
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleToggleAccessory = (id: string) => {
    setSelectedAccessoryIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleOpenPreOrder = () => setDrawerOpen(true);

  const handleUndoOrder = useCallback(() => {
    setConfirmedOrder((prev) => {
      if (!prev) return null;
      showToast(`Đã hoàn tác phiếu ${prev.code}. Thông tin vẫn được giữ.`);
      return null;
    });
  }, [showToast]);

  const handleConfirmOrder = (order: ConfirmedOrder) => {
    setConfirmedOrder(order);
    showToast(`Đã giữ suất ${order.code} (${formatVnd(order.deposit)})`, handleUndoOrder);
  };

  const scrollTo = (id: string) => {
    smoothScrollTo(id);
  };

  return (
    <div
      data-surface-mode="experience"
      data-motion-style="industrial-mechanical"
      className="min-h-[100svh] bg-canvas text-ink flex flex-col"
    >
      {/* #6 Direction-Aware Smart Navbar + #2 Zero-JS scroll progress hairline */}
      <header
        data-stuck={smartNav.stuck}
        onFocusCapture={() => setNavFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setNavFocused(false);
        }}
        style={{ transform: smartNav.hidden ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)' }}
        className="smart-navbar sticky top-0 z-20 border-b border-line bg-canvas safe-top"
      >
        <RevealRegion
          direction="from-top"
          className="mx-auto max-w-[1200px] h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4"
        >
          <a
            href="#top"
            aria-label="KINETA A1 — Về đầu trang"
            className="inline-flex items-center h-9 px-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
          >
            <BrandLogo variant="lockup" size={24} />
          </a>

          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary">
            {[
              { id: 'cau-hinh', label: 'Cấu hình' },
              { id: 'am-hoc', label: 'Âm học' },
              { id: 'thong-so', label: 'Thông số' },
            ].map((item) => {
              const active = smartNav.activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'relative py-1 leading-[1.4] transition-colors',
                    active ? 'text-ink font-semibold' : 'text-ink-secondary hover:text-ink',
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-signal transition-opacity duration-150',
                      active ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </a>
              );
            })}
          </nav>

          <Button variant="obsidian" size="sm" onClick={handleOpenPreOrder}>
            {confirmedOrder ? `Phiếu ${confirmedOrder.code}` : 'Đặt trước'}
          </Button>
        </RevealRegion>
        <div
          aria-hidden="true"
          className="scroll-progress-rail pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-signal"
        />
      </header>

      <main id="top" className="flex-1 pb-28">
        {viewState === 'loading' && (
          <RevealRegion direction="fade">
            <ShowcaseSkeleton />
          </RevealRegion>
        )}

        {viewState === 'empty' && (
          <RevealRegion direction="fade" className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-20">
            <StatePanel
              kind="empty"
              title="Lô sản xuất hiện chưa mở cấu hình"
              description="Các suất đặt trước KINETA A1 đợt 04 tạm đóng hoặc bộ lọc chưa khớp sản phẩm."
              actionLabel="Khôi phục trang sản phẩm"
              onAction={() => setViewState('populated')}
            />
          </RevealRegion>
        )}

        {viewState === 'error' && (
          <RevealRegion direction="fade" className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-20">
            <StatePanel
              kind="error"
              title="Không tải được bảng giá mới nhất"
              description="Mất kết nối tới máy chủ định giá. Cấu hình nháp của bạn vẫn an toàn."
              actionLabel="Thử tải lại"
              onAction={() => setViewState('populated')}
              secondaryLabel="Xem bản lưu cục bộ"
              onSecondaryAction={() => setViewState('populated')}
            />
          </RevealRegion>
        )}

        {viewState === 'locked' && (
          <RevealRegion direction="fade" className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-20">
            <StatePanel
              kind="locked"
              title="Cổng hồ sơ đo phòng yêu cầu quyền kỹ thuật viên"
              description="Tài khoản khách chỉ xem thông số công khai; liên hệ showroom để mở tệp hiệu chuẩn DSP."
              actionLabel="Quay lại giới thiệu"
              onAction={() => setViewState('populated')}
            />
          </RevealRegion>
        )}

        {viewState === 'populated' && (
          <>
            {/* Hero Product Stage — regional directional choreography (never blanket bottom-up) */}
            <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-4 pb-10 sm:pt-5 sm:pb-12 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-end">
                {/* #10 Opposing Split-Stage Slide (Left copy) + #2 Masked Line Slide-Up Headline */}
                <div className="split-enter-left lg:col-span-8 space-y-2.5">
                  <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-ink-secondary tabular-nums">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                    <span>Lô sản xuất 04 · Hà Nội &amp; Stockholm</span>
                  </div>
                  <h1 className="text-[38px] sm:text-[48px] lg:text-[54px] font-semibold tracking-[-0.03em] leading-[1.12] text-ink">
                    <span className="mask-line">
                      <span className="mask-line-inner">KINETA A1</span>
                    </span>
                  </h1>
                  <p className="max-w-[56ch] text-[15px] sm:text-base leading-[1.5] text-ink-secondary">
                    Bàn điều khiển âm thanh và loa kiểm âm phay nhôm nguyên khối AL&#8209;6061.
                  </p>
                </div>

                <div className="split-enter-right lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5">
                  <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
                    <Button variant="primary" size="md" onClick={() => scrollTo('cau-hinh')} className="flex-1 sm:flex-none">
                      Cấu hình ngay
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button variant="secondary" size="md" onClick={() => scrollTo('am-hoc')} className="flex-1 sm:flex-none">
                      Nghe thử DSP
                    </Button>
                  </div>
                  <div className="font-mono text-xs text-ink-secondary tabular-nums lg:text-right">
                    Từ {formatVnd(EDITIONS[0].price)} · Bảo hành 5 năm bản Studio
                  </div>
                </div>
              </div>

              {/* Compact scalar benchmark bar */}
              <RevealRegion direction="fade" delayMs={80} className="grid grid-cols-3 border-y border-line divide-x divide-line bg-[#FAF9F6] rounded-[8px]">
                <div className="px-2.5 py-2.5 sm:px-5 sm:py-3">
                  <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.04em] text-ink-secondary">Đáp tuyến</div>
                  <div className="mt-0.5 font-mono text-[12px] sm:text-[15px] font-semibold text-ink tabular-nums whitespace-nowrap">
                    38–34k Hz
                  </div>
                </div>
                <div className="px-2.5 py-2.5 sm:px-5 sm:py-3">
                  <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.04em] text-ink-secondary">Dải động</div>
                  <div className="mt-0.5 font-mono text-[12px] sm:text-[15px] font-semibold text-ink tabular-nums whitespace-nowrap">
                    129 dB SNR
                  </div>
                </div>
                <div className="px-2.5 py-2.5 sm:px-5 sm:py-3">
                  <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.04em] text-ink-secondary">Gia công</div>
                  <div className="mt-0.5 font-mono text-[12px] sm:text-[15px] font-semibold text-ink tabular-nums whitespace-nowrap">
                    ±0,02 mm
                  </div>
                </div>
              </RevealRegion>

              {/* #10 Product CAD Stage opposes left copy horizontally from right */}
              <div className="split-enter-right" style={{ animationDelay: '70ms' }}>
                <HardwareStage finish={finish} view={stageView} onViewChange={setStageView} />
              </div>
            </section>

            <Configurator
              finishId={finishId}
              onFinishChange={setFinishId}
              editionId={editionId}
              onEditionChange={setEditionId}
              selectedAccessoryIds={selectedAccessoryIds}
              onToggleAccessory={handleToggleAccessory}
              totalPrice={totalPrice}
              etaRange={etaRange}
              onOpenPreOrder={handleOpenPreOrder}
            />

            <AcousticChapters />

            <AcousticStudio />

            <SpecMatrix
              selectedEdition={editionId}
              onSelectEdition={setEditionId}
            />
          </>
        )}
      </main>

      {/* Quiet industrial footer + discreet 5-state inspection controls */}
      <footer className="border-t border-line bg-[#ECEAE4] pb-28">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <BrandLogo variant="footer" size={20} />
            <p className="text-xs text-ink-secondary">
              Xưởng lắp ráp 184 Võ Văn Tần, Quận 3, TP.HCM · Thiết kế âm học cùng kỹ sư Bắc Âu.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary">
              Kiểm thử 5 trạng thái giao diện
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATE_OPTIONS.map((opt) => {
                const active = viewState === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setViewState(opt.value)}
                    aria-pressed={active}
                    className={cn(
                      'min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-[6px] border text-xs font-medium leading-[1.4] transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal',
                      active
                        ? 'bg-obsidian text-ink-on-dark border-obsidian'
                        : 'bg-surface text-ink-secondary border-line-strong hover:text-ink',
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </footer>

      {/* Non-blurred optimistic toast placed above StickySummaryBar */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter fixed bottom-[92px] sm:bottom-[86px] inset-x-4 sm:inset-x-auto sm:right-6 z-40 flex items-center justify-between gap-3 rounded-[10px] border border-obsidian-line bg-obsidian px-4 py-3 text-sm text-ink-on-dark shadow-popover max-w-[440px] ml-auto"
        >
          <span className="leading-snug">{toastMessage.text}</span>
          <div className="flex items-center gap-1 shrink-0">
            {toastMessage.onUndo && (
              <button
                type="button"
                onClick={() => {
                  const fn = toastMessage.onUndo;
                  setToastMessage(null);
                  fn?.();
                }}
                className="min-h-[44px] sm:min-h-[34px] px-2.5 rounded-[6px] inline-flex items-center gap-1 text-xs font-semibold text-[#F6AD92] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {toastMessage.undoLabel ?? 'Hoàn tác'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Đóng thông báo"
              className="min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] inline-flex items-center justify-center rounded-[6px] text-ink-on-dark-muted hover:text-ink-on-dark hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {viewState === 'populated' && (
        <StickySummaryBar
          editionName={edition.name}
          finishName={finish.name}
          totalPrice={totalPrice}
          etaRange={etaRange}
          drawerOpen={drawerOpen}
          onOpenPreOrder={handleOpenPreOrder}
        />
      )}

      <PreOrderDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        finish={finish}
        edition={edition}
        accessories={selectedAccessories}
        totalPrice={totalPrice}
        etaRange={etaRange}
        draft={draft}
        onDraftChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
        onConfirmOrder={handleConfirmOrder}
        confirmedOrder={confirmedOrder}
        onUndoOrder={handleUndoOrder}
      />
    </div>
  );
}
export default App;
