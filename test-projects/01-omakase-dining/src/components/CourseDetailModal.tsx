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
  onBookFromCourse: () => void;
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
      subtitle={`${displayCourse.orderCode} · ${displayCourse.categoryLabel}`}
      maxWidthClass="max-w-[780px]"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-muted leading-[1.45]">
            Phục vụ trọn bộ 6 món theo trình tự tại quầy chính.
          </p>
          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="standard" onClick={onClose}>
              Đóng lại
            </Button>
            <Button
              variant="primary"
              size="standard"
              onClick={() => {
                onClose();
                onBookFromCourse();
              }}
            >
              Đặt bàn thưởng thức
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="sm:col-span-5">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-[8px] border border-hairline bg-paper-band">
            <img
              src={displayCourse.image}
              alt={displayCourse.name}
              style={{ objectPosition: displayCourse.objectPosition || '50% 50%' }}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="sm:col-span-7 space-y-5">
          <p className="text-[15px] text-ink-secondary leading-[1.65]">
            {displayCourse.shortNote}
          </p>

          <dl className="divide-y divide-hairline border-y border-hairline">
            <div className="py-3.5 flex items-start gap-3">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-lacquer" strokeWidth={1.35} aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                  Nguồn gốc nguyên liệu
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
                  Nhiệt độ & ủ vị
                </dt>
                <dd className="mt-0.5 font-mono text-sm text-ink-primary tabular-nums leading-[1.5]">
                  {displayCourse.temperature}
                </dd>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <Wine className="h-4 w-4 mt-0.5 shrink-0 text-lacquer" strokeWidth={1.35} aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                  Phối vị trà & rượu ủ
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
                  Lưu ý dị ứng
                </dt>
                <dd className="mt-0.5 text-sm text-ink-secondary leading-[1.5]">
                  {displayCourse.allergens}
                </dd>
              </div>
            </div>
          </dl>

          <Collapsible title="Ghi chú chế biến từ bếp trưởng" defaultOpen indent className="border-t-0">
            <p>{displayCourse.chefNote}</p>
          </Collapsible>
        </div>
      </div>
    </OverlaySurface>
  );
};
