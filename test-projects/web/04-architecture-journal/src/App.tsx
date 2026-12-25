import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { ArchitecturalGallerySection } from './components/ArchitecturalGallerySection';
import { ColophonFooter } from './components/ColophonFooter';
import { CoverSpread } from './components/CoverSpread';
import { EditorialMasthead } from './components/EditorialMasthead';
import { EssayWorkspace } from './components/EssayWorkspace';
import { MaterialIndexSection } from './components/MaterialIndexSection';
import { PlateLightboxModal } from './components/PlateLightboxModal';
import { Button } from './components/ui/Button';
import { PageTransition } from './components/ui/PageTransition';
import { useSmoothScroll } from './components/ui/useSmoothScroll';
import {
  ArchivalPlate,
  CHAPTER_NAV,
  FontScaleMode,
  ISSUES,
  IssueId,
  PLATES,
} from './data/journalData';

/**
 * Geometry-matched CoverSpread loading skeleton using GPU translateX shimmer.
 * Shown briefly (~320ms) strictly on genuine user-triggered journal issue switches.
 */
const IssueCoverSkeleton: React.FC = () => (
  <section aria-busy="true" aria-label="Opening journal issue" className="border-b border-hairline">
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-10 sm:py-16 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 lg:items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between lg:pt-0.5">
          <div className="space-y-5">
            <div className="archival-shimmer h-3.5 w-60 rounded-[2px]" />
            <div className="space-y-3">
              <div className="archival-shimmer h-11 w-11/12 rounded-[2px]" />
              <div className="archival-shimmer h-11 w-3/4 rounded-[2px]" />
            </div>
            <div className="space-y-2.5 pt-1">
              <div className="archival-shimmer h-4 w-full rounded-[2px]" />
              <div className="archival-shimmer h-4 w-11/12 rounded-[2px]" />
              <div className="archival-shimmer h-4 w-4/5 rounded-[2px]" />
            </div>
            <div className="archival-shimmer h-11 w-full rounded-[2px]" />
          </div>
          <div className="mt-10 grid grid-cols-2 border-t border-strong">
            <div className="border-b border-r border-hairline py-3.5 pr-4 sm:pr-5">
              <div className="archival-shimmer h-9 w-4/5 rounded-[2px]" />
            </div>
            <div className="border-b border-hairline py-3.5 pl-4 sm:pl-5">
              <div className="archival-shimmer h-9 w-4/5 rounded-[2px]" />
            </div>
            <div className="border-r border-hairline pt-3.5 pr-4 sm:pr-5">
              <div className="archival-shimmer h-9 w-4/5 rounded-[2px]" />
            </div>
            <div className="pt-3.5 pl-4 sm:pl-5">
              <div className="archival-shimmer h-9 w-3/5 rounded-[2px]" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <div className="border border-hairline bg-paper-mount p-2 sm:p-2.5">
            <div className="archival-shimmer aspect-[3/2] w-full" />
          </div>
          <div className="mt-3 flex justify-between gap-4 border-t border-hairline pt-2.5">
            <div className="archival-shimmer h-5 w-64 rounded-[2px]" />
            <div className="archival-shimmer h-5 w-24 rounded-[2px]" />
          </div>
        </div>
      </div>
    </div>
  </section>
);

export const App: React.FC = () => {
  useSmoothScroll();

  const [activeIssueId, setActiveIssueId] = useState<IssueId>('issue-14');
  const [issueLoading, setIssueLoading] = useState(false);
  const [fontScale, setFontScale] = useState<FontScaleMode>('standard');
  const [selectedPlate, setSelectedPlate] = useState<ArchivalPlate | null>(null);
  const [activeSectionId, setActiveSectionId] = useState<string>('chapter-1');
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const issueTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (issueTimerRef.current !== null) {
        window.clearTimeout(issueTimerRef.current);
      }
    };
  }, []);

  // Unified scroll-spy tracking all 5 sections across masthead + sticky TOC (rAF-gated, 0 idle CPU)
  useEffect(() => {
    const ids = CHAPTER_NAV.map((item) => item.id);
    let rafId: number | null = null;
    let lastActive = 'chapter-1';

    const computeActive = () => {
      rafId = null;
      const offsetThreshold = 148;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offsetThreshold) {
          current = id;
        }
      }
      if (current !== lastActive) {
        lastActive = current;
        setActiveSectionId(current);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(computeActive);
      }
    };

    computeActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [activeIssueId, issueLoading]);

  const handleIssueChange = (nextId: IssueId) => {
    if (nextId === activeIssueId) return;
    if (issueTimerRef.current !== null) {
      window.clearTimeout(issueTimerRef.current);
    }
    setIssueLoading(true);
    issueTimerRef.current = window.setTimeout(() => {
      setActiveIssueId(nextId);
      setIssueLoading(false);
      issueTimerRef.current = null;
    }, 320);
  };

  const activeIssue = ISSUES.find((item) => item.id === activeIssueId) ?? ISSUES[0];
  const coverPlate =
    PLATES.find((item) => item.id === activeIssue.coverPlateId) ?? PLATES[0];

  return (
    <div
      data-audience="consumer"
      data-surface-mode="read"
      data-motion-style="architectural-editorial"
      className="min-h-[100svh] bg-paper-canvas text-ink-primary"
    >
      <EditorialMasthead
        activeIssueId={activeIssueId}
        onIssueChange={handleIssueChange}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
        activeSectionId={activeSectionId}
      />

      {isOffline && (
        <div
          role="status"
          className="border-b border-hairline bg-paper-folio px-4 py-2.5"
        >
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-2">
              <WifiOff className="h-3.5 w-3.5 text-laterite" strokeWidth={1.45} aria-hidden="true" />
              Offline mode — this issue remains cached locally for uninterrupted reading.
            </span>
            <Button
              variant="secondary"
              size="compact"
              onClick={() => setIsOffline(!navigator.onLine)}
              icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.45} />}
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      <main>
        {issueLoading ? (
          <IssueCoverSkeleton />
        ) : (
          <PageTransition transitionKey={activeIssueId}>
            <CoverSpread
              issue={activeIssue}
              coverPlate={coverPlate}
              onInspectPlate={setSelectedPlate}
              onReturnToCurrentIssue={() => handleIssueChange('issue-14')}
            />
          </PageTransition>
        )}

        <EssayWorkspace
          fontScale={fontScale}
          activeSectionId={activeSectionId}
          onInspectPlate={setSelectedPlate}
        />

        <ArchitecturalGallerySection onInspectPlate={setSelectedPlate} />

        <MaterialIndexSection activeIssue={activeIssue} />
      </main>

      <ColophonFooter activeIssue={activeIssue} />

      <PlateLightboxModal
        plate={selectedPlate}
        onClose={() => setSelectedPlate(null)}
        onSelectPlate={setSelectedPlate}
      />
    </div>
  );
};

export default App;
