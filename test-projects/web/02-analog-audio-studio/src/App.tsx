import { useState } from 'react';
import {
  SESSION_PACKAGES,
  type HardwareItem,
  type MasteringFormatId,
  type SessionPackage,
} from './data/studioData';
import { BookingLedger } from './components/BookingLedger';
import { BookingModal, type BookingContext } from './components/BookingModal';
import { Footer } from './components/Footer';
import { HardwareDetailModal } from './components/HardwareDetailModal';
import { HardwareShowcase } from './components/HardwareShowcase';
import { Header } from './components/Header';
import { HeroConsole } from './components/HeroConsole';
import { SignalChainStage } from './components/SignalChainStage';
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

  const openDefaultBooking = () => {
    setBookingContext({
      packageId: SESSION_PACKAGES[0].id,
      formatId: selectedFormat,
    });
  };

  const openPackageBooking = (
    pkg: SessionPackage,
    preferredBranch?: 'nashville' | 'london',
  ) => {
    setBookingContext({
      packageId: pkg.id,
      formatId: pkg.defaultFormat,
      branchId: preferredBranch,
    });
  };

  const openHardwareBooking = (item: HardwareItem) => {
    const isMic = item.id === 'rb-14';
    setBookingContext({
      packageId: isMic ? 'analog-vocal-session' : SESSION_PACKAGES[0].id,
      formatId: selectedFormat,
      branchId: item.id === 'room-r02' ? 'nashville' : undefined,
      notePrefill: `Requesting signal pairing / audition with ${item.code} (${item.name}).`,
    });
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
      />
    </div>
  );
}

export default App;
