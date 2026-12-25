import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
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
  FontScaleMode,
  ISSUES,
  IssueId,
  PLATES,
} from './data/journalData';

export const App: React.FC = () => {
  useSmoothScroll();

  const [activeIssueId, setActiveIssueId] = useState<IssueId>('so-14');
  const [fontScale, setFontScale] = useState<FontScaleMode>('chuan');
  const [selectedPlate, setSelectedPlate] = useState<ArchivalPlate | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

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

  const activeIssue = ISSUES.find((item) => item.id === activeIssueId) ?? ISSUES[0];
  const coverPlate = PLATES[0];

  return (
    <div
      data-surface-mode="read"
      data-motion-style="architectural-editorial"
      className="min-h-[100svh] bg-paper-canvas text-ink-primary"
    >
      <EditorialMasthead
        activeIssueId={activeIssueId}
        onIssueChange={setActiveIssueId}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
      />

      {isOffline && (
        <div
          role="status"
          className="border-b border-hairline bg-paper-band px-4 py-2.5"
        >
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-2">
              <WifiOff className="h-3.5 w-3.5 text-laterite" strokeWidth={1.4} aria-hidden="true" />
              Đang ngoại tuyến — giữ nguyên bài đang đọc trên thiết bị.
            </span>
            <Button
              variant="secondary"
              size="compact"
              onClick={() => setIsOffline(!navigator.onLine)}
              icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.4} />}
            >
              Thử lại
            </Button>
          </div>
        </div>
      )}

      <main>
        <PageTransition transitionKey={activeIssueId}>
          <CoverSpread
            issue={activeIssue}
            coverPlate={coverPlate}
            onInspectPlate={setSelectedPlate}
            onReturnToCurrentIssue={() => setActiveIssueId('so-14')}
          />

          <EssayWorkspace
            fontScale={fontScale}
            onInspectPlate={setSelectedPlate}
          />

          <MaterialIndexSection activeIssue={activeIssue} />
        </PageTransition>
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
