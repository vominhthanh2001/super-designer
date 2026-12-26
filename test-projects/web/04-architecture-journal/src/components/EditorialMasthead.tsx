import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, BookOpen, Check, X } from 'lucide-react';
import {
  CHAPTER_NAV,
  FontScaleMode,
  ISSUES,
  IssueId,
  MASTHEAD_SECTIONS,
} from '../data/journalData';
import { BrandLogo } from './ui/BrandLogo';
import { Button } from './ui/Button';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { OverlaySurface } from './ui/OverlaySurface';
import { SegmentedTabs, SegmentedTabOption } from './ui/SegmentedTabs';
import { smoothScrollTo } from './ui/useSmoothScroll';

interface EditorialMastheadProps {
  activeIssueId: IssueId;
  onIssueChange: (id: IssueId) => void;
  fontScale: FontScaleMode;
  onFontScaleChange: (mode: FontScaleMode) => void;
  activeSectionId: string;
  savedCount: number;
  folioPulseActive: boolean;
  onOpenFolio: () => void;
  desktopFolioRef: React.RefObject<HTMLButtonElement>;
  mobileFolioRef: React.RefObject<HTMLButtonElement>;
}

const ISSUE_OPTIONS: ComboboxOption[] = ISSUES.map((issue) => ({
  value: issue.id,
  label: issue.selectLabel,
  meta: issue.seasonLabel.split(' · ').slice(1, 2).join(''),
}));

const FONT_SCALE_OPTIONS: SegmentedTabOption<FontScaleMode>[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'relaxed', label: 'Relaxed' },
];

/**
 * Calm sticky top editorial masthead:
 * - Desktop (>= 768px): BrandLogo, 3 scroll-spy anchor links, issue Combobox,
 *   reading-size toggle, and reachable Reading Folio receiver (exact h-9 parity).
 * - Mobile (< 768px): slim 56px bar (<= 108px sticky budget) with BrandLogo,
 *   reachable Folio receiver (>= 44x44px), and Index sheet button (>= 44x44px).
 */
export const EditorialMasthead: React.FC<EditorialMastheadProps> = ({
  activeIssueId,
  onIssueChange,
  fontScale,
  onFontScaleChange,
  activeSectionId,
  savedCount,
  folioPulseActive,
  onOpenFolio,
  desktopFolioRef,
  mobileFolioRef,
}) => {
  const [stuck, setStuck] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeIssue = ISSUES.find((item) => item.id === activeIssueId) ?? ISSUES[0];

  useEffect(() => {
    let rafId: number | null = null;
    let lastStuck = false;

    const updateProgress = () => {
      rafId = null;
      const scrollTop = Math.max(0, window.scrollY);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const nextStuck = scrollTop > 12;
      if (nextStuck !== lastStuck) {
        lastStuck = nextStuck;
        setStuck(nextStuck);
      }
    };

    const onScrollOrResize = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const activeNavGroup =
    activeSectionId === 'plates'
      ? 'plates'
      : activeSectionId === 'material-dossier'
        ? 'material-dossier'
        : 'chapter-1';

  const handleMobileJump = (id: string) => {
    setMobileMenuOpen(false);
    window.setTimeout(() => {
      smoothScrollTo(id);
    }, 180);
  };

  return (
    <>
      <header className="masthead-shell safe-top-bar" data-stuck={stuck ? 'true' : 'false'}>
        <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
          {/* Brand anchor */}
          <a
            href="#top"
            aria-label="Monolith — Return to top"
            className="inline-flex h-11 md:h-9 shrink-0 items-center text-ink-primary hover:opacity-85 transition-opacity duration-150"
          >
            <span className="hidden md:inline-flex">
              <BrandLogo editionLabel={activeIssue.code} />
            </span>
            <span className="inline-flex md:hidden">
              <BrandLogo compact />
            </span>
          </a>

          {/* Desktop primary section anchors with active scroll-spy indicator */}
          <nav
            aria-label="Journal sections"
            className="hidden lg:flex items-center gap-6 xl:gap-8"
          >
            {MASTHEAD_SECTIONS.map((sec) => {
              const isActive = activeNavGroup === sec.id;
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative inline-flex h-9 items-center text-sm leading-[1.4] transition-colors duration-150 ${
                    isActive
                      ? 'font-medium text-ink-primary'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  <span>{sec.label}</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-laterite transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Desktop right controls: issue picker + reading size + reachable Folio receiver (exact h-9 parity) */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Combobox
              value={activeIssueId}
              options={ISSUE_OPTIONS}
              onChange={(val) => onIssueChange(val as IssueId)}
              ariaLabel="Select Monolith issue"
              menuAlign="right"
              className="w-[236px] xl:w-[264px]"
            />
            <SegmentedTabs
              value={fontScale}
              options={FONT_SCALE_OPTIONS}
              onChange={onFontScaleChange}
              ariaLabel="Reading type size"
              className="shrink-0"
            />
            <button
              ref={desktopFolioRef}
              type="button"
              onClick={onOpenFolio}
              aria-label={`Open Reading Folio (${savedCount} saved plates)`}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] border px-2.5 text-xs font-medium leading-[1.4] transition-colors duration-150 ${
                savedCount > 0
                  ? 'border-laterite/50 bg-laterite-soft text-ink-primary hover:border-laterite'
                  : 'border-strong bg-paper-mount text-ink-secondary hover:border-ink-primary hover:text-ink-primary'
              } ${folioPulseActive ? 'folio-receiver-pulse' : ''}`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 shrink-0 ${
                  savedCount > 0 ? 'fill-laterite text-laterite' : 'text-ink-secondary'
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Folio</span>
              <span
                className={`tabular-mono text-[11px] font-medium ${
                  savedCount > 0 ? 'text-laterite' : 'text-ink-muted'
                }`}
              >
                {String(savedCount).padStart(2, '0')}
              </span>
            </button>
          </div>

          {/* Mobile compact controls: reachable Folio receiver + Index sheet trigger */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              ref={mobileFolioRef}
              type="button"
              onClick={onOpenFolio}
              aria-label={`Open Reading Folio (${savedCount} saved plates)`}
              className={`inline-flex min-w-[44px] h-11 shrink-0 items-center justify-center gap-1.5 rounded-[4px] border px-2.5 text-sm font-medium leading-[1.4] transition-colors duration-150 ${
                savedCount > 0
                  ? 'border-laterite/50 bg-laterite-soft text-ink-primary'
                  : 'border-strong bg-paper-mount text-ink-secondary'
              } ${folioPulseActive ? 'folio-receiver-pulse' : ''}`}
            >
              <Bookmark
                className={`h-4 w-4 shrink-0 ${
                  savedCount > 0 ? 'fill-laterite text-laterite' : 'text-ink-secondary'
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className={`tabular-mono text-xs ${savedCount > 0 ? 'text-laterite font-medium' : 'text-ink-muted'}`}>
                {savedCount}
              </span>
            </button>

            <Button
              variant="secondary"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open contents, issue archive, and reading size"
              icon={<BookOpen className="h-4 w-4 text-laterite" strokeWidth={1.5} aria-hidden="true" />}
              className="px-3 text-sm"
            >
              {activeIssue.code.replace('ISSUE ', 'No. ')} · Index
            </Button>
          </div>
        </div>

        {/* GPU-composited reading progress hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-laterite"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      {/* Mobile Reading Sheet: Issue Switcher + Reading Size + Chapter Jump */}
      <OverlaySurface
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        ariaLabel="Monolith reading controls and index"
        placement="bottom-sheet"
        maxWidthClass="max-w-lg"
      >
        <div className="flex items-center justify-between gap-3 border-b border-hairline bg-paper-canvas px-4 py-3">
          <div>
            <p className="folio-label text-laterite font-medium">Monolith</p>
            <p className="text-sm font-medium leading-[1.4] text-ink-primary">
              Contents &amp; Issue Archive
            </p>
          </div>
          <Button
            variant="ghost"
            size="compact"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close contents sheet"
            className="min-w-[44px]"
            icon={<X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />}
          />
        </div>

        <div className="space-y-6 px-4 py-5">
          {/* Font Scale */}
          <div className="flex items-center justify-between gap-4 border-b border-hairline pb-5">
            <div>
              <p className="folio-label text-ink-muted">Reading Type</p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Adjust essay text scale &amp; measure
              </p>
            </div>
            <SegmentedTabs
              value={fontScale}
              options={FONT_SCALE_OPTIONS}
              onChange={onFontScaleChange}
              ariaLabel="Mobile reading type size"
            />
          </div>

          {/* Issue Switcher */}
          <div>
            <p className="folio-label text-ink-muted mb-2.5">Select Issue</p>
            <div className="divide-y divide-hairline border border-hairline bg-paper-canvas">
              {ISSUES.map((issue) => {
                const selected = issue.id === activeIssueId;
                return (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => {
                      onIssueChange(issue.id);
                      setMobileMenuOpen(false);
                    }}
                    aria-pressed={selected}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors duration-150 ${
                      selected
                        ? 'bg-paper-folio text-ink-primary'
                        : 'bg-paper-mount text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-[1.4] text-ink-primary">
                        {issue.selectLabel}
                      </span>
                      <span className="block text-xs leading-[1.45] text-ink-secondary">
                        {issue.surveyLocations}
                      </span>
                    </span>
                    <Check
                      className={`h-4 w-4 shrink-0 text-laterite transition-opacity duration-150 ${
                        selected ? 'opacity-100' : 'opacity-0'
                      }`}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick section navigation */}
          <div>
            <p className="folio-label text-ink-muted mb-2">Jump to Section</p>
            <nav aria-label="Jump to section (mobile)" className="divide-y divide-hairline">
              {CHAPTER_NAV.map((item) => {
                const active = item.id === activeSectionId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileJump(item.id)}
                    className={`flex min-h-[46px] w-full items-baseline gap-3 py-2.5 text-left text-sm leading-[1.45] transition-colors duration-150 ${
                      active
                        ? 'font-medium text-laterite'
                        : 'text-ink-primary hover:text-laterite'
                    }`}
                  >
                    <span className="tabular-mono text-xs text-ink-muted">
                      {item.ordinal}
                    </span>
                    <span>{item.title}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </OverlaySurface>
    </>
  );
};
