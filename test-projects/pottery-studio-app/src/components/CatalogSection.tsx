import { useMemo, useState } from 'react';
import { Search, X, ShoppingBag, RotateCcw } from 'lucide-react';
import {
  GLAZE_FAMILIES,
  type GlazeFamily,
  type Product,
  type ProductCategory,
} from '../data/studioData';
import { formatVnd } from '../lib/format';
import { Button } from './ui/Button';
import { Combobox, type ComboboxOption } from './ui/Combobox';
import { Input } from './ui/Input';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealItem, RevealRegion } from './ui/RevealRegion';
import { SegmentedTabs, type TabOption } from './ui/SegmentedTabs';
import { StatusBadge } from './ui/StatusBadge';

type SortKey = 'newest' | 'price-asc' | 'price-desc';

interface CatalogSectionProps {
  products: Product[];
  glazeFilter: GlazeFamily;
  onGlazeFilterChange: (glaze: GlazeFamily) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  isOffline?: boolean;
}

const CATEGORY_TABS: TabOption<ProductCategory>[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'cup-bowl', label: 'Ly & chén' },
  { value: 'vase', label: 'Bình hoa' },
  { value: 'tea', label: 'Ấm trà' },
  { value: 'plate-tray', label: 'Đĩa & khay' },
];

const GLAZE_OPTIONS: ComboboxOption<GlazeFamily>[] = [
  { value: 'all', label: 'Mọi dòng men' },
  ...GLAZE_FAMILIES.map((g) => ({
    value: g.id as GlazeFamily,
    label: g.name,
    meta: g.temp,
  })),
];

const SORT_OPTIONS: ComboboxOption<SortKey>[] = [
  { value: 'newest', label: 'Mới ra lò' },
  { value: 'price-asc', label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' },
];

export function CatalogSection({
  products,
  glazeFilter,
  onGlazeFilterChange,
  onSelectProduct,
  onQuickAdd,
  isOffline = false,
}: CatalogSectionProps) {
  const [category, setCategory] = useState<ProductCategory>('all');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('newest');
  const [isLoading, setIsLoading] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const tabsWithCounts = useMemo(
    () =>
      CATEGORY_TABS.map((t) => ({
        ...t,
        count:
          t.value === 'all'
            ? products.length
            : products.filter((p) => p.category === t.value).length,
      })),
    [products],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (glazeFilter !== 'all' && p.glaze !== glazeFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.glazeLabel} ${p.categoryLabel} ${p.clayBody}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortKey === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortKey === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => b.batchDate.localeCompare(a.batchDate));
  }, [products, category, glazeFilter, query, sortKey]);

  const hasFilters = category !== 'all' || glazeFilter !== 'all' || query.trim() !== '';

  const resetFilters = () => {
    setCategory('all');
    onGlazeFilterChange('all');
    setQuery('');
    setSortKey('newest');
  };

  const handleRefresh = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 520);
  };

  const handleQuickAdd = (e: React.MouseEvent, p: Product) => {
    e.stopPropagation();
    if (p.stock <= 0) {
      onSelectProduct(p);
      return;
    }
    onQuickAdd(p);
    setAddedId(p.id);
    window.setTimeout(() => {
      setAddedId((cur) => (cur === p.id ? null : cur));
    }, 1200);
  };

  const filterKey = `${category}-${glazeFilter}-${sortKey}-${query.trim()}`;

  return (
    <section id="san-pham" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <RevealRegion direction="from-left" className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-[54ch]">
            <h2 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.015em] leading-[1.28] text-ink">
              Gốm thủ công sẵn kệ
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] text-ink-secondary leading-[1.6]">
              Mỗi món chỉ có vài chiếc mỗi mẻ lò. Nhấn xem chi tiết kích thước, cốt đất và đặt mua trực tiếp.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-ink-muted tabular-nums">
            <span>{filtered.length} sản phẩm</span>
            <Button
              size="compact"
              variant="ghost"
              actionState={isLoading ? 'loading' : 'idle'}
              icon={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={handleRefresh}
            >
              Cập nhật mẻ lò
            </Button>
          </div>
        </RevealRegion>

        {/* Same-row height-parity filter toolbar (h-11 mobile / h-9 desktop) */}
        <div
          role="toolbar"
          aria-label="Bộ lọc sản phẩm gốm"
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-8"
        >
          <SegmentedTabs
            value={category}
            onChange={setCategory}
            options={tabsWithCounts}
            ariaLabel="Lọc theo loại sản phẩm"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên, mã, chất đất..."
              aria-label="Tìm kiếm sản phẩm"
              wrapperClassName="w-full sm:w-[196px]"
              leadingIcon={<Search className="w-4 h-4" aria-hidden="true" />}
              trailing={
                query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Xóa từ khóa"
                    className="inline-flex h-7 w-7 items-center justify-center rounded text-ink-muted hover:text-ink touch-manipulation"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : null
              }
            />
            <Combobox
              value={glazeFilter}
              onChange={onGlazeFilterChange}
              options={GLAZE_OPTIONS}
              label="Lọc theo dòng men"
              prefix="Men:"
              className="flex-1 sm:flex-none sm:w-[206px]"
            />
            <Combobox
              value={sortKey}
              onChange={setSortKey}
              options={SORT_OPTIONS}
              label="Sắp xếp sản phẩm"
              align="right"
              className="flex-1 sm:flex-none sm:w-[152px]"
            />
          </div>
        </div>

        {isOffline && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-bad/25 bg-bad-bg px-4 py-3 text-sm text-bad">
            <span>Mất kết nối mạng. Dữ liệu giỏ hàng và bộ lọc vẫn được giữ nguyên.</span>
            <Button size="compact" variant="secondary" onClick={handleRefresh}>
              Thử lại
            </Button>
          </div>
        )}

        {/* Geometry-matched shimmer skeleton when refreshing batch */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-card border border-line bg-surface overflow-hidden"
              >
                <div className="aspect-[4/3] skeleton-shimmer" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                  <div className="h-3.5 w-1/2 rounded skeleton-shimmer" />
                  <div className="pt-2 flex justify-between items-center">
                    <div className="h-5 w-24 rounded skeleton-shimmer" />
                    <div className="h-9 w-20 rounded skeleton-shimmer" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-card border border-line bg-surface px-6 py-14 text-center space-y-3">
            <p className="font-display text-xl text-ink">Không tìm thấy món gốm phù hợp</p>
            <p className="text-sm text-ink-muted max-w-[42ch] mx-auto">
              Thử bỏ bớt bộ lọc dòng men hoặc gõ từ khóa khác như &ldquo;ấm trà&rdquo;, &ldquo;chén&rdquo;, &ldquo;bình hoa&rdquo;.
            </p>
            {hasFilters && (
              <div className="pt-2">
                <Button variant="primary" onClick={resetFilters}>
                  Xóa toàn bộ bộ lọc
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div key={filterKey} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((product, idx) => {
              const outOfStock = product.stock <= 0;
              const lowStock = product.stock > 0 && product.stock <= 3;

              return (
                <RevealItem key={product.id} index={idx}>
                  <InteractiveMediaCard
                    image={product.image}
                    alt={product.name}
                    cue={outOfStock ? 'Đặt trước' : 'Xem chi tiết'}
                    muted={outOfStock}
                    onClick={() => onSelectProduct(product)}
                  >
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex min-h-[28px] items-center justify-between gap-2 text-xs text-ink-muted">
                        <span>{product.glazeLabel}</span>
                        {outOfStock ? (
                          <StatusBadge tone="muted">Chờ mẻ mới</StatusBadge>
                        ) : lowStock ? (
                          <StatusBadge tone="accent">Còn {product.stock} chiếc</StatusBadge>
                        ) : (
                          <span className="font-mono tabular-nums">{product.sku}</span>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-[17px] font-medium leading-[1.35] text-ink group-hover/card:text-kiln transition-colors duration-150 line-clamp-2">
                        {product.name}
                      </h3>

                      <p className="mt-1 text-xs text-ink-muted truncate">{product.dimensions}</p>

                      <div className="mt-auto pt-4 border-t border-line/70 flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[15px] font-medium tabular-nums ${
                            outOfStock ? 'text-ink-muted' : 'text-ink'
                          }`}
                        >
                          {formatVnd(product.price)}
                        </span>

                        <Button
                          size="compact"
                          variant={outOfStock ? 'secondary' : 'primary'}
                          actionState={addedId === product.id ? 'success' : 'idle'}
                          icon={
                            outOfStock ? undefined : (
                              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                            )
                          }
                          onClick={(e) => handleQuickAdd(e, product)}
                          aria-label={
                            outOfStock
                              ? `Đặt trước ${product.name}`
                              : `Thêm ${product.name} vào giỏ`
                          }
                        >
                          {outOfStock ? 'Đặt trước' : 'Thêm giỏ'}
                        </Button>
                      </div>
                    </div>
                  </InteractiveMediaCard>
                </RevealItem>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
