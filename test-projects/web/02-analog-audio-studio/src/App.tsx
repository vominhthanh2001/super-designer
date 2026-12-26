import { useState } from 'react';
import {
  SESSION_PACKAGES,
  type HardwareItem,
  type MasteringFormatId,
  type SessionPackage,
} from './data/studioData';
import { BookingLedger } from './components/BookingLedger';
import {
  BookingModal,
  type BookingConfirmation,
  type BookingContext,
} from './components/BookingModal';
import { Footer } from './components/Footer';
import { HardwareDetailModal } from './components/HardwareDetailModal';
import { HardwareShowcase } from './components/HardwareShowcase';
import { Header, type HeldBookingSummary } from './components/Header';
import { HeroConsole } from './components/HeroConsole';
import { SignalChainStage } from './components/SignalChainStage';
import {
  findVisibleBookingTarget,
  launchSignalPulse,
  pulseElement,
} from './components/ui/tactileFeedback';
import { useSmoothScroll } from './components/ui/useSmoothScroll';
import { useNetworkStatus } from './hooks/useNetworkStatus';

export function App() {
  useSmoothScroll();
  const isOnline = useNetworkStatus();

  const [selectedFormat, setSelectedFormat] =
    useState<MasteringFormatId>('hires-24-96');
  const [selectedHardware, setSelectedHardware] = useState<HardwareItem | null>(
    null,
  );
  const [bookingContext, setBookingContext] = useState<BookingContext | null>(
    null,
  );
  const [heldBooking, setHeldBooking] = useState<HeldBookingSummary | null>(null);
  const [bookedSlots, setBookedSlots] = useState<Record<string, string>>({});

  const triggerBookingSpatialFeedback = (triggerEl?: HTMLElement | null) => {
    const target = findVisibleBookingTarget();
    pulseElement(triggerEl, 'detent');
    if (triggerEl && target && !target.contains(triggerEl)) {
      launchSignalPulse(triggerEl, target);
    } else if (target) {
      pulseElement(target, 'receiver');
    }
  };

  const openDefaultBooking = (triggerEl?: HTMLElement | null) => {
    triggerBookingSpatialFeedback(triggerEl);
    setBookingContext({
      packageId: SESSION_PACKAGES[0].id,
      formatId: selectedFormat,
    });
  };

  const openPackageBooking = (
    pkg: SessionPackage,
    preferredBranch?: 'nashville' | 'london',
    triggerEl?: HTMLElement | null,
  ) => {
    triggerBookingSpatialFeedback(triggerEl);
    setBookingContext({
      packageId: pkg.id,
      formatId: pkg.defaultFormat,
      branchId: preferredBranch,
    });
  };

  const openHardwareBooking = (item: HardwareItem) => {
    pulseElement(findVisibleBookingTarget(), 'receiver');
    const isMic = item.id === 'rb-14';
    setBookingContext({
      packageId: isMic ? 'analog-vocal-session' : SESSION_PACKAGES[0].id,
      formatId: selectedFormat,
      branchId: item.id === 'room-r02' ? 'nashville' : undefined,
      notePrefill: `Requesting signal pairing / audition with ${item.code} (${item.name}).`,
    });
  };

  const handleBookingConfirmed = (confirmation: BookingConfirmation) => {
    setBookedSlots((prev) => ({
      ...prev,
      [confirmation.packageId]: confirmation.code,
    }));
    setHeldBooking((prev) => ({
      code: confirmation.code,
      packageId: confirmation.packageId,
      packageName: confirmation.packageName,
      count: (prev?.count ?? 0) + 1,
    }));
  };

  return (
    <div
      id="top"
      data-audience="consumer"
      data-surface-mode="experience"
      data-motion-style="industrial-mechanical"
      className="min-h-[100svh] flex flex-col bg-canvas text-ink-primary"
    >
      <Header
        selectedFormat={selectedFormat}
        onFormatChange={setSelectedFormat}
        onOpenBooking={openDefaultBooking}
        heldBooking={heldBooking}
      />

      <main className="flex-1">
        <HeroConsole
          selectedFormat={selectedFormat}
          onOpenBooking={openDefaultBooking}
        />

        <HardwareShowcase onSelectHardware={setSelectedHardware} />

        <SignalChainStage />

        <BookingLedger
          isOnline={isOnline}
          bookedSlots={bookedSlots}
          onSelectPackage={openPackageBooking}
        />
      </main>

      <Footer />

      <HardwareDetailModal
        item={selectedHardware}
        onClose={() => setSelectedHardware(null)}
        onBookWithItem={openHardwareBooking}
      />

      <BookingModal
        bookingContext={bookingContext}
        isOnline={isOnline}
        onClose={() => setBookingContext(null)}
        onConfirmed={handleBookingConfirmed}
      />
    </div>
  );
}

export default App;
