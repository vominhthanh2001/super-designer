import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { ArchivalPlate, JournalIssue } from '../data/journalData';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealRegion } from './ui/RevealRegion';

interface CoverSpreadProps {
  issue: JournalIssue;
  coverPlate: ArchivalPlate;
  onInspectPlate: (plate: ArchivalPlate) => void;
  onReturnToCurrentIssue?: () => void;
}

export const CoverSpread: React.FC<CoverSpreadProps> = ({
  issue,
  coverPlate,
  onInspectPlate,
  onReturnToCurrentIssue,
}) => {
  return (
    <section
      id="top"
      aria-labelledby="cover-heading"
      className="border-b border-hairline"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-10 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left editorial dossier column (5/12) */}
          <RevealRegion
            key={issue.id}
            direction="from-left"
            immediate
            className="lg:col-span-5 flex flex-col justify-between lg:pt-1"
          >
            <div>
              <p className="folio-label text-laterite font-medium">
                {issue.seasonLabel}
              </p>

              <h1
                id="cover-heading"
                className="display-cover mt-4 font-normal text-ink-primary"
              >
                {issue.title}
              </h1>

              <p className="mt-5 text-base leading-[1.68] text-ink-secondary max-w-[46ch]">
                {issue.standfirst}
              </p>

              {/* Human-tangible sensory anchor strip */}
              <p className="mt-5 border-l-2 border-laterite pl-3.5 py-0.5 text-sm leading-[1.58] text-ink-primary">
                {issue.sensoryPromise}
              </p>

              {issue.id !== 'so-14' && onReturnToCurrentIssue && (
                <div className="mt-5 border border-hairline bg-paper-folio px-4 py-3">
                  <p className="text-xs leading-[1.58] text-ink-secondary">
                    {issue.featuredChapterNote}
                  </p>
                  <button
                    type="button"
                    onClick={onReturnToCurrentIssue}
                    className="mt-2 inline-flex min-h-[44px] sm:min-h-[32px] items-center gap-1.5 text-xs font-medium leading-[1.4] text-laterite hover:text-laterite-hover transition-colors duration-150"
                  >
                    <span>Trở về toàn văn Số 14</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Quiet anchor navigation actions */}
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href={`#${issue.featuredChapterId}`}
                  className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-2 border-b border-ink-primary pb-0.5 text-sm font-medium leading-[1.4] text-ink-primary hover:border-laterite hover:text-laterite transition-colors duration-150"
                >
                  <span>{issue.featuredChapterLabel}</span>
                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </a>
                <a
                  href="#bo-anh"
                  className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 text-sm font-medium leading-[1.4] text-ink-secondary hover:text-ink-primary transition-colors duration-150"
                >
                  <span>Bộ ảnh công trình</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </a>
                <a
                  href="#ho-so-vat-lieu"
                  className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 text-sm font-medium leading-[1.4] text-ink-secondary hover:text-ink-primary transition-colors duration-150"
                >
                  <span>Hồ sơ vật liệu</span>
                </a>
              </div>
            </div>

            {/* Archival issue colophon ledger */}
            <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-hairline pt-6 text-xs">
              <div>
                <dt className="folio-label text-ink-muted">Biên khảo</dt>
                <dd className="mt-1 text-sm leading-[1.45] text-ink-primary">
                  {issue.authors}
                </dd>
              </div>
              <div>
                <dt className="folio-label text-ink-muted">Nhiếp ảnh</dt>
                <dd className="mt-1 text-sm leading-[1.45] text-ink-primary">
                  {issue.photography}
                </dd>
              </div>
              <div>
                <dt className="folio-label text-ink-muted">Điểm khảo sát</dt>
                <dd className="mt-1 text-sm leading-[1.45] text-ink-primary">
                  {issue.surveyLocations}
                </dd>
              </div>
              <div>
                <dt className="folio-label text-ink-muted">Thời lượng</dt>
                <dd className="mt-1 tabular-mono text-sm leading-[1.45] text-ink-primary">
                  {issue.readMinutes}
                </dd>
              </div>
            </dl>
          </RevealRegion>

          {/* Right featured architectural plate (7/12) matched to active issue */}
          <RevealRegion
            key={`plate-${issue.id}`}
            direction="curtain"
            immediate
            delayMs={60}
            className="lg:col-span-7"
          >
            <InteractiveMediaCard
              src={coverPlate.src}
              alt={coverPlate.alt}
              aspect="3/2"
              plateNumber={coverPlate.number}
              title={coverPlate.title}
              sensoryCue={coverPlate.sensoryCue}
              locationShort={coverPlate.locationShort}
              onInspect={() => onInspectPlate(coverPlate)}
              priority
            />
          </RevealRegion>
        </div>
      </div>
    </section>
  );
};
