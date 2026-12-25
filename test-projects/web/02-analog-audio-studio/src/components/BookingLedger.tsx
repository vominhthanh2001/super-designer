import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import {
  SESSION_PACKAGES,
  type AvailabilityTone,
  type SessionPackage,
} from '../data/studioData';
import { Button, type ButtonActionState } from './ui/Button';
import { PageTransition } from './ui/PageTransition';
import { SegmentedTabs, type SegmentedTabItem } from './ui/SegmentedTabs';

interface BookingLedgerProps {
  onSelectPackage: (pkg: SessionPackage) => void;
}

type FilterKey = 'all' | 'mastering' | 'craft';

const FILTER_ITEMS: SegmentedTabItem<FilterKey>[] = [
  { value: 'all', label: 'Tất cả gói' },
  { value: 'mastering', label: 'Mastering' },
  { value: 'craft', label: 'Đĩa than & Xưởng' },
];

const VND_FORMATTER = new Intl.NumberFormat('vi-VN');

function formatVnd(amount: number): string {
  return `${VND_FORMATTER.format(amount)} ₫`;
}

/**
 * Experience-mode availability indicators harmonized strictly with dark charcoal + tube amber
 * (ZERO alien green/yellow/red admin pills).
 */
function AvailabilityTag({
  label,
  tone,
}: {
  label: string;
  tone: AvailabilityTone;
}) {
  if (tone === 'open') {
    return (
      <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[2px] text-xs font-medium leading-[1.45] text-tube-bright bg-tube/10 border border-tube/35 whitespace-nowrap">
        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-tube-bright shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (tone === 'scheduled') {
    return (
      <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[2px] text-xs font-medium leading-[1.45] text-ink-primary bg-surface-hover border border-[rgba(255,255,255,0.12)] whitespace-nowrap">
        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-ink-secondary shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[2px] text-xs font-medium leading-[1.45] text-ink-muted bg-surface-primary border border-[rgba(255,255,255,0.08)] whitespace-nowrap">
      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-ink-muted/60 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function BookingLedger({ onSelectPackage }: BookingLedgerProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshState, setRefreshState] = useState<ButtonActionState>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleRefreshSchedule = () => {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshState('loading');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setRefreshing(false);
      setRefreshState('success');
      timerRef.current = window.setTimeout(() => setRefreshState('idle'), 1100);
    }, 320);
  };

  const visiblePackages = useMemo(() => {
    if (filter === 'all') return SESSION_PACKAGES;
    return SESSION_PACKAGES.filter((pkg) => pkg.category === filter);
  }, [filter]);

  return (
    <section
      id="dat-lich"
      className="section-cadence border-t border-[rgba(255,255,255,0.08)]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Asymmetric header + synchronized filter bar (Tier 2 functional zone: immediate mount) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-10 lg:mb-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              03 / Biểu phí &amp; lịch phòng thu
            </p>
            <h2 className="mt-2.5 display-section text-ink-primary">
              Đặt phiên Mastering trực tiếp cùng kỹ sư phòng thu.
            </h2>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 flex flex-wrap items-center sm:justify-end gap-2">
            <SegmentedTabs
              value={filter}
              items={FILTER_ITEMS}
              onChange={setFilter}
              ariaLabel="Lọc hạng mục dịch vụ"
              className="w-full sm:w-auto sm:min-w-[330px]"
            />
            <Button
              variant="secondary"
              size="md"
              actionState={refreshState}
              icon={<RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />}
              onClick={handleRefreshSchedule}
            >
              Cập nhật lịch
            </Button>
          </div>
        </div>

        {/* Desktop calm editorial rate ledger (Experience mode — zero admin checkboxes/CSV chrome) */}
        <div className="hidden md:block">
          <div className="surface-panel rounded-[6px] overflow-x-clip">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-[var(--header-h)] z-10 bg-surface-elevated border-b border-[rgba(255,255,255,0.1)]">
                <tr>
                  <th
                    scope="col"
                    className="py-3.5 px-5 rounded-tl-[6px] font-mono text-[11px] uppercase tracking-[0.07em] font-medium text-ink-muted"
                  >
                    Gói dịch vụ
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 px-5 font-mono text-[11px] uppercase tracking-[0.07em] font-medium text-ink-muted"
                  >
                    Chuỗi tín hiệu &amp; bàn giao
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 px-5 font-mono text-[11px] uppercase tracking-[0.07em] font-medium text-ink-muted"
                  >
                    Lịch phòng
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 px-5 font-mono text-[11px] uppercase tracking-[0.07em] font-medium text-ink-muted text-right tabular-nums"
                  >
                    Chi phí (VNĐ)
                  </th>
                  <th scope="col" className="py-3.5 px-5 rounded-tr-[6px] text-right w-[132px]">
                    <span className="sr-only">Đặt lịch</span>
                  </th>
                </tr>
              </thead>
              <PageTransition
                as="tbody"
                key={filter}
                className="divide-y divide-[rgba(255,255,255,0.08)]"
              >
                {refreshing
                  ? Array.from({ length: visiblePackages.length }).map((_, idx) => (
                      <tr key={`sk-${idx}`} aria-busy="true">
                        <td className="py-5 px-5">
                          <div className="h-4 w-44 rounded-[3px] skeleton-shimmer" />
                          <div className="mt-2 h-3 w-28 rounded-[3px] skeleton-shimmer" />
                        </td>
                        <td className="py-5 px-5">
                          <div className="h-4 w-60 rounded-[3px] skeleton-shimmer" />
                        </td>
                        <td className="py-5 px-5">
                          <div className="h-6 w-28 rounded-[3px] skeleton-shimmer" />
                        </td>
                        <td className="py-5 px-5 text-right">
                          <div className="ml-auto h-4 w-24 rounded-[3px] skeleton-shimmer" />
                        </td>
                        <td className="py-5 px-5 text-right">
                          <div className="ml-auto h-8 w-20 rounded-[4px] skeleton-shimmer" />
                        </td>
                      </tr>
                    ))
                  : visiblePackages.map((pkg) => {
                  const isFull = pkg.availabilityTone === 'full';
                  return (
                    <tr
                      key={pkg.id}
                      onClick={() => onSelectPackage(pkg)}
                      className="group cursor-pointer hover:bg-surface-hover/70 transition-colors duration-150"
                    >
                      <td className="py-5 px-5 align-top">
                        <p className="font-display text-base font-semibold text-ink-primary group-hover:text-tube-bright transition-colors duration-150 leading-[1.35]">
                          {pkg.name}
                        </p>
                        <p className="mt-1 text-xs text-ink-muted leading-[1.5]">
                          {pkg.durationNote}
                        </p>
                      </td>
                      <td className="py-5 px-5 align-top">
                        <p className="text-sm text-ink-secondary leading-[1.55] max-w-[38ch]">
                          {pkg.signalPathNote}
                        </p>
                      </td>
                      <td className="py-5 px-5 align-top">
                        <AvailabilityTag
                          label={pkg.availabilityLabel}
                          tone={pkg.availabilityTone}
                        />
                      </td>
                      <td className="py-5 px-5 align-top text-right font-mono text-[15px] font-medium text-ink-primary tabular-nums whitespace-nowrap">
                        {formatVnd(pkg.priceVnd)}
                      </td>
                      <td className="py-5 px-5 align-top text-right">
                        <Button
                          variant={isFull ? 'ghost' : 'secondary'}
                          size="sm"
                          onClick={(event) => {
                            event.stopPropagation();
                            onSelectPackage(pkg);
                          }}
                        >
                          {isFull ? 'Ghi danh' : 'Chọn gói'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </PageTransition>
            </table>
          </div>
        </div>

        {/* Mobile stacked editorial cards (< 768px): quiet filter PageTransition, zero staggered waterfall */}
        <PageTransition key={`mobile-${filter}`} className="md:hidden space-y-4">
          {visiblePackages.map((pkg) => {
            const isFull = pkg.availabilityTone === 'full';
            return (
              <article key={pkg.id} className="surface-card rounded-[6px] p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-ink-primary leading-[1.3]">
                      {pkg.name}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      {pkg.durationNote}
                    </p>
                  </div>
                  <AvailabilityTag
                    label={pkg.availabilityLabel}
                    tone={pkg.availabilityTone}
                  />
                </div>

                <p className="text-sm text-ink-secondary leading-[1.6]">
                  {pkg.signalPathNote}
                </p>

                <div className="pt-3 border-t border-[rgba(255,255,255,0.08)] flex items-center justify-between gap-4">
                  <span className="font-mono text-base font-medium text-ink-primary tabular-nums">
                    {formatVnd(pkg.priceVnd)}
                  </span>
                  <Button
                    variant={isFull ? 'secondary' : 'primary'}
                    size="md"
                    icon={
                      <ArrowUpRight
                        className="w-4 h-4"
                        strokeWidth={1.5}
                        strokeLinecap="square"
                        strokeLinejoin="miter"
                      />
                    }
                    onClick={() => onSelectPackage(pkg)}
                  >
                    {isFull ? 'Ghi danh chờ' : 'Đặt phiên'}
                  </Button>
                </div>
              </article>
            );
          })}
        </PageTransition>
      </div>
    </section>
  );
}
