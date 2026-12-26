import React, { useMemo, useRef, useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  COURSE_TABS,
  CourseCategory,
  CourseItem,
  SeasonMenuData,
} from '../data/omakaseData';
import { Button } from './ui/Button';
import { EditorialCourseCard, InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { PageTransition } from './ui/PageTransition';
import { RevealItem } from './ui/RevealRegion';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { pulseElement } from './ui/spatialFeedback';

interface CoursesGalleryProps {
  menu: SeasonMenuData;
  onSelectCourse: (course: CourseItem, triggerEl?: HTMLElement | null) => void;
}

const ASYMMETRIC_SPANS = [
  'lg:col-span-5 lg:col-start-1',
  'lg:col-span-5 lg:col-start-7 lg:mt-16',
  'lg:col-span-5 lg:col-start-2',
  'lg:col-span-5 lg:col-start-8 lg:mt-14',
  'lg:col-span-5 lg:col-start-1',
  'lg:col-span-5 lg:col-start-7 lg:mt-14',
];

export const CoursesGallery: React.FC<CoursesGalleryProps> = ({
  menu,
  onSelectCourse,
}) => {
  const [category, setCategory] = useState<CourseCategory>('all');
  const [noSeafood, setNoSeafood] = useState(false);
  const [hasFiltered, setHasFiltered] = useState(false);
  const [focusedCourseId, setFocusedCourseId] = useState<string | null>(null);
  const initialSeasonRef = useRef(menu.id);
  const arcReadoutRef = useRef<HTMLDivElement>(null);

  const isUserSwitched = hasFiltered || menu.id !== initialSeasonRef.current;
  const viewKey = `${menu.id}-${category}-${noSeafood ? 'ns' : 'all'}`;

  const visibleCourses = useMemo(() => {
    return menu.courses.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (noSeafood && item.containsSeafood) return false;
      return true;
    });
  }, [menu.courses, category, noSeafood]);

  const activeArcCourse = useMemo(() => {
    return menu.courses.find((c) => c.id === focusedCourseId) ?? menu.courses[2] ?? menu.courses[0];
  }, [menu.courses, focusedCourseId]);

  const handleCategoryChange = (next: CourseCategory) => {
    if (next === category) return;
    setHasFiltered(true);
    setCategory(next);
  };

  const handleToggleNoSeafood = () => {
    setHasFiltered(true);
    setNoSeafood((prev) => !prev);
  };

  const handleCoursePick = (course: CourseItem, triggerEl?: HTMLElement | null) => {
    setFocusedCourseId(course.id);
    pulseElement(arcReadoutRef.current, 'soft');
    onSelectCourse(course, triggerEl);
  };

  const renderCourseCard = (course: CourseItem) => {
    if (course.image) {
      return (
        <InteractiveMediaCard
          orderCode={course.orderCode}
          warmthCue={course.servingWarmth}
          title={course.name}
          sensorySummary={course.sensorySummary}
          image={course.image}
          imageAlt={course.name}
          objectPosition={course.objectPosition}
          onSelect={(triggerEl) => handleCoursePick(course, triggerEl)}
        />
      );
    }

    return (
      <EditorialCourseCard
        orderNumber={course.orderNumber}
        orderCode={course.orderCode}
        warmthCue={course.servingWarmth}
        courseTiming={course.courseTiming}
        intensityLabel={course.intensityLabel}
        title={course.name}
        sensorySummary={course.sensorySummary}
        onSelect={(triggerEl) => handleCoursePick(course, triggerEl)}
      />
    );
  };

  // Compute SVG polyline points strictly bound to real course.intensity (1..5)
  const arcCoords = menu.courses.map((course, idx) => {
    const x = 44 + idx * 102;
    const y = 74 - (course.intensity - 1) * 14;
    return { course, x, y };
  });
  const polylinePoints = arcCoords.map((p) => `${p.x},${p.y}`).join(' ');
  const balanceLineY = 74 - (3 - 1) * 14; // Intensity 3 = "Balanced baseline"

  return (
    <section id="menu" className="editorial-section bg-paper-canvas">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Tier 2 Functional Filter Header & Toolbar: mount immediately, exact same-row height parity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-x-8 items-end pb-9 border-b border-hairline">
          <div className="lg:col-span-5">
            <h2 className="font-display font-normal text-ink-primary tracking-[-0.02em] leading-[1.18] text-[clamp(1.85rem,3vw,2.65rem)]">
              {menu.label}
            </h2>
            <p className="mt-2 font-mono text-xs text-ink-muted tabular-nums leading-[1.45]">
              {menu.period}
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-wrap items-center justify-start lg:justify-end gap-2.5">
            <SegmentedTabs
              options={COURSE_TABS}
              value={category}
              onChange={handleCategoryChange}
              ariaLabel="Filter courses by section"
            />
            <Button
              variant={noSeafood ? 'primary' : 'secondary'}
              size="standard"
              aria-pressed={noSeafood}
              leadingIcon={<SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />}
              onClick={handleToggleNoSeafood}
            >
              Seafood-free
            </Button>
          </div>
        </div>

        {/* Story-First Tasting Intensity Arc: declarative takeaway + 1 unobstructed reference line */}
        <div className="mt-8 rounded-[8px] border border-hairline bg-paper-elevated px-3.5 py-5 sm:px-7 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-5 lg:gap-x-8 items-center">
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                  6-Course Tasting Arc
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted leading-[1.42]">
                  <span
                    aria-hidden="true"
                    className="inline-block w-4 border-t border-dashed border-ink-muted/70"
                  />
                  <span>Balanced baseline</span>
                </span>
              </div>
              <p className="mt-2 font-display text-[20px] sm:text-[21px] font-normal text-ink-primary leading-[1.35]">
                {menu.flavorArcHeadline}
              </p>
              <p className="mt-2 text-xs text-ink-muted leading-[1.5]">
                {menu.flavorArcNote}
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="w-full">
                <svg
                  viewBox="0 0 600 92"
                  className="w-full h-[76px] sm:h-[86px] overflow-visible"
                  role="img"
                  aria-label={`Tasting intensity arc from Course 01 to Course 06: ${menu.flavorArcHeadline}`}
                >
                  {/* Single unobstructed reference line ("Balanced baseline") */}
                  <line
                    x1="20"
                    y1={balanceLineY}
                    x2="580"
                    y2={balanceLineY}
                    stroke="#5E564F"
                    strokeOpacity="0.32"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  {/* Real data-bound tasting progression polyline */}
                  <polyline
                    fill="none"
                    stroke="#8C3D28"
                    strokeOpacity="0.48"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />
                  {arcCoords.map(({ course, x, y }) => {
                    const isFocused = activeArcCourse.id === course.id;
                    const dimmed =
                      (category !== 'all' && course.category !== category) ||
                      (noSeafood && course.containsSeafood);
                    return (
                      <g key={course.id}>
                        <circle
                          cx={x}
                          cy={y}
                          r={4.25}
                          fill={isFocused ? '#8C3D28' : '#FCFBF8'}
                          stroke={dimmed ? '#5E564F' : '#8C3D28'}
                          strokeOpacity={dimmed ? 0.35 : 1}
                          strokeWidth="1.5"
                          className="arc-node"
                          style={{
                            transform: isFocused ? 'scale(1.3)' : 'scale(1)',
                          }}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Interactive course selector strip (>= 44x44px mobile touch targets aligned to arc dots) */}
                <div className="mt-1 grid grid-cols-6 gap-0.5 sm:gap-1">
                  {menu.courses.map((course) => {
                    const isFocused = activeArcCourse.id === course.id;
                    const dimmed =
                      (category !== 'all' && course.category !== category) ||
                      (noSeafood && course.containsSeafood);
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onMouseEnter={() => setFocusedCourseId(course.id)}
                        onFocus={() => setFocusedCourseId(course.id)}
                        onClick={(e) => handleCoursePick(course, e.currentTarget)}
                        className={[
                          'min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-0 px-1 py-1 rounded-[5px] text-center transition-colors duration-150 focus-editorial',
                          isFocused ? 'bg-paper-canvas' : 'hover:bg-paper-canvas/70',
                          dimmed ? 'opacity-45' : '',
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'block font-mono text-[11px] font-medium tabular-nums leading-[1.4]',
                            isFocused ? 'text-lacquer' : 'text-ink-primary',
                          ].join(' ')}
                        >
                          {course.orderNumber}
                        </span>
                        <span className="hidden sm:block text-[11px] text-ink-muted leading-[1.4] truncate">
                          {course.intensityLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live 1-line human sensory readout for the focused course */}
                <div
                  ref={arcReadoutRef}
                  className="mt-2.5 pt-2.5 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="text-ink-primary font-medium leading-[1.45]">
                    {activeArcCourse.orderCode}: {activeArcCourse.name}
                  </span>
                  <span className="font-mono text-ink-muted tabular-nums leading-[1.45]">
                    {activeArcCourse.courseTiming} · {activeArcCourse.intensityLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Empty / Zero-Result state when dietary filter excludes the active category */}
        {visibleCourses.length === 0 ? (
          <PageTransition transitionKey={`empty-${viewKey}`} className="py-16 sm:py-20">
            <div className="max-w-lg mx-auto rounded-[8px] border border-hairline bg-paper-elevated p-7 sm:p-8 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-lacquer leading-[1.42]">
                No courses match this filter
              </p>
              <h3 className="mt-2 font-display text-[23px] font-normal text-ink-primary leading-[1.28]">
                Pacific Coast courses center on fresh seafood
              </h3>
              <p className="mt-2.5 text-sm text-ink-secondary leading-[1.6]">
                For seafood-free guests, the kitchen substitutes the opening two plates with charcoal-roasted root vegetables and Cascade mushrooms when noted at booking.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="primary"
                  size="standard"
                  leadingIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />}
                  onClick={() => {
                    setHasFiltered(true);
                    setCategory('all');
                    setNoSeafood(false);
                  }}
                >
                  Show all 6 courses
                </Button>
                <Button
                  variant="secondary"
                  size="standard"
                  onClick={() => handleCategoryChange('binchotan-hearth')}
                >
                  View Binchotan Hearth
                </Button>
              </div>
            </div>
          </PageTransition>
        ) : isUserSwitched ? (
          /* Quiet PageTransition on interactive filter/season switches */
          <PageTransition
            transitionKey={viewKey}
            className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-10 lg:gap-y-14 items-stretch"
          >
            {visibleCourses.map((course, idx) => (
              <div key={course.id} className={ASYMMETRIC_SPANS[idx % ASYMMETRIC_SPANS.length]}>
                {renderCourseCard(course)}
              </div>
            ))}
          </PageTransition>
        ) : (
          /* Tier 1 Showcase Gallery: staggered architectural reveal on initial viewport entry */
          <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-10 lg:gap-y-14 items-stretch">
            {visibleCourses.map((course, idx) => (
              <RevealItem
                key={course.id}
                index={idx}
                direction={idx % 2 === 0 ? 'from-left' : 'from-right'}
                className={ASYMMETRIC_SPANS[idx % ASYMMETRIC_SPANS.length]}
              >
                {renderCourseCard(course)}
              </RevealItem>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
