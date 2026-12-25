import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, X } from 'lucide-react';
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
}

const ISSUE_OPTIONS: ComboboxOption[] = ISSUES.map((issue) => ({
  value: issue.id,
  label: issue.selectLabel,
  meta: issue.seasonLabel.split(' · ').slice(1, 2).join(''),
}));

const FONT_SCALE_OPTIONS: SegmentedTabOption<FontScaleMode>[] = [
  { value: 'chuan', label: 'Chuẩn' },
  { value: 'rong', label: 'Rộng' },
];

/**
 * Calm sticky top editorial masthead:
 * - Desktop (>= 768px): stably pinned visible with BrandLogo, 3 scroll-spy anchor links,
 *   1 issue context picker (Combobox), and 1 reading-size toggle (exact h-9 height parity).
 * - Mobile (< 768px): strictly 1 brand title + 1 action button opening a clean bottom sheet
 *   (zero truncated dropdowns or stacked header rows).
 */
export const EditorialMasthead: React.FC<EditorialMastheadProps> = ({
  activeIssueId,
  onIssueChange,
  fontScale,
  onFontScaleChange,
  activeSectionId,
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
    activeSectionId === 'bo-anh'
      ? 'bo-anh'
      : activeSectionId === 'ho-so-vat-lieu'
        ? 'ho-so-vat-lieu'
        : 'chuong-1';

  const handleMobileJump = (id: string) => {
    setMobileMenuOpen(false);
    window.setTimeout(() => {
      smoothScrollTo(id);
    }, 180);
  };

  return (
    <>
      <header className="masthead-shell safe-top-bar" data-stuck={stuck ? 'true' : 'false'}>
        <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Brand anchor */}
          <a
            href="#top"
            aria-label="Dáng Việt — Về đầu trang"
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
            aria-label="Chuyên mục ấn phẩm"
            className="hidden lg:flex items-center gap-7"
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

          {/* Desktop right controls: 1 issue context picker + 1 reading size toggle (exact h-9 parity) */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Combobox
              value={activeIssueId}
              options={ISSUE_OPTIONS}
              onChange={(val) => onIssueChange(val as IssueId)}
              ariaLabel="Chọn số tạp chí Dáng Việt"
              menuAlign="right"
              className="w-[238px]"
            />
            <SegmentedTabs
              value={fontScale}
              options={FONT_SCALE_OPTIONS}
              onChange={onFontScaleChange}
              ariaLabel="Cỡ chữ đọc bài"
              className="shrink-0"
            />
          </div>

          {/* Mobile single action (strict 1-title, 1-action consumer mobile header) */}
          <div className="flex md:hidden items-center shrink-0">
            <Button
              variant="secondary"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở mục lục, chọn số báo và cỡ chữ"
              icon={<BookOpen className="h-4 w-4 text-laterite" strokeWidth={1.5} aria-hidden="true" />}
            >
              {activeIssue.code} · Mục lục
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
        ariaLabel="Tùy chọn đọc tạp chí Dáng Việt"
        placement="bottom-sheet"
        maxWidthClass="max-w-lg"
      >
        <div className="flex items-center justify-between gap-3 border-b border-hairline bg-paper-canvas px-4 py-3">
          <div>
            <p className="folio-label text-laterite font-medium">Dáng Việt</p>
            <p className="text-sm font-medium leading-[1.4] text-ink-primary">
              Mục lục &amp; chọn số ấn phẩm
            </p>
          </div>
          <Button
            variant="ghost"
            size="compact"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Đóng bảng mục lục"
            className="min-w-[44px]"
            icon={<X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />}
          />
        </div>

        <div className="space-y-6 px-4 py-5">
          {/* Font Scale */}
          <div className="flex items-center justify-between gap-4 border-b border-hairline pb-5">
            <div>
              <p className="folio-label text-ink-muted">Cỡ chữ đọc bài</p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Điều chỉnh độ thoáng dòng văn bản
              </p>
            </div>
            <SegmentedTabs
              value={fontScale}
              options={FONT_SCALE_OPTIONS}
              onChange={onFontScaleChange}
              ariaLabel="Cỡ chữ đọc bài trên di động"
            />
          </div>

          {/* Issue Switcher */}
          <div>
            <p className="folio-label text-ink-muted mb-2.5">Chọn kỳ ấn phẩm</p>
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
            <p className="folio-label text-ink-muted mb-2">Đi tới chuyên mục</p>
            <nav aria-label="Đi tới chuyên mục (di động)" className="divide-y divide-hairline">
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
