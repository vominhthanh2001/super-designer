import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { ArchitecturalGallerySection } from './components/ArchitecturalGallerySection';
import { ColophonFooter } from './components/ColophonFooter';
import { CoverSpread } from './components/CoverSpread';
import { EditorialMasthead } from './components/EditorialMasthead';
import { EssayWorkspace } from './components/EssayWorkspace';
import { MaterialIndexSection } from './components/MaterialIndexSection';
import { PlateLightboxModal } from './components/PlateLightboxModal';
import { SavedFolioSheet } from './components/SavedFolioSheet';
import { Button } from './components/ui/Button';
import { PageTransition } from './components/ui/PageTransition';
import { SpatialFlightItem, SpatialFlightLayer } from './components/ui/SpatialFlightLayer';
import { useSmoothScroll } from './components/ui/useSmoothScroll';
import {
  ArchivalPlate,
  CHAPTER_NAV,
  FontScaleMode,
  ISSUES,
  IssueId,
  PlateId,
  PLATES,
} from './data/journalData';

const SAVED_PLATES_KEY = 'monolith-saved-plates-v1';

function loadSavedPlates(): PlateId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_PLATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set<string>(PLATES.map((p) => p.id));
    return parsed.filter((id): id is PlateId => typeof id === 'string' && valid.has(id));
  } catch {
    return [];
  }
}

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
  const [savedPlateIds, setSavedPlateIds] = useState<PlateId[]>(loadSavedPlates);
  const [folioOpen, setFolioOpen] = useState(false);
  const [flights, setFlights] = useState<SpatialFlightItem[]>([]);
  const [folioPulseActive, setFolioPulseActive] = useState(false);
  const [lastArrivedPlateId, setLastArrivedPlateId] = useState<PlateId | null>(null);
  const [undoPlate, setUndoPlate] = useState<ArchivalPlate | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const issueTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const desktopFolioRef = useRef<HTMLButtonElement | null>(null);
  const mobileFolioRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_PLATES_KEY, JSON.stringify(savedPlateIds));
    } catch {
      // Ignore storage restrictions
    }
  }, [savedPlateIds]);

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
      if (issueTimerRef.current !== null) window.clearTimeout(issueTimerRef.current);
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
      if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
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

  const triggerFolioPulse = useCallback(() => {
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    setFolioPulseActive(false);
    window.requestAnimationFrame(() => {
      setFolioPulseActive(true);
      pulseTimerRef.current = window.setTimeout(() => {
        setFolioPulseActive(false);
        pulseTimerRef.current = null;
      }, 320);
    });
  }, []);

  const queueUndo = useCallback((plate: ArchivalPlate) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoPlate(plate);
    undoTimerRef.current = window.setTimeout(() => {
      setUndoPlate(null);
      undoTimerRef.current = null;
    }, 5500);
  }, []);

  const handleToggleSavePlate = useCallback(
    (plate: ArchivalPlate, triggerEl: HTMLElement) => {
      const alreadySaved = savedPlateIds.includes(plate.id);
      if (alreadySaved) {
        setSavedPlateIds((prev) => prev.filter((id) => id !== plate.id));
        queueUndo(plate);
        return;
      }

      if (undoPlate?.id === plate.id) {
        if (undoTimerRef.current !== null) {
          window.clearTimeout(undoTimerRef.current);
          undoTimerRef.current = null;
        }
        setUndoPlate(null);
      }

      setSavedPlateIds((prev) => (prev.includes(plate.id) ? prev : [...prev, plate.id]));
      setLastArrivedPlateId(plate.id);

      const desktopRect = desktopFolioRef.current?.getBoundingClientRect();
      const mobileRect = mobileFolioRef.current?.getBoundingClientRect();
      const targetRect =
        desktopRect && desktopRect.width > 0
          ? desktopRect
          : mobileRect && mobileRect.width > 0
            ? mobileRect
            : null;
      const fromRect = triggerEl.getBoundingClientRect();

      if (targetRect && fromRect.width > 0) {
        const flightId = `${plate.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setFlights((prev) => [
          ...prev,
          {
            id: flightId,
            label: plate.number.replace('Plate ', 'P.'),
            fromX: fromRect.left + fromRect.width / 2,
            fromY: fromRect.top + fromRect.height / 2,
            toX: targetRect.left + targetRect.width / 2,
            toY: targetRect.top + targetRect.height / 2,
          },
        ]);
      } else {
        triggerFolioPulse();
      }
    },
    [savedPlateIds, undoPlate, queueUndo, triggerFolioPulse]
  );

  const handleFlightArrive = useCallback(
    (flightId: string) => {
      setFlights((prev) => prev.filter((item) => item.id !== flightId));
      triggerFolioPulse();
    },
    [triggerFolioPulse]
  );

  const handleRemoveFromFolio = useCallback(
    (plate: ArchivalPlate) => {
      setSavedPlateIds((prev) => prev.filter((id) => id !== plate.id));
      queueUndo(plate);
    },
    [queueUndo]
  );

  const handleUndoRemove = useCallback(() => {
    if (!undoPlate) return;
    const restored = undoPlate;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setUndoPlate(null);
    setSavedPlateIds((prev) => (prev.includes(restored.id) ? prev : [...prev, restored.id]));
    setLastArrivedPlateId(restored.id);
    triggerFolioPulse();
  }, [undoPlate, triggerFolioPulse]);

  const handleDismissUndo = useCallback(() => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setUndoPlate(null);
  }, []);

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
  const savedPlates = PLATES.filter((plate) => savedPlateIds.includes(plate.id));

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
        savedCount={savedPlates.length}
        folioPulseActive={folioPulseActive}
        onOpenFolio={() => setFolioOpen(true)}
        desktopFolioRef={desktopFolioRef}
        mobileFolioRef={mobileFolioRef}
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
              isCoverSaved={savedPlateIds.includes(coverPlate.id)}
              onToggleSavePlate={handleToggleSavePlate}
              onReturnToCurrentIssue={() => handleIssueChange('issue-14')}
            />
          </PageTransition>
        )}

        <EssayWorkspace
          fontScale={fontScale}
          activeSectionId={activeSectionId}
          onInspectPlate={setSelectedPlate}
          savedPlateIds={savedPlateIds}
          onToggleSavePlate={handleToggleSavePlate}
        />

        <ArchitecturalGallerySection
          onInspectPlate={setSelectedPlate}
          savedPlateIds={savedPlateIds}
          onToggleSavePlate={handleToggleSavePlate}
        />

        <MaterialIndexSection activeIssue={activeIssue} />
      </main>

      <ColophonFooter activeIssue={activeIssue} />

      <PlateLightboxModal
        plate={selectedPlate}
        onClose={() => setSelectedPlate(null)}
        onSelectPlate={setSelectedPlate}
        savedPlateIds={savedPlateIds}
        onToggleSavePlate={handleToggleSavePlate}
      />

      <SavedFolioSheet
        open={folioOpen}
        onClose={() => setFolioOpen(false)}
        savedPlates={savedPlates}
        lastArrivedPlateId={lastArrivedPlateId}
        onInspectPlate={setSelectedPlate}
        onRemovePlate={handleRemoveFromFolio}
        undoPlate={undoPlate}
        onUndoRemove={handleUndoRemove}
        onDismissUndo={handleDismissUndo}
      />

      <SpatialFlightLayer flights={flights} onArrive={handleFlightArrive} />
    </div>
  );
};

export default App;
