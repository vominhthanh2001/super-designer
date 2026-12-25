import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Map as MapIcon,
  List,
  SearchX,
  WifiOff,
  Lock,
  Scale,
  ArrowRight,
  X,
} from 'lucide-react';
import { PROPERTIES, type CityId, type Property } from './data/properties';
import { TopHeader, type AppSimState, type AppTab } from './components/TopHeader';
import { FilterBar, INITIAL_FILTERS, type FilterState } from './components/FilterBar';
import { FeaturedPeekRail } from './components/FeaturedPeekRail';
import { PropertyCard } from './components/PropertyCard';
import { PropertyTableView } from './components/PropertyTableView';
import { SpatialMap, type MapScope } from './components/SpatialMap';
import {
  PropertyInspector,
  type InspectorTab,
  type ViewingBooking,
} from './components/PropertyInspector';
import { CompareView } from './components/CompareDrawer';
import { MortgageCalculator } from './components/MortgageCalculator';
import { FeedSkeletonGrid, MapSkeleton } from './components/LoadingSkeletons';
import {
  BrandLogo,
  Button,
  RevealItem,
  RevealRegion,
  StatePanel,
  Toast,
  useSmoothScroll,
  type ToastData,
} from './components/ui';

const STORAGE_SAVED = 'an_gia_saved_ids_v1';
const STORAGE_BOOKINGS = 'an_gia_bookings_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function runViewTransition(update: () => void): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  if (
    typeof doc.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    doc.startViewTransition(update);
  } else {
    update();
  }
}

export default function App() {
  useSmoothScroll(true);
  const properties = PROPERTIES;
  const [activeTab, setActiveTab] = useState<AppTab>('explore');
  const [simState, setSimState] = useState<AppSimState>('normal');
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [showMoreFiltersMobile, setShowMoreFiltersMobile] = useState(false);

  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [mapScope, setMapScope] = useState<MapScope>('hcm');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);

  const [inspectProperty, setInspectProperty] = useState<Property | null>(null);
  const [inspectTab, setInspectTab] = useState<InspectorTab>('overview');
  const [roleUnlockedOverride, setRoleUnlockedOverride] = useState(false);
  const savedScrollYRef = useRef<number>(0);

  const [savedIds, setSavedIds] = useState<string[]>(() => readJson<string[]>(STORAGE_SAVED, ['ag-001']));
  const [compareIds, setCompareIds] = useState<string[]>(['ag-001', 'ag-006']);
  const [bookings, setBookings] = useState<ViewingBooking[]>(() => readJson<ViewingBooking[]>(STORAGE_BOOKINGS, []));
  const [mortgagePropertyId, setMortgagePropertyId] = useState<string>('ag-001');

  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((data: Omit<ToastData, 'id'>) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ ...data, id: Date.now() });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4800);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleFilterChange = (next: Partial<FilterState>) => {
    const isTypingOnly = Object.keys(next).length === 1 && 'search' in next;
    const apply = () => {
      setFilters((prev) => ({ ...prev, ...next }));
      if (next.city) {
        setMapScope(next.city === 'all' ? 'all' : next.city);
        setSelectedPinId(null);
      }
      if (simState === 'empty') setSimState('normal');
    };
    if (isTypingOnly) apply();
    else runViewTransition(apply);
  };

  const handleResetFilters = () => {
    runViewTransition(() => {
      setFilters(INITIAL_FILTERS);
      setSelectedPinId(null);
      if (simState === 'empty') setSimState('normal');
    });
  };

  const handleScopeChange = (nextScope: MapScope) => {
    runViewTransition(() => {
      setMapScope(nextScope);
      setFilters((prev) => ({ ...prev, city: nextScope === 'all' ? 'all' : nextScope }));
      setSelectedPinId(null);
    });
  };

  const handleSimStateChange = (next: AppSimState) => {
    setSimState(next);
    setRoleUnlockedOverride(false);
  };

  const filteredProperties = useMemo(() => {
    if (simState === 'empty') return [];
    const q = filters.search.trim().toLowerCase();

    const list = properties.filter((p) => {
      if (filters.city !== 'all' && p.city !== filters.city) return false;
      if (filters.type !== 'all' && p.type !== filters.type) return false;
      if (filters.legal !== 'all' && p.legal !== filters.legal) return false;
      if (filters.bedrooms !== 'all') {
        if (filters.bedrooms === '4+') {
          if (p.bedrooms < 4) return false;
        } else if (p.bedrooms !== Number(filters.bedrooms)) {
          return false;
        }
      }
      if (filters.price !== 'all') {
        if (filters.price === 'under-10' && p.priceBillion >= 10) return false;
        if (filters.price === '10-25' && (p.priceBillion < 10 || p.priceBillion > 25)) return false;
        if (filters.price === '25-50' && (p.priceBillion < 25 || p.priceBillion > 50)) return false;
        if (filters.price === 'over-50' && p.priceBillion <= 50) return false;
      }
      if (q) {
        const hay = `${p.title} ${p.project} ${p.district} ${p.ward} ${p.cityLabel} ${p.code} ${p.type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (filters.sort === 'price-asc') sorted.sort((a, b) => a.priceBillion - b.priceBillion);
    else if (filters.sort === 'price-desc') sorted.sort((a, b) => b.priceBillion - a.priceBillion);
    else if (filters.sort === 'unit-asc') sorted.sort((a, b) => a.pricePerSqm - b.pricePerSqm);
    else if (filters.sort === 'area-desc') sorted.sort((a, b) => b.areaSqm - a.areaSqm);
    else {
      const rank = { featured: 0, available: 1, reserved: 2, sold: 3 };
      sorted.sort((a, b) => rank[a.status] - rank[b.status]);
    }
    return sorted;
  }, [filters, properties, simState]);

  const allCityCounts = useMemo(() => {
    const out: Record<CityId, { count: number; avgPricePerSqm: number }> = {
      hcm: { count: 0, avgPricePerSqm: 0 },
      hn: { count: 0, avgPricePerSqm: 0 },
      dn: { count: 0, avgPricePerSqm: 0 },
    };
    const sums: Record<CityId, number> = { hcm: 0, hn: 0, dn: 0 };
    for (const p of properties) {
      out[p.city].count += 1;
      sums[p.city] += p.pricePerSqm;
    }
    (Object.keys(out) as CityId[]).forEach((c) => {
      out[c].avgPricePerSqm = out[c].count > 0 ? sums[c] / out[c].count : 0;
    });
    return out;
  }, [properties]);

  const summary = useMemo(() => {
    const count = filteredProperties.length;
    const avgUnitPrice =
      count > 0 ? filteredProperties.reduce((acc, p) => acc + p.pricePerSqm, 0) / count : 0;
    const soldCount = filteredProperties.filter((p) => p.status === 'sold').length;
    return { count, avgUnitPrice, soldCount };
  }, [filteredProperties]);

  const comparedProperties = useMemo(
    () => compareIds.map((id) => properties.find((p) => p.id === id)).filter((p): p is Property => Boolean(p)),
    [compareIds, properties],
  );

  const handleSelectPin = (property: Property) => {
    setSelectedPinId(property.id);
    setHighlightedId(property.id);
    const cardEl = document.getElementById(`card-${property.id}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleToggleSave = (property: Property) => {
    const wasSaved = savedIds.includes(property.id);
    setSavedIds(wasSaved ? savedIds.filter((id) => id !== property.id) : [...savedIds, property.id]);
  };

  const handleToggleCompare = (property: Property) => {
    const exists = compareIds.includes(property.id);
    if (exists) {
      setCompareIds(compareIds.filter((id) => id !== property.id));
      return;
    }
    if (compareIds.length >= 4) {
      showToast({ message: 'Tối đa 4 bất động sản trong bảng so sánh', tone: 'error' });
      return;
    }
    setCompareIds([...compareIds, property.id]);
  };

  const handleInspect = (property: Property, tab: InspectorTab = 'overview') => {
    savedScrollYRef.current = window.scrollY;
    setInspectTab(tab);
    setInspectProperty(property);
    setSelectedPinId(property.id);
  };

  const handleCloseInspect = () => {
    setInspectProperty(null);
    const restoreY = savedScrollYRef.current;
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: restoreY, behavior: 'auto' });
      window.setTimeout(() => {
        window.scrollTo({ top: restoreY, behavior: 'instant' as ScrollBehavior });
      }, 220);
    });
  };

  const handleOpenMortgage = (property: Property) => {
    setMortgagePropertyId(property.id);
    setInspectProperty(null);
    setActiveTab('mortgage');
  };

  const handleCreateBooking = (booking: ViewingBooking) => {
    const prev = bookings;
    setBookings([booking, ...bookings.filter((b) => b.propertyId !== booking.propertyId)]);
    showToast({
      message: `Đã đặt lịch xem ${booking.propertyProject} · ${booking.date} ${booking.timeSlot}`,
      onUndo: () => setBookings(prev),
    });
  };

  const roleLocked = simState === 'locked' && !roleUnlockedOverride;
  const currentBooking = inspectProperty
    ? bookings.find((b) => b.propertyId === inspectProperty.id)
    : undefined;

  return (
    <div className="min-h-[100svh] flex flex-col bg-canvas text-ink">
      <TopHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        compareCount={compareIds.length}
        simState={simState}
        onSimStateChange={handleSimStateChange}
        savedCount={savedIds.length}
        bookedCount={bookings.length}
      />

      <main className="flex-1">
        {(activeTab === 'explore' || activeTab === 'table') ? (
          <FilterBar
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            resultCount={summary.count}
            avgUnitPrice={summary.avgUnitPrice}
            soldCount={summary.soldCount}
            showMoreMobile={showMoreFiltersMobile}
            onToggleMoreMobile={() => setShowMoreFiltersMobile((prev) => !prev)}
          />
        ) : null}

        <div key={activeTab}>
          {activeTab === 'explore' ? (
            <>
              {simState === 'locked' && !roleUnlockedOverride ? (
                <div className="max-w-[1600px] mx-auto px-4 lg:px-6 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-[#D8CEBC] bg-[#F1ECE2] px-3.5 py-2 text-xs text-[#5C4B32]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Chế độ Khách xem — Hồ sơ pháp lý nội bộ đã khóa.
                    </span>
                    <button
                      type="button"
                      onClick={() => setRoleUnlockedOverride(true)}
                      className="font-semibold underline hover:no-underline min-h-[36px] px-1"
                    >
                      Mở khóa quyền Chuyên viên
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-4">
                {simState === 'error' ? (
                  <StatePanel
                    icon={WifiOff}
                    tone="error"
                    title="Không thể tải dữ liệu bản đồ và giỏ hàng"
                    description="Mất kết nối máy chủ tạm thời. Bộ lọc hiện tại của bạn vẫn được giữ nguyên."
                    actionLabel="Thử tải lại"
                    onAction={() => setSimState('normal')}
                  />
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <RevealRegion
                      direction="from-left"
                      delayMs={60}
                      className={[
                        'lg:col-span-6 xl:col-span-6 space-y-4',
                        mobileView === 'map' ? 'hidden lg:block' : 'block',
                      ].join(' ')}
                    >
                      {simState === 'loading' ? (
                        <FeedSkeletonGrid />
                      ) : filteredProperties.length === 0 ? (
                        <StatePanel
                          icon={SearchX}
                          title="Không tìm thấy bất động sản phù hợp"
                          description="Thử mở rộng khoảng giá, bỏ bớt điều kiện pháp lý hoặc đổi khu vực tìm kiếm."
                          actionLabel="Xóa toàn bộ bộ lọc"
                          onAction={handleResetFilters}
                        />
                      ) : (
                        <>
                          <FeaturedPeekRail
                            properties={filteredProperties}
                            onInspect={(p) => handleInspect(p, 'overview')}
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {filteredProperties.map((prop, idx) => (
                              <RevealItem key={prop.id} index={idx} className="h-full">
                                <PropertyCard
                                  property={prop}
                                  eager={idx < 4}
                                  highlighted={highlightedId === prop.id || selectedPinId === prop.id}
                                  saved={savedIds.includes(prop.id)}
                                  compared={compareIds.includes(prop.id)}
                                  compareFull={compareIds.length >= 4}
                                  onHover={setHighlightedId}
                                  onInspect={(p) => handleInspect(p, 'overview')}
                                  onToggleSave={handleToggleSave}
                                  onToggleCompare={handleToggleCompare}
                                />
                              </RevealItem>
                            ))}
                          </div>
                        </>
                      )}
                    </RevealRegion>

                    <RevealRegion
                      direction="from-right"
                      delayMs={90}
                      className={[
                        'lg:col-span-6 xl:col-span-6 lg:sticky lg:top-[80px] h-[calc(100dvh-215px)] lg:h-[calc(100dvh-146px)] min-h-[440px] max-h-[780px]',
                        mobileView === 'list' ? 'hidden lg:block' : 'block',
                      ].join(' ')}
                    >
                      {simState === 'loading' ? (
                        <MapSkeleton />
                      ) : (
                        <SpatialMap
                          properties={filteredProperties}
                          allCityCounts={allCityCounts}
                          scope={mapScope}
                          onScopeChange={handleScopeChange}
                          highlightedId={highlightedId}
                          selectedId={selectedPinId}
                          onHoverPin={setHighlightedId}
                          onSelectPin={handleSelectPin}
                          onInspect={(p) => handleInspect(p, 'overview')}
                        />
                      )}
                    </RevealRegion>
                  </div>
                )}
              </div>

              {simState !== 'error' ? (
                <div className="lg:hidden fixed left-1/2 -translate-x-1/2 bottom-[calc(76px+env(safe-area-inset-bottom))] z-30">
                  <button
                    type="button"
                    onClick={() => setMobileView((prev) => (prev === 'list' ? 'map' : 'list'))}
                    className="inline-flex items-center gap-2 rounded-full bg-ink text-white px-5 min-h-[44px] text-sm font-medium shadow-floatbar active:scale-[0.97] transition-transform touch-manipulation"
                  >
                    {mobileView === 'list' ? (
                      <>
                        <MapIcon className="h-4 w-4" aria-hidden="true" />
                        Bản đồ
                      </>
                    ) : (
                      <>
                        <List className="h-4 w-4" aria-hidden="true" />
                        Danh sách ({filteredProperties.length})
                      </>
                    )}
                  </button>
                </div>
              ) : null}

              {compareIds.length >= 2 && simState === 'normal' ? (
                <div className="hidden lg:flex fixed bottom-6 left-1/2 -translate-x-1/2 z-30 items-center gap-3 rounded-full bg-ink text-white pl-4 pr-2 py-2 shadow-floatbar">
                  <Scale className="h-4 w-4 text-[#86C9A6] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-medium tabular-nums whitespace-nowrap">
                    Đang chọn {compareIds.length}/4 căn để so sánh
                  </span>
                  <Button
                    variant="accent"
                    size="sm"
                    className="rounded-full"
                    onClick={() => setActiveTab('compare')}
                  >
                    Mở bảng so sánh
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => setCompareIds([])}
                    aria-label="Xóa danh sách so sánh"
                    className="inline-flex items-center justify-center rounded-full h-9 w-9 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </>
          ) : null}

          {activeTab === 'table' ? (
            simState === 'error' ? (
              <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-4">
                <StatePanel
                  icon={WifiOff}
                  tone="error"
                  title="Không thể tải bảng giỏ hàng"
                  description="Mất kết nối máy chủ tạm thời. Bộ lọc của bạn vẫn được giữ nguyên."
                  actionLabel="Thử tải lại"
                  onAction={() => setSimState('normal')}
                />
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-4">
                <StatePanel
                  icon={SearchX}
                  title="Không có dòng nào khớp bộ lọc"
                  description="Thử xóa điều kiện lọc để xem toàn bộ danh mục bất động sản."
                  actionLabel="Xóa bộ lọc"
                  onAction={handleResetFilters}
                />
              </div>
            ) : (
              <PropertyTableView
                properties={filteredProperties}
                onInspect={(p) => handleInspect(p, 'overview')}
              />
            )
          ) : null}

          {activeTab === 'compare' ? (
            <CompareView
              selected={comparedProperties}
              allProperties={properties}
              onAdd={handleToggleCompare}
              onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
              onClear={() => {
                const prev = compareIds;
                setCompareIds([]);
                showToast({
                  message: `Đã xóa ${prev.length} căn khỏi bảng so sánh`,
                  onUndo: () => setCompareIds(prev),
                });
              }}
              onInspect={(p) => handleInspect(p, 'overview')}
              onBackToExplore={() => setActiveTab('explore')}
            />
          ) : null}

          {activeTab === 'mortgage' ? (
            <MortgageCalculator
              properties={properties}
              selectedPropertyId={mortgagePropertyId}
              onSelectProperty={setMortgagePropertyId}
              onInspectProperty={(p) => handleInspect(p, 'overview')}
            />
          ) : null}
        </div>
      </main>

      <footer
        className={[
          'border-t border-hairline bg-surface pb-[calc(68px+env(safe-area-inset-bottom))]',
          compareIds.length >= 2 && activeTab === 'explore' ? 'md:pb-20' : 'md:pb-0',
        ].join(' ')}
      >
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <BrandLogo size={22} showTagline={false} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted tabular-nums">
            <span>TP. Hồ Chí Minh · Hà Nội · Đà Nẵng</span>
            <span className="text-hairline-strong" aria-hidden="true">·</span>
            <span className="font-mono">{properties.length} bất động sản</span>
            <span className="text-hairline-strong" aria-hidden="true">·</span>
            <span>Dữ liệu tham khảo 2026</span>
          </div>
        </div>
      </footer>

      <PropertyInspector
        property={inspectProperty}
        onClose={handleCloseInspect}
        initialTab={inspectTab}
        saved={inspectProperty ? savedIds.includes(inspectProperty.id) : false}
        compared={inspectProperty ? compareIds.includes(inspectProperty.id) : false}
        compareFull={compareIds.length >= 4}
        roleLocked={roleLocked}
        onUnlockRole={() => {
          setRoleUnlockedOverride(true);
        }}
        onToggleSave={handleToggleSave}
        onToggleCompare={handleToggleCompare}
        onOpenMortgage={handleOpenMortgage}
        existingBooking={currentBooking}
        onCreateBooking={handleCreateBooking}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
