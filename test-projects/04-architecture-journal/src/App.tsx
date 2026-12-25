import React, { useState } from 'react';
import { ColophonFooter } from './components/ColophonFooter';
import { CoverSpread } from './components/CoverSpread';
import { EditorialMasthead } from './components/EditorialMasthead';
import { EssayWorkspace } from './components/EssayWorkspace';
import { MaterialIndexSection } from './components/MaterialIndexSection';
import { PlateLightboxModal } from './components/PlateLightboxModal';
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

      <main>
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
