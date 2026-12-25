import React, { useMemo, useRef, useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  COURSE_TABS,
  CourseCategory,
  CourseItem,
  SeasonMenuData,
} from '../data/omakaseData';
import { Button } from './ui/Button';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { PageTransition } from './ui/PageTransition';
import { RevealItem } from './ui/RevealRegion';
import { SegmentedTabs } from './ui/SegmentedTabs';

interface CoursesGalleryProps {
  menu: SeasonMenuData;
  onSelectCourse: (course: CourseItem) => void;
}

const ASYMMETRIC_SPANS = [
  'lg:col-span-5 lg:col-start-1',
  'lg:col-span-4 lg:col-start-8 lg:mt-16',
  'lg:col-span-4 lg:col-start-2',
  'lg:col-span-5 lg:col-start-7 lg:mt-14',
  'lg:col-span-5 lg:col-start-1',
  'lg:col-span-4 lg:col-start-8 lg:mt-14',
];

export const CoursesGallery: React.FC<CoursesGalleryProps> = ({
  menu,
  onSelectCourse,
}) => {
  const [category, setCategory] = useState<CourseCategory>('all');
  const [noSeafood, setNoSeafood] = useState(false);
  const [hasFiltered, setHasFiltered] = useState(false);
  const initialSeasonRef = useRef(menu.id);

  const isUserSwitched = hasFiltered || menu.id !== initialSeasonRef.current;
  const viewKey = `${menu.id}-${category}-${noSeafood ? 'ns' : 'all'}`;

  const visibleCourses = useMemo(() => {
    return menu.courses.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (noSeafood && item.containsSeafood) return false;
      return true;
    });
  }, [menu.courses, category, noSeafood]);

  const handleCategoryChange = (next: CourseCategory) => {
    if (next === category) return;
    setHasFiltered(true);
    setCategory(next);
  };

  const handleToggleNoSeafood = () => {
    setHasFiltered(true);
    setNoSeafood((prev) => !prev);
  };

  return (
    <section id="thuc-don" className="editorial-section bg-paper-canvas">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Tier 2 Functional Filter Header & Toolbar: mount immediately, zero slide entrance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-x-8 items-end pb-10 sm:pb-14 border-b border-hairline">
          <div className="lg:col-span-5">
            <h2 className="font-display font-medium text-ink-primary tracking-[-0.02em] leading-[1.2] text-[clamp(1.75rem,3vw,2.6rem)]">
              Thực đơn nếm vị {menu.label}
            </h2>
            <p className="mt-2 font-mono text-xs text-ink-muted tabular-nums leading-[1.45]">
              {menu.period} · Chọn món xem chi tiết
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-wrap items-center justify-start lg:justify-end gap-2.5">
            <SegmentedTabs
              options={COURSE_TABS}
              value={category}
              onChange={handleCategoryChange}
              ariaLabel="Lọc theo nhóm món"
            />
            <Button
              variant={noSeafood ? 'primary' : 'secondary'}
              size="standard"
              aria-pressed={noSeafood}
              leadingIcon={<SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />}
              onClick={handleToggleNoSeafood}
            >
              Không hải sản
            </Button>
          </div>
        </div>

        {/* Empty / Zero-Result state when dietary filter excludes the active category */}
        {visibleCourses.length === 0 ? (
          <PageTransition transitionKey={`empty-${viewKey}`} className="py-16 sm:py-20">
            <div className="max-w-lg mx-auto rounded-[8px] border border-hairline bg-paper-elevated p-7 sm:p-8 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-lacquer leading-[1.42]">
                Chưa có món phù hợp bộ lọc
              </p>
              <h3 className="mt-2 font-display text-[22px] font-medium text-ink-primary leading-[1.28]">
                Nhóm Biển miền Trung đều dùng hải sản tươi
              </h3>
              <p className="mt-2.5 text-sm text-ink-secondary leading-[1.6]">
                Khi chọn chế độ không hải sản, bếp trưởng thay thế bằng 4 món Bếp than hoa và Trà kết vị hoặc thực đơn rau củ riêng khi đặt trước 24 giờ.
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
                  Xem lại cả 6 món
                </Button>
                <Button
                  variant="secondary"
                  size="standard"
                  onClick={() => handleCategoryChange('bep-than-hoa')}
                >
                  Chuyển sang Bếp than hoa
                </Button>
              </div>
            </div>
          </PageTransition>
        ) : isUserSwitched ? (
          /* Quiet PageTransition on interactive filter/season switches (no repeated lateral slides) */
          <PageTransition
            transitionKey={viewKey}
            className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 lg:gap-y-16"
          >
            {visibleCourses.map((course, idx) => (
              <div key={course.id} className={ASYMMETRIC_SPANS[idx % ASYMMETRIC_SPANS.length]}>
                <InteractiveMediaCard
                  orderCode={course.orderCode}
                  categoryLabel={course.categoryLabel}
                  title={course.name}
                  subtitle={course.shortNote}
                  image={course.image}
                  imageAlt={course.name}
                  objectPosition={course.objectPosition}
                  onSelect={() => onSelectCourse(course)}
                />
              </div>
            ))}
          </PageTransition>
        ) : (
          /* Tier 1 Showcase Gallery: staggered architectural reveal on initial viewport entry only */
          <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 lg:gap-y-16">
            {visibleCourses.map((course, idx) => (
              <RevealItem
                key={course.id}
                index={idx}
                direction={idx % 2 === 0 ? 'from-left' : 'from-right'}
                className={ASYMMETRIC_SPANS[idx % ASYMMETRIC_SPANS.length]}
              >
                <InteractiveMediaCard
                  orderCode={course.orderCode}
                  categoryLabel={course.categoryLabel}
                  title={course.name}
                  subtitle={course.shortNote}
                  image={course.image}
                  imageAlt={course.name}
                  objectPosition={course.objectPosition}
                  onSelect={() => onSelectCourse(course)}
                />
              </RevealItem>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
