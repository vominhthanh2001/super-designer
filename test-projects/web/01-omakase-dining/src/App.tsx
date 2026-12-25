import React, { useState } from 'react';
import { WifiOff } from 'lucide-react';
import { CourseItem, DateKey, SEASON_MENUS, SeasonId } from './data/omakaseData';
import { CourseDetailModal } from './components/CourseDetailModal';
import { CoursesGallery } from './components/CoursesGallery';
import { CraftNarrative } from './components/CraftNarrative';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import {
  ReservationDraftContext,
  ReservationModal,
} from './components/ReservationModal';
import {
  ConfirmedReservationSummary,
  SeatingLedger,
} from './components/SeatingLedger';
import { useNetworkStatus } from './components/ui/useNetworkStatus';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

export const App: React.FC = () => {
  useSmoothScroll();
  const isOnline = useNetworkStatus();

  const [season, setSeason] = useState<SeasonId>('mua-ha');
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [reservationContext, setReservationContext] =
    useState<ReservationDraftContext | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedReservationSummary | null>(null);

  const currentMenu = SEASON_MENUS[season];

  const openReservation = (options?: {
    dateKey?: DateKey;
    slotId?: string;
    preferredSeats?: number[];
  }) => {
    setReservationContext({
      season,
      initialDateKey: options?.dateKey ?? 'tonight',
      initialSlotId: options?.slotId ?? 'slot-1800',
      preferredSeats: options?.preferredSeats ?? [],
    });
  };

  return (
    <div
      data-audience="consumer"
      data-surface-mode="experience"
      data-motion-style="architectural-editorial"
      className="min-h-[100svh] flex flex-col bg-paper-canvas text-ink-primary"
    >
      <Header
        season={season}
        onSeasonChange={setSeason}
        onOpenReservation={() => openReservation()}
      />

      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-hairline bg-paper-inset px-5 sm:px-8 py-2.5"
        >
          <div className="mx-auto max-w-[1280px] flex items-center gap-2 text-xs text-ink-primary leading-[1.45]">
            <WifiOff className="h-3.5 w-3.5 shrink-0 text-lacquer" strokeWidth={1.35} aria-hidden="true" />
            <span>
              Mạng đang tạm gián đoạn — thực đơn và bản nháp đặt bàn của bạn vẫn được giữ an toàn.
            </span>
          </div>
        </div>
      )}

      <main className="flex-1">
        <HeroSection
          menu={currentMenu}
          onOpenReservation={() => openReservation()}
        />

        <CoursesGallery
          menu={currentMenu}
          onSelectCourse={(course) => setSelectedCourse(course)}
        />

        <CraftNarrative />

        <SeatingLedger
          menu={currentMenu}
          confirmedBooking={confirmedBooking}
          onReserveSlot={(payload) => openReservation(payload)}
        />
      </main>

      <Footer />

      <CourseDetailModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onBookFromCourse={() => openReservation()}
      />

      <ReservationModal
        context={reservationContext}
        isOnline={isOnline}
        onClose={() => setReservationContext(null)}
        onConfirmed={(summary) => setConfirmedBooking(summary)}
      />
    </div>
  );
};

export default App;
