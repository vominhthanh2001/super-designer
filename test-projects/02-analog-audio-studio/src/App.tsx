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

export function App() {
  useSmoothScroll();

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

  const openPackageBooking = (pkg: SessionPackage) => {
    setBookingContext({
      packageId: pkg.id,
      formatId: pkg.defaultFormat,
    });
  };

  const openHardwareBooking = (item: HardwareItem) => {
    setBookingContext({
      packageId: SESSION_PACKAGES[0].id,
      formatId: selectedFormat,
      notePrefill: `Yêu cầu phối ghép / nghe thử thiết bị ${item.code} (${item.name}).`,
    });
  };

  return (
    <div
      id="top"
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

        <BookingLedger onSelectPackage={openPackageBooking} />
      </main>

      <Footer />

      <HardwareDetailModal
        item={selectedHardware}
        onClose={() => setSelectedHardware(null)}
        onBookWithItem={openHardwareBooking}
      />

      <BookingModal
        bookingContext={bookingContext}
        onClose={() => setBookingContext(null)}
      />
    </div>
  );
}

export default App;
