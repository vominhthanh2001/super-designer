import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, MapPin, RefreshCw, WifiOff } from 'lucide-react';
import {
  SESSION_PACKAGES,
  STUDIO_BRANCHES,
  type AvailabilityTone,
  type PackageCategory,
  type SessionPackage,
  type StudioBranchId,
} from '../data/studioData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { Combobox, type ComboboxOption } from './ui/Combobox';
import { PageTransition } from './ui/PageTransition';
import { SegmentedTabs, type SegmentedTabItem } from './ui/SegmentedTabs';
import { pulseElement } from './ui/tactileFeedback';

interface BookingLedgerProps {
  isOnline: boolean;
  bookedSlots?: Record<string, string>;
  onSelectPackage: (
    pkg: SessionPackage,
    preferredBranch?: 'nashville' | 'london',
    triggerEl?: HTMLElement | null,
  ) => void;
}

type FilterKey = 'all' | PackageCategory;

const FILTER_ITEMS: SegmentedTabItem<FilterKey>[] = [
  { value: 'all', label: 'All' },
  { value: 'recording', label: 'Tracking' },
  { value: 'mastering', label: 'Mastering' },
  { value: 'craft', label: 'Vinyl & Craft' },
];

const BRANCH_OPTIONS: ComboboxOption<StudioBranchId>[] = [
  { value: 'all', label: 'Nashville & London', hint: 'Show both studio rooms' },
  { value: 'nashville', label: 'Nashville · Studio A', hint: 'Music Row · Includes lacquer lathe' },
  { value: 'london', label: 'London · Room B', hint: 'Soho · Tracking & Mastering' },
];

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function formatUsd(amount: number): string {
  return USD_FORMATTER.format(amount);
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

export function BookingLedger({
  isOnline,
  bookedSlots = {},
  onSelectPackage,
}: BookingLedgerProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [branch, setBranch] = useState<StudioBranchId>('all');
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
    if (!isOnline) {
      setRefreshState('error');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setRefreshState('idle'), 1500);
      return;
    }

    setRefreshing(true);
    setRefreshState('loading');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setRefreshing(false);
      setRefreshState('success');
      timerRef.current = window.setTimeout(() => setRefreshState('idle'), 1100);
    }, 340);
  };

  const visiblePackages = useMemo(() => {
    return SESSION_PACKAGES.filter((pkg) => {
      const matchCat = filter === 'all' || pkg.category === filter;
      const matchBranch = branch === 'all' || pkg.branches.includes(branch);
      return matchCat && matchBranch;
    });
  }, [branch, filter]);

  const preferredBranch = branch === 'all' ? undefined : branch;

  const renderEmptyState = () => (
    <div className="surface-panel rounded-[6px] px-6 py-10 sm:py-12 text-center space-y-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-tube-bright">
        Not available at the selected room
      </p>
      <h3 className="font-display text-lg sm:text-xl font-semibold text-ink-primary leading-[1.3]">
        12&quot; reference lacquer cutting and tube calibration are performed at our Nashville workshop.
      </h3>
      <p className="text-sm leading-[1.6] text-ink-secondary max-w-[54ch] mx-auto">
        London artists can upload pre-masters directly to Nashville for lacquer cuts, or browse tracking and mastering sessions at Soho Room B.
      </p>
      <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
        <Button
          variant="primary"
          size="md"
          onClick={() => setBranch('nashville')}
        >
          Switch to Nashville Shop
        </Button>
        <Button
          variant="secondary"
          size="md"
          onClick={() => setFilter('all')}
        >
          View All London Sessions
        </Button>
      </div>
    </div>
  );

  return (
    <section
      id="sessions"
      className="section-cadence border-t border-[rgba(255,255,255,0.08)]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Asymmetric section header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-8 lg:mb-10">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              03 / Session Rates &amp; Studio Schedule
            </p>
            <h2 className="mt-2.5 display-section text-ink-primary">
              Book tracking and mastering with our senior engineers.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-sm leading-[1.65] text-ink-secondary">
              Matched analog chains in Nashville and London. Reserve an attended room or send 24-bit pre-masters online for same-week turnaround.
            </p>
          </div>
        </div>

        {/* Two-studio orientation cards (click to filter branch; max 3 human cues per card) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {STUDIO_BRANCHES.map((st) => {
            const isSelected = branch === st.id;
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={isSelected}
                onClick={(event) => {
                  pulseElement(event.currentTarget, 'detent');
                  setBranch(isSelected ? 'all' : st.id);
                }}
                className={`text-left surface-panel rounded-[6px] p-5 border-l-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright ${
                  isSelected
                    ? 'border-l-tube-bright bg-surface-elevated'
                    : 'border-l-[rgba(255,255,255,0.14)] hover:bg-surface-elevated/70'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-tube-bright">
                      {st.city} · {st.roomName}
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink-primary leading-[1.45] inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0" strokeWidth={1.5} />
                      <span>{st.address}</span>
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-ink-muted py-1 leading-[1.45] shrink-0">
                    {isSelected ? 'Filtered' : 'View slots'}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-[1.6] text-ink-secondary">
                  {st.specialty}
                </p>
                <p className="mt-2 font-mono text-[11px] text-ink-muted tabular-nums">
                  {st.acousticHighlight} · {st.hours}
                </p>
              </button>
            );
          })}
        </div>

        {/* Authentic real-network offline reassurance strip (never shown when online) */}
        {!isOnline && (
          <div
            role="status"
            className="mb-6 surface-panel rounded-[6px] px-4 py-3 border-l-2 border-l-tube-bright flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-sm text-ink-primary">
              <WifiOff className="w-4 h-4 text-tube-bright shrink-0" strokeWidth={1.5} />
              <span>You are offline — session rates and your booking draft remain safe.</span>
            </div>
            <Button variant="secondary" size="sm" onClick={handleRefreshSchedule}>
              Retry
            </Button>
          </div>
        )}

        {/* Synchronized filter toolbar (Tier 2 functional zone: exact height parity across siblings) */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 mb-6">
          <div className="w-full sm:w-auto">
            <SegmentedTabs
              value={filter}
              items={FILTER_ITEMS}
              onChange={setFilter}
              ariaLabel="Filter by service category"
              className="w-full sm:w-auto sm:min-w-[368px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Combobox
              value={branch}
              options={BRANCH_OPTIONS}
              onChange={setBranch}
              ariaLabel="Select studio location"
              className="flex-1 sm:flex-initial"
            />
            <Button
              variant="secondary"
              size="md"
              actionState={refreshState}
              icon={<RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />}
              onClick={handleRefreshSchedule}
            >
              Refresh Slots
            </Button>
          </div>
        </div>

        {/* Empty state when branch + category has 0 offerings */}
        {!refreshing && visiblePackages.length === 0 ? (
          <PageTransition key={`empty-${filter}-${branch}`}>
            {renderEmptyState()}
          </PageTransition>
        ) : (
          <>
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
                        Session &amp; Room
                      </th>
                      <th
                        scope="col"
                        className="py-3.5 px-5 font-mono text-[11px] uppercase tracking-[0.07em] font-medium text-ink-muted"
                      >
                        Sonic Outcome &amp; Signal Path
                      </th>
                      <th
                        scope="col"
                        className="py-3.5 px-5 font-mono text-[11px] uppercase tracking-[0.07em] font-medium text-ink-muted"
                      >
                        Availability
                      </th>
                      <th
                        scope="col"
                        className="py-3.5 px-5 font-mono text-[11px] uppercase tracking-[0.07em] font-medium text-ink-muted text-right tabular-nums"
                      >
                        Rate (USD)
                      </th>
                      <th scope="col" className="py-3.5 px-5 rounded-tr-[6px] text-right w-[132px]">
                        <span className="sr-only">Action</span>
                      </th>
                    </tr>
                  </thead>
                  <PageTransition
                    as="tbody"
                    key={`${filter}-${branch}`}
                    className="divide-y divide-[rgba(255,255,255,0.08)]"
                  >
                    {refreshing
                      ? Array.from({ length: Math.max(2, visiblePackages.length) }).map((_, idx) => (
                          <tr key={`sk-${idx}`} aria-busy="true">
                            <td className="py-5 px-5">
                              <div className="h-4 w-48 rounded-[3px] skeleton-shimmer" />
                              <div className="mt-2 h-3 w-36 rounded-[3px] skeleton-shimmer" />
                            </td>
                            <td className="py-5 px-5">
                              <div className="h-4 w-64 rounded-[3px] skeleton-shimmer" />
                              <div className="mt-2 h-3 w-52 rounded-[3px] skeleton-shimmer" />
                            </td>
                            <td className="py-5 px-5">
                              <div className="h-6 w-28 rounded-[3px] skeleton-shimmer" />
                            </td>
                            <td className="py-5 px-5 text-right">
                              <div className="ml-auto h-4 w-20 rounded-[3px] skeleton-shimmer" />
                            </td>
                            <td className="py-5 px-5 text-right">
                              <div className="ml-auto h-8 w-20 rounded-[4px] skeleton-shimmer" />
                            </td>
                          </tr>
                        ))
                      : visiblePackages.map((pkg) => {
                          const isFull = pkg.availabilityTone === 'full';
                          const bookedCode = bookedSlots[pkg.id];
                          return (
                            <tr
                              key={pkg.id}
                              onClick={(event) =>
                                onSelectPackage(pkg, preferredBranch, event.currentTarget)
                              }
                              className={`group cursor-pointer hover:bg-surface-hover/70 transition-colors duration-150 ${
                                bookedCode ? 'bg-tube/[0.04]' : ''
                              }`}
                            >
                              <td className="py-5 px-5 align-top">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-display text-base font-semibold text-ink-primary group-hover:text-tube-bright transition-colors duration-150 leading-[1.35]">
                                    {pkg.name}
                                  </p>
                                  {bookedCode && (
                                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] px-2 py-0.5 rounded-[2px] bg-tube/15 border border-tube/40 text-tube-bright whitespace-nowrap">
                                      Held · {bookedCode}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-xs text-ink-muted leading-[1.5]">
                                  {pkg.branchLabel} · {pkg.durationNote}
                                </p>
                              </td>
                              <td className="py-5 px-5 align-top">
                                <p className="text-sm text-ink-primary leading-[1.5] max-w-[42ch]">
                                  {pkg.outcomeNote}
                                </p>
                                <p className="mt-1 text-xs text-ink-muted leading-[1.5] max-w-[42ch]">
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
                                {formatUsd(pkg.priceUsd)}
                              </td>
                              <td className="py-5 px-5 align-top text-right">
                                <Button
                                  variant={isFull ? 'ghost' : 'secondary'}
                                  size="sm"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    onSelectPackage(pkg, preferredBranch, event.currentTarget);
                                  }}
                                >
                                  {bookedCode ? 'Booked' : isFull ? 'Waitlist' : 'Select'}
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                  </PageTransition>
                </table>
              </div>
            </div>

            {/* Mobile stacked editorial cards (< 768px): 3 human cues upfront + Collapsible deliverables */}
            <PageTransition key={`mobile-${filter}-${branch}`} className="md:hidden space-y-4">
              {refreshing
                ? Array.from({ length: Math.max(2, visiblePackages.length) }).map((_, idx) => (
                    <div key={`msk-${idx}`} className="surface-card rounded-[6px] p-5 space-y-4" aria-busy="true">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-2 flex-1">
                          <div className="h-5 w-44 rounded-[3px] skeleton-shimmer" />
                          <div className="h-3 w-36 rounded-[3px] skeleton-shimmer" />
                        </div>
                        <div className="h-6 w-24 rounded-[3px] skeleton-shimmer" />
                      </div>
                      <div className="h-4 w-full rounded-[3px] skeleton-shimmer" />
                      <div className="pt-3 border-t border-[rgba(255,255,255,0.08)] flex items-center justify-between">
                        <div className="h-5 w-20 rounded-[3px] skeleton-shimmer" />
                        <div className="h-11 w-28 rounded-[4px] skeleton-shimmer" />
                      </div>
                    </div>
                  ))
                : visiblePackages.map((pkg) => {
                    const isFull = pkg.availabilityTone === 'full';
                    const bookedCode = bookedSlots[pkg.id];
                    return (
                      <article
                        key={pkg.id}
                        className={`relative surface-card rounded-[6px] p-5 space-y-3.5 overflow-hidden ${
                          bookedCode ? 'border-tube/45' : ''
                        }`}
                      >
                        {bookedCode && (
                          <span
                            key={`card-pulse-${bookedCode}`}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-tube/25 relay-pulse-overlay"
                          />
                        )}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-display text-lg font-semibold text-ink-primary leading-[1.3]">
                              {pkg.name}
                            </h3>
                            <p className="mt-1 text-xs text-ink-muted leading-[1.45]">
                              {pkg.branchLabel} · {pkg.durationNote}
                            </p>
                          </div>
                          <AvailabilityTag
                            label={bookedCode ? `Held · ${bookedCode}` : pkg.availabilityLabel}
                            tone={bookedCode ? 'open' : pkg.availabilityTone}
                          />
                        </div>

                        <p className="text-sm text-ink-secondary leading-[1.6]">
                          {pkg.outcomeNote}
                        </p>

                        <Collapsible title="Deliverables" meta={`${pkg.deliverables.length} items`} indent>
                          <ul className="space-y-1.5 text-xs leading-[1.55]">
                            {pkg.deliverables.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </Collapsible>

                        <div className="pt-3 border-t border-[rgba(255,255,255,0.08)] flex items-center justify-between gap-4">
                          <span className="font-mono text-base font-medium text-ink-primary tabular-nums">
                            {formatUsd(pkg.priceUsd)}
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
                            onClick={(event) =>
                              onSelectPackage(pkg, preferredBranch, event.currentTarget)
                            }
                          >
                            {bookedCode ? 'Book Another' : isFull ? 'Join Waitlist' : 'Book Session'}
                          </Button>
                        </div>
                      </article>
                    );
                  })}
            </PageTransition>
          </>
        )}
      </div>
    </section>
  );
}
