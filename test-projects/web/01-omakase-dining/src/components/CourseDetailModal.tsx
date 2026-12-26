import React from 'react';
import { Flame, MapPin, ShieldAlert, Wine } from 'lucide-react';
import { CourseItem } from '../data/omakaseData';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

interface CourseDetailModalProps {
  course: CourseItem | null;
  onClose: () => void;
  onBookFromCourse: (course: CourseItem, triggerEl?: HTMLElement | null) => void;
}

export const CourseDetailModal: React.FC<CourseDetailModalProps> = ({
  course,
  onClose,
  onBookFromCourse,
}) => {
  const displayCourse = useRetainedValue(course);
  if (!displayCourse) return null;

  return (
    <OverlaySurface
      open={Boolean(course)}
      onClose={onClose}
      title={displayCourse.name}
      subtitle={`${displayCourse.orderCode} · ${displayCourse.categoryLabel} · ${displayCourse.courseTiming}`}
      maxWidthClass="max-w-[780px]"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-muted leading-[1.45]">
            Served in sequence across all six courses at the eight-seat walnut counter.
          </p>
          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="standard" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              size="standard"
              onClick={(e) => {
                const triggerEl = e.currentTarget;
                onClose();
                onBookFromCourse(displayCourse, triggerEl);
              }}
            >
              Reserve this tasting
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="sm:col-span-5">
          {displayCourse.image ? (
            <div className="aspect-[3/4] w-full overflow-hidden rounded-[8px] border border-hairline bg-paper-band">
              <img
                src={displayCourse.image}
                alt={displayCourse.name}
                decoding="async"
                style={{ objectPosition: displayCourse.objectPosition || '50% 50%' }}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            /* Honest archival tasting plate for companion courses without separate photography */
            <div className="aspect-[3/4] w-full rounded-[8px] border border-hairline bg-paper-band p-6 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-lacquer leading-[1.42]">
                    {displayCourse.orderCode}
                  </span>
                  <span className="mt-1 block font-mono text-xs text-ink-muted tabular-nums leading-[1.42]">
                    {displayCourse.courseTiming} · {displayCourse.servingWarmth}
                  </span>
                </div>
                <span className="font-display text-4xl leading-none text-ink-primary/20 tabular-nums">
                  {displayCourse.orderNumber}
                </span>
              </div>

              <div className="space-y-3 py-4">
                <p className="text-[11px] font-mono uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                  Tasting Impression
                </p>
                <p className="font-display text-lg text-ink-primary leading-[1.45]">
                  “{displayCourse.sensorySummary}”
                </p>
              </div>

              <div className="pt-4 border-t border-hairline space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-muted">Palate Intensity</span>
                  <span className="font-medium text-ink-primary">{displayCourse.intensityLabel}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((step) => (
                    <span
                      key={step}
                      className={[
                        'h-1.5 rounded-full',
                        step <= displayCourse.intensity
                          ? 'bg-lacquer'
                          : 'bg-[var(--hairline-strong)]',
                      ].join(' ')}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="sm:col-span-7 space-y-5">
          <div className="space-y-1.5">
            <p className="text-[15px] font-medium text-ink-primary leading-[1.6]">
              {displayCourse.sensorySummary}
            </p>
            <p className="text-sm text-ink-muted leading-[1.55]">
              {displayCourse.ingredientsLine}
            </p>
          </div>

          <dl className="divide-y divide-hairline border-y border-hairline">
            <div className="py-3.5 flex items-start gap-3">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-lacquer" strokeWidth={1.35} aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                  Provenance
                </dt>
                <dd className="mt-0.5 text-sm text-ink-primary leading-[1.5]">
                  {displayCourse.provenance}
                </dd>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <Flame className="h-4 w-4 mt-0.5 shrink-0 text-lacquer" strokeWidth={1.35} aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                  Heat &amp; Tasting Impression
                </dt>
                <dd className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums leading-[1.45]">
                  {displayCourse.techniqueSpec}
                </dd>
                <dd className="mt-1 text-sm text-ink-primary leading-[1.5]">
                  {displayCourse.techniqueMeaning}
                </dd>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <Wine className="h-4 w-4 mt-0.5 shrink-0 text-lacquer" strokeWidth={1.35} aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                  Tea &amp; Sake Pairing
                </dt>
                <dd className="mt-0.5 text-sm text-ink-primary leading-[1.5]">
                  {displayCourse.pairing}
                </dd>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0 text-ink-muted" strokeWidth={1.35} aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                  Dietary Notes
                </dt>
                <dd className="mt-0.5 text-sm text-ink-secondary leading-[1.5]">
                  {displayCourse.dietaryNote}
                </dd>
              </div>
            </div>
          </dl>

          <Collapsible title="Chef's preparation note" defaultOpen indent className="border-t-0">
            <p>{displayCourse.chefNote}</p>
          </Collapsible>
        </div>
      </div>
    </OverlaySurface>
  );
};
