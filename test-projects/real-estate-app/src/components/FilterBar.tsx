import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { LEGAL_OPTIONS, PROPERTY_TYPES, type CityId, type LegalStatus, type PropertyType } from '../data/properties';
import { Button, Combobox, Input, RevealRegion, type ComboboxOption } from './ui';

export type PriceBucket = 'all' | 'under-10' | '10-25' | '25-50' | 'over-50';
export type BedroomFilter = 'all' | '0' | '1' | '2' | '3' | '4+';
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'unit-asc' | 'area-desc';

export interface FilterState {
  search: string;
  city: 'all' | CityId;
  type: 'all' | PropertyType;
  price: PriceBucket;
  legal: 'all' | LegalStatus;
  bedrooms: BedroomFilter;
  sort: SortOption;
}

export const INITIAL_FILTERS: FilterState = {
  search: '',
  city: 'all',
  type: 'all',
  price: 'all',
  legal: 'all',
  bedrooms: 'all',
  sort: 'featured',
};

const CITY_OPTS: ComboboxOption<FilterState['city']>[] = [
  { value: 'all', label: 'Thành phố' },
  { value: 'hcm', label: 'TP. Hồ Chí Minh' },
  { value: 'hn', label: 'Hà Nội' },
  { value: 'dn', label: 'Đà Nẵng' },
];

const TYPE_OPTS: ComboboxOption<FilterState['type']>[] = [
  { value: 'all', label: 'Loại hình' },
  ...PROPERTY_TYPES.map((t) => ({ value: t, label: t })),
];

const PRICE_OPTS: ComboboxOption<PriceBucket>[] = [
  { value: 'all', label: 'Mức giá' },
  { value: 'under-10', label: 'Dưới 10 tỷ' },
  { value: '10-25', label: '10 – 25 tỷ' },
  { value: '25-50', label: '25 – 50 tỷ' },
  { value: 'over-50', label: 'Trên 50 tỷ' },
];

const LEGAL_OPTS: ComboboxOption<FilterState['legal']>[] = [
  { value: 'all', label: 'Pháp lý' },
  ...LEGAL_OPTIONS.map((l) => ({ value: l, label: l })),
];

const BED_OPTS: ComboboxOption<BedroomFilter>[] = [
  { value: 'all', label: 'Phòng ngủ' },
  { value: '0', label: '0 PN / Đất' },
  { value: '1', label: '1 PN' },
  { value: '2', label: '2 PN' },
  { value: '3', label: '3 PN' },
  { value: '4+', label: '4+ PN' },
];

const SORT_OPTS: ComboboxOption<SortOption>[] = [
  { value: 'featured', label: 'Ưu tiên nổi bật' },
  { value: 'price-asc', label: 'Giá thấp đến cao' },
  { value: 'price-desc', label: 'Giá cao đến thấp' },
  { value: 'unit-asc', label: 'Đơn giá/m² thấp' },
  { value: 'area-desc', label: 'Diện tích lớn nhất' },
];

export interface FilterBarProps {
  filters: FilterState;
  onChange: (next: Partial<FilterState>) => void;
  onReset: () => void;
  resultCount: number;
  avgUnitPrice: number;
  soldCount: number;
  showMoreMobile: boolean;
  onToggleMoreMobile: () => void;
}

export function FilterBar({
  filters,
  onChange,
  onReset,
  resultCount,
  avgUnitPrice,
  soldCount,
  showMoreMobile,
  onToggleMoreMobile,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.city !== 'all' ||
    filters.type !== 'all' ||
    filters.price !== 'all' ||
    filters.legal !== 'all' ||
    filters.bedrooms !== 'all' ||
    filters.sort !== 'featured';

  return (
    <section
      aria-label="Bộ lọc tìm kiếm bất động sản"
      className="bg-surface border-b border-hairline px-4 lg:px-6 py-2.5"
    >
      <RevealRegion direction="fade" delayMs={40} className="max-w-[1600px] mx-auto flex flex-col gap-2">
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2">
          <div className="relative flex-1 min-w-[175px] lg:max-w-[220px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={filters.search}
              onChange={(e) => onChange({ search: e.target.value })}
              placeholder="Tìm dự án, quận..."
              aria-label="Tìm kiếm dự án, quận, mã căn"
              className="pl-9"
            />
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={onToggleMoreMobile}
            aria-expanded={showMoreMobile}
            className="lg:hidden shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Bộ lọc
          </Button>

          <div
            className={[
              'w-full lg:w-auto lg:flex flex-wrap lg:flex-nowrap items-center gap-2',
              showMoreMobile ? 'grid grid-cols-2' : 'hidden',
            ].join(' ')}
          >
            <Combobox
              ariaLabel="Thành phố"
              value={filters.city}
              onChange={(v) => onChange({ city: v })}
              options={CITY_OPTS}
              className="lg:w-[144px]"
            />

            <Combobox
              ariaLabel="Loại hình"
              value={filters.type}
              onChange={(v) => onChange({ type: v })}
              options={TYPE_OPTS}
              className="lg:w-[120px]"
            />

            <Combobox
              ariaLabel="Khoảng giá"
              value={filters.price}
              onChange={(v) => onChange({ price: v })}
              options={PRICE_OPTS}
              className="lg:w-[120px]"
            />

            <Combobox
              ariaLabel="Pháp lý"
              value={filters.legal}
              onChange={(v) => onChange({ legal: v })}
              options={LEGAL_OPTS}
              className="lg:w-[148px]"
              menuClassName="min-w-[200px]"
            />

            <Combobox
              ariaLabel="Số phòng ngủ"
              value={filters.bedrooms}
              onChange={(v) => onChange({ bedrooms: v })}
              options={BED_OPTS}
              className="lg:w-[126px]"
            />

            <Combobox
              ariaLabel="Sắp xếp kết quả"
              value={filters.sort}
              onChange={(v) => onChange({ sort: v })}
              options={SORT_OPTS}
              align="right"
              className="lg:w-[156px]"
              menuClassName="min-w-[190px]"
            />

            {hasActiveFilters ? (
              <Button variant="ghost" size="sm" onClick={onReset} className="col-span-2 lg:col-span-1 shrink-0">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa lọc
              </Button>
            ) : null}
          </div>

          <div className="hidden xl:flex items-center gap-2 ml-auto shrink-0 font-mono text-xs text-ink-secondary tabular-nums whitespace-nowrap">
            <span className="font-semibold text-ink">{resultCount} BĐS</span>
            <span className="text-hairline-strong" aria-hidden="true">·</span>
            <span>
              TB {resultCount > 0 ? avgUnitPrice.toFixed(1).replace('.', ',') : '0,0'} tr/m²
            </span>
            <span className="text-hairline-strong" aria-hidden="true">·</span>
            <span>{soldCount} đã bán</span>
          </div>
        </div>

        <div className="xl:hidden flex items-center justify-between text-xs font-mono text-ink-secondary tabular-nums">
          <span>
            <strong className="font-semibold text-ink">{resultCount}</strong> bất động sản
          </span>
          <span>
            TB {resultCount > 0 ? avgUnitPrice.toFixed(1).replace('.', ',') : '0,0'} tr/m² · {soldCount} đã bán
          </span>
        </div>
      </RevealRegion>
    </section>
  );
}
