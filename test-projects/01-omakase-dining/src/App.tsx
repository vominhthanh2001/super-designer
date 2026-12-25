import React, { useState } from 'react';
import { CourseItem, SEASON_MENUS, SeasonId } from './data/omakaseData';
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
import { SeatingLedger } from './components/SeatingLedger';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

export const App: React.FC = () => {
  useSmoothScroll();

  const [season, setSeason] = useState<SeasonId>('mua-ha');
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [reservationContext, setReservationContext] =
    useState<ReservationDraftContext | null>(null);
  const [bookingCode, setBookingCode] = useState<string>('SB-HUE-0418');

  const currentMenu = SEASON_MENUS[season];

  const openReservation = (slotId = 'slot-1800') => {
    setReservationContext({ season, initialSlotId: slotId });
  };

  return (
    <div
      data-surface-mode="experience"
      data-motion-style="architectural-editorial"
      className="min-h-[100svh] flex flex-col bg-paper-canvas text-ink-primary"
    >
      <Header
        season={season}
        onSeasonChange={setSeason}
        onOpenReservation={() => openReservation('slot-1800')}
      />

      <main className="flex-1">
        <HeroSection
          menu={currentMenu}
          onOpenReservation={() => openReservation('slot-1800')}
        />

        <CoursesGallery
          menu={currentMenu}
          onSelectCourse={(course) => setSelectedCourse(course)}
        />

        <CraftNarrative />

        <SeatingLedger
          menu={currentMenu}
          onReserveSlot={(slotId) => openReservation(slotId)}
        />
      </main>

      <Footer bookingReferenceCode={bookingCode} />

      <CourseDetailModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onBookFromCourse={() => openReservation('slot-1800')}
      />

      <ReservationModal
        context={reservationContext}
        onClose={() => setReservationContext(null)}
        onConfirmed={(code) => setBookingCode(code)}
      />
    </div>
  );
};

export default App;
