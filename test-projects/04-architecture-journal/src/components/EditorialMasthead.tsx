import React, { useEffect, useRef, useState } from 'react';
import { FontScaleMode, ISSUES, IssueId } from '../data/journalData';
import { BrandLogo } from './ui/BrandLogo';
import { Combobox, ComboboxOption } from './ui/Combobox';
import { SegmentedTabs, SegmentedTabOption } from './ui/SegmentedTabs';

interface EditorialMastheadProps {
  activeIssueId: IssueId;
  onIssueChange: (id: IssueId) => void;
  fontScale: FontScaleMode;
  onFontScaleChange: (mode: FontScaleMode) => void;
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
 * Quiet sticky top editorial masthead:
 * - Desktop & mobile stably pinned visible (never auto-hides on anchor jumps or scroll).
 * - Exact same-row height parity (h-11 mobile / h-9 desktop, items-center).
 * - GPU scaleX reading-progress hairline updated via scroll-only rAF (0 idle CPU, 0 React re-renders per pixel).
 */
export const EditorialMasthead: React.FC<EditorialMastheadProps> = ({
  activeIssueId,
  onIssueChange,
  fontScale,
  onFontScaleChange,
}) => {
  const [stuck, setStuck] = useState(false);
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

  return (
    <header className="masthead-shell safe-top-bar" data-stuck={stuck ? 'true' : 'false'}>
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-10">
        <a
          href="#top"
          aria-label="Dáng Việt — Về đầu trang"
          className="inline-flex h-11 sm:h-9 shrink-0 items-center text-ink-primary hover:opacity-85 transition-opacity duration-150"
        >
          <BrandLogo editionLabel={activeIssue.code} />
        </a>

        <div className="flex min-w-0 flex-1 sm:flex-initial justify-end items-center gap-1.5 sm:gap-2.5">
          <Combobox
            value={activeIssueId}
            options={ISSUE_OPTIONS}
            onChange={(val) => onIssueChange(val as IssueId)}
            ariaLabel="Chọn số tạp chí Dáng Việt"
            menuAlign="right"
            className="min-w-0 flex-1 max-w-[138px] sm:flex-none sm:w-[242px] sm:max-w-none"
          />
          <SegmentedTabs
            value={fontScale}
            options={FONT_SCALE_OPTIONS}
            onChange={onFontScaleChange}
            ariaLabel="Cỡ chữ đọc bài"
            className="shrink-0"
          />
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
  );
};
