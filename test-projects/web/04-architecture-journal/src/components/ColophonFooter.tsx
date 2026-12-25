import React from 'react';
import { JournalIssue } from '../data/journalData';
import { BrandLogo } from './ui/BrandLogo';
import { CopyableValue } from './ui/CopyableValue';

interface ColophonFooterProps {
  activeIssue: JournalIssue;
}

/**
 * Archival colophon & citation footer.
 * Strictly houses the ONLY 3 CopyableValue targets across the entire journal:
 * 1. ISSN code
 * 2. Editorial email
 * 3. Academic citation string
 */
export const ColophonFooter: React.FC<ColophonFooterProps> = ({ activeIssue }) => {
  return (
    <footer className="bg-paper-canvas">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 pt-14 safe-bottom-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-hairline">
          <div className="lg:col-span-5">
            <BrandLogo editionLabel={activeIssue.code} />
            <p className="mt-4 max-w-[44ch] text-sm leading-[1.68] text-ink-secondary">
              An independent quarterly monograph on vernacular materials, passive climate tectonics,
              and architectural daylight published in Zurich. All orthographic sections and thermal
              logs are surveyed directly on site.
            </p>
            <p className="mt-4 tabular-mono text-xs text-ink-muted">
              Published: Q4 · 2025 · Offset printed on uncoated archival cotton paper
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="folio-label text-ink-muted">Serial Identifier</p>
                <div className="mt-1.5">
                  <CopyableValue value="ISSN 2815-419X" label="ISSN identifier" mono />
                </div>
              </div>
              <div>
                <p className="folio-label text-ink-muted">Editorial Desk</p>
                <div className="mt-1.5">
                  <CopyableValue value="editors@monolithjournal.org" label="editorial email" mono />
                </div>
              </div>
            </div>

            <div>
              <p className="folio-label text-ink-muted">Archival Citation</p>
              <div className="mt-1.5 border-l border-hairline pl-3.5">
                <CopyableValue
                  value={activeIssue.citationText}
                  label="article citation"
                  mono={false}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-secondary">
          <span>© 2025 Monolith Architectural Journal · Essays, drawings, and plates reserved.</span>
          <a
            href="#top"
            className="inline-flex min-h-[44px] sm:min-h-[32px] items-center font-medium text-ink-primary hover:text-laterite transition-colors duration-150"
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
};
