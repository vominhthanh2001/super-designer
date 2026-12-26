import React, { useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import {
  CourseItem,
  DateKey,
  SEASON_MENUS,
  SeasonId,
  SeatingSlot,
  getSlotsForDate,
} from './data/omakaseData';
import { CourseDetailModal } from './components/CourseDetailModal';
import { CoursesGallery } from './components/CoursesGallery';
import { CraftNarrative } from './components/CraftNarrative';
import { Footer } from './components/Footer';
import { Header, ReserveIndicatorState } from './components/Header';
import { HeroSection } from './components/HeroSection';
import {
  ReservationDraftContext,
  ReservationModal,
} from './components/ReservationModal';
import {
  ConfirmedReservationSummary,
  SeatingLedger,
} from './components/SeatingLedger';
import {
  BOOKING_SUMMARY_ID,
  launchSpatialFlight,
  pulseElement,
} from './components/ui/spatialFeedback';
import { useNetworkStatus } from './components/ui/useNetworkStatus';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

export const App: React.FC = () => {
  useSmoothScroll();
  const isOnline = useNetworkStatus();

  const [season, setSeason] = useState<SeasonId>('summer');
  const [dateKey, setDateKey] = useState<DateKey>('tonight');
  const [inspectedSlotId, setInspectedSlotId] = useState<string>('slot-1800');
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [hasPickedSlot, setHasPickedSlot] = useState(false);
  const [highlightedCourse, setHighlightedCourse] = useState<CourseItem | null>(null);

  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [reservationContext, setReservationContext] =
    useState<ReservationDraftContext | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedReservationSummary | null>(null);

  const currentMenu = SEASON_MENUS[season];
  const currentSlots = useMemo(
    () => getSlotsForDate(currentMenu, dateKey),
    [currentMenu, dateKey]
  );
  const activeSlot =
    currentSlots.find((s) => s.id === inspectedSlotId) ?? currentSlots[0];

  const draftIndicator: ReserveIndicatorState | null = useMemo(() => {
    if (confirmedBooking) {
      return {
        label: confirmedBooking.slotLabel,
        seatCount: confirmedBooking.guests,
        confirmed: true,
      };
    }
    if (selectedSeats.length > 0) {
      return {
        label: activeSlot.timeCode,
        seatCount: selectedSeats.length,
        confirmed: false,
      };
    }
    if (hasPickedSlot && (activeSlot.tone === 'open' || activeSlot.tone === 'limited')) {
      return {
        label: activeSlot.timeCode,
        seatCount: 0,
        confirmed: false,
      };
    }
    if (highlightedCourse) {
      return {
        label: `#${highlightedCourse.orderNumber}`,
        seatCount: 0,
        confirmed: false,
      };
    }
    return null;
  }, [confirmedBooking, selectedSeats.length, hasPickedSlot, activeSlot, highlightedCourse]);

  const handleSeasonChange = (nextSeason: SeasonId) => {
    setSeason(nextSeason);
    setSelectedSeats([]);
    setHighlightedCourse(null);
  };

  const handleDateKeyChange = (nextDate: DateKey) => {
    setDateKey(nextDate);
    setSelectedSeats([]);
  };

  const handleInspectSlot = (slot: SeatingSlot, triggerEl?: HTMLElement | null) => {
    setInspectedSlotId(slot.id);
    setSelectedSeats([]);
    if (slot.tone === 'open' || slot.tone === 'limited') {
      setHasPickedSlot(true);
      launchSpatialFlight({
        fromEl: triggerEl ?? null,
        label: slot.timeCode,
      });
    }
    window.requestAnimationFrame(() => {
      pulseElement(document.getElementById(BOOKING_SUMMARY_ID), 'soft');
    });
  };

  const handleToggleSeat = (
    seatNumber: number,
    slot: SeatingSlot,
    triggerEl?: HTMLElement | null
  ) => {
    const isAdding = !selectedSeats.includes(seatNumber);
    setSelectedSeats((prev) => {
      if (prev.includes(seatNumber)) {
        return prev.filter((n) => n !== seatNumber);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), seatNumber].sort((a, b) => a - b);
      }
      return [...prev, seatNumber].sort((a, b) => a - b);
    });
    if (isAdding) {
      setHasPickedSlot(true);
      launchSpatialFlight({
        fromEl: triggerEl ?? null,
        label: `0${seatNumber}`,
      });
      pulseElement(document.getElementById(BOOKING_SUMMARY_ID), 'spring');
    } else if (slot.tone === 'open' || slot.tone === 'limited') {
      pulseElement(document.getElementById(BOOKING_SUMMARY_ID), 'soft');
    }
  };

  const handleSelectCourse = (course: CourseItem, triggerEl?: HTMLElement | null) => {
    setHighlightedCourse(course);
    setSelectedCourse(course);
    launchSpatialFlight({
      fromEl: triggerEl ?? null,
      label: course.orderNumber,
    });
  };

  const openReservation = (options?: {
    dateKey?: DateKey;
    slotId?: string;
    preferredSeats?: number[];
    highlightedCourseName?: string | null;
  }) => {
    const bookableFallback =
      currentSlots.find((s) => s.tone === 'open' || s.tone === 'limited')?.id ?? 'slot-1800';
    const preferredSlotId =
      activeSlot.tone === 'open' || activeSlot.tone === 'limited'
        ? activeSlot.id
        : bookableFallback;

    setReservationContext({
      season,
      initialDateKey: options?.dateKey ?? dateKey,
      initialSlotId: options?.slotId ?? preferredSlotId,
      preferredSeats: options?.preferredSeats ?? selectedSeats,
      highlightedCourseName:
        options?.highlightedCourseName !== undefined
          ? options.highlightedCourseName
          : highlightedCourse?.name ?? null,
    });
  };

  const handleBookFromCourse = (course: CourseItem, triggerEl?: HTMLElement | null) => {
    setHighlightedCourse(course);
    launchSpatialFlight({
      fromEl: triggerEl ?? null,
      label: course.orderNumber,
    });
    openReservation({ highlightedCourseName: course.name });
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
        onSeasonChange={handleSeasonChange}
        onOpenReservation={() => openReservation()}
        draftIndicator={draftIndicator}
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
              Connection interrupted — your menu view and reservation draft remain saved locally.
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
          onSelectCourse={handleSelectCourse}
        />

        <CraftNarrative />

        <SeatingLedger
          menu={currentMenu}
          dateKey={dateKey}
          inspectedSlotId={inspectedSlotId}
          selectedSeats={selectedSeats}
          confirmedBooking={confirmedBooking}
          onDateKeyChange={handleDateKeyChange}
          onInspectSlot={handleInspectSlot}
          onToggleSeat={handleToggleSeat}
          onReserveSlot={(payload) => openReservation(payload)}
        />
      </main>

      <Footer />

      <CourseDetailModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onBookFromCourse={handleBookFromCourse}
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
