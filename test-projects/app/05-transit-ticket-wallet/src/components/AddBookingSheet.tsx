import React, { useState } from 'react';
import { Plus, Ticket } from 'lucide-react';
import { TransitMode, TransitPass } from '../data/transitData';
import { Button, ButtonActionState } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { SegmentedTabs } from './ui/SegmentedTabs';

interface AddBookingSheetProps {
  open: boolean;
  onClose: () => void;
  portalContainer: HTMLElement | null;
  onAddPass: (newPass: TransitPass) => void;
  onRestoreDefaults: () => void;
  showRestoreOption: boolean;
}

const DEFAULT_ROUTE_BY_MODE: Record<TransitMode, string> = {
  metro: 'Central → Tech District',
  flight: 'SFO → SEA · AS 1284',
  rail: 'Penn Station → Boston · AC 2166',
};

export const AddBookingSheet: React.FC<AddBookingSheetProps> = ({
  open,
  onClose,
  portalContainer,
  onAddPass,
  onRestoreDefaults,
  showRestoreOption,
}) => {
  const [mode, setMode] = useState<TransitMode>('metro');
  const [codeInput, setCodeInput] = useState('');
  const [routeInput, setRouteInput] = useState(DEFAULT_ROUTE_BY_MODE.metro);
  const [submitState, setSubmitState] = useState<ButtonActionState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleModeChange = (nextMode: TransitMode) => {
    setMode(nextMode);
    setRouteInput(DEFAULT_ROUTE_BY_MODE[nextMode]);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (cleaned.length < 4) {
      setErrorMsg('Enter a booking or ticket code (at least 4 characters).');
      return;
    }
    setErrorMsg('');
    setSubmitState('loading');

    window.setTimeout(() => {
      const id = `custom-${Date.now()}`;
      let created: TransitPass;

      if (mode === 'metro') {
        created = {
          id,
          shortChipLabel: 'Metro Pass',
          humanTitle: routeInput.trim() || 'Metro Line 1 · Central → Tech District',
          verdictHeadline: 'Ready to scan at Metro Line 1 gates',
          verdictSubline: 'Trains every 8 min · Valid 90 min from entry tap',
          mode: 'metro',
          operator: 'Metro Line 1',
          vehicleLabel: 'Line 1 Rapid Transit',
          routeCode: 'Line 1',
          originCode: 'Central',
          originName: 'Concourse B1 · Gate C1',
          originTerminal: 'Central Station',
          destCode: 'Tech Dist',
          destName: 'Innovation Park Gate',
          destTerminal: 'Tech District · Elevated',
          durationLabel: '25 min',
          dateLabel: 'Today',
          gateLabel: '02',
          gateTitle: 'Platform',
          seatLabel: '11 stops',
          seatTitle: 'Ride',
          boardingTime: '2:40 PM',
          boardingTitle: 'Arrives',
          departureTime: '2:40 PM',
          arrivalTime: '3:05 PM',
          pnr: cleaned,
          passengerName: 'Single-Ride Pass · $4.25',
          cabinClass: 'One way · Scan at entry & exit',
          statusText: 'Ready',
          statusTone: 'ok',
          cachedAt: 'Just cached offline on device',
          qrPayload: `WAYPASS|METRO|M1|${cleaned}|CS-TD|425`,
          milestones: [
            {
              id: 'cm-m1',
              time: '2:35 PM',
              title: 'Scan QR at Central entry gate',
              detail: 'Keep QR ready before approaching faregate',
              status: 'active',
              tag: 'Next',
            },
            {
              id: 'cm-m2',
              time: '3:05 PM',
              title: 'Exit at Tech District',
              detail: 'Skybridge links directly to Innovation Park',
              status: 'upcoming',
              tag: 'Arrival',
            },
          ],
          tipGroups: [
            {
              id: 'cm-mtip',
              title: 'Metro faregate reminder',
              summary: 'Scan at both entry & exit',
              items: [
                { label: 'Exit gate', value: 'Re-scan this pass when leaving Tech District station' },
              ],
            },
          ],
        };
      } else if (mode === 'rail') {
        created = {
          id,
          shortChipLabel: 'Boston Rail',
          humanTitle: 'Acela to Boston',
          verdictHeadline: 'Board Car 3 at 6:00 PM · Track 09',
          verdictSubline: 'Arrive at Moynihan Hall by 5:40 PM · On schedule',
          mode: 'rail',
          operator: 'Amtrak Acela',
          vehicleLabel: 'Acela Express 2166',
          routeCode: 'AC 2166',
          originCode: 'NYP',
          originName: 'Penn Station',
          originTerminal: 'Moynihan Hall · Track 9',
          destCode: 'BOS',
          destName: 'South Station',
          destTerminal: 'Main Concourse · Track 5',
          durationLabel: '3h 40m',
          dateLabel: 'Sat, Dec 28',
          gateLabel: '09',
          gateTitle: 'Track',
          seatLabel: 'C3 · 08A',
          seatTitle: 'Car · Seat',
          boardingTime: '6:00 PM',
          boardingTitle: 'Boarding',
          departureTime: '6:15 PM',
          arrivalTime: '9:55 PM',
          pnr: cleaned,
          passengerName: 'Hannah Morales',
          cabinClass: 'Business Class · Window Seat',
          statusText: 'On schedule',
          statusTone: 'ok',
          cachedAt: 'Just cached offline on device',
          qrPayload: `WAYPASS|RAIL|AC2166|${cleaned}|NYP-BOS|CAR03-08A`,
          milestones: [
            {
              id: 'cm-r1',
              time: '6:00 PM',
              title: 'Board Car 3 · Seat 08A',
              detail: 'East escalator to Track 09 after gate call',
              status: 'active',
              tag: 'Upcoming',
            },
            {
              id: 'cm-r2',
              time: '9:55 PM',
              title: 'Arrive Boston South Station',
              detail: 'Red Line subway & commuter rail downstairs',
              status: 'upcoming',
              tag: 'Scheduled',
            },
          ],
          tipGroups: [
            {
              id: 'cm-rtip',
              title: 'ID & Luggage',
              summary: 'Photo ID · 2 carry-ons included',
              items: [
                { label: 'Conductor check', value: 'Keep QR pass and photo ID available onboard' },
              ],
            },
          ],
        };
      } else {
        created = {
          id,
          shortChipLabel: 'Seattle Flight',
          humanTitle: 'Flight to Seattle',
          verdictHeadline: 'Head to Gate 09A before 8:15 AM',
          verdictSubline: 'On time · Checked in online',
          mode: 'flight',
          operator: 'Alaska Airlines',
          vehicleLabel: 'Boeing 737 MAX 9',
          routeCode: 'AS 1284',
          originCode: 'SFO',
          originName: 'San Francisco',
          originTerminal: 'Terminal 1',
          destCode: 'SEA',
          destName: 'Seattle',
          destTerminal: 'Concourse C · Gate C11',
          durationLabel: '2h 10m',
          dateLabel: 'Sat, Dec 28',
          gateLabel: '09A',
          gateTitle: 'Gate',
          seatLabel: '08F',
          seatTitle: 'Seat',
          boardingTime: '8:15 AM',
          boardingTitle: 'Boarding',
          departureTime: '8:50 AM',
          arrivalTime: '11:00 AM',
          pnr: cleaned,
          passengerName: 'Hannah Morales',
          cabinClass: 'Main Cabin · Carry-on included',
          statusText: 'On time',
          statusTone: 'ok',
          cachedAt: 'Just cached offline on device',
          qrPayload: `WAYPASS|FLIGHT|AS1284|${cleaned}|SFO-SEA|GATE09A|SEAT08F`,
          milestones: [
            {
              id: 'cm-f1',
              time: '7:40 AM',
              title: 'Security Checkpoint T1',
              detail: 'Proceed directly to Concourse C without bag drop',
              status: 'done',
              tag: 'Done',
            },
            {
              id: 'cm-f2',
              time: '8:15 AM',
              title: 'Boarding at Gate 09A',
              detail: 'Boarding doors close 15 min prior to departure',
              status: 'active',
              tag: 'Next',
            },
            {
              id: 'cm-f3',
              time: '11:00 AM',
              title: 'Arrive Seattle-Tacoma',
              detail: 'Link Light Rail station connects from Garage Floor 4',
              status: 'upcoming',
              tag: 'Scheduled',
            },
          ],
          tipGroups: [
            {
              id: 'cm-ftip',
              title: 'Carry-on & Gate Cutoff',
              summary: 'Doors close at 8:35 AM',
              items: [
                { label: 'Gate closes', value: 'Gate 09A closes 15 minutes before departure (8:35 AM)' },
              ],
            },
          ],
        };
      }

      onAddPass(created);
      setSubmitState('success');
      window.setTimeout(() => {
        setSubmitState('idle');
        setCodeInput('');
        onClose();
      }, 600);
    }, 420);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Add Pass to Wallet"
      subtitle="Save a flight, Metro, or rail pass for offline access"
      placement="bottom-sheet"
      portalContainer={portalContainer}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <SegmentedTabs
          ariaLabel="Choose pass type"
          value={mode}
          onChange={handleModeChange}
          items={[
            { value: 'metro', label: 'Metro' },
            { value: 'flight', label: 'Flight' },
            { value: 'rail', label: 'Rail' },
          ]}
        />

        <div>
          <label
            htmlFor="booking-code-input"
            className="block text-[13px] font-semibold text-ink leading-[1.4] mb-1.5"
          >
            Confirmation or ticket code
          </label>
          <input
            id="booking-code-input"
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value.toUpperCase());
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={mode === 'metro' ? 'e.g. M18824' : mode === 'flight' ? 'e.g. AS94K2' : 'e.g. AM619A'}
            maxLength={10}
            className="w-full h-11 min-h-[44px] px-3.5 py-2 rounded-[10px] bg-canvas border border-line-strong text-base font-mono font-semibold uppercase tracking-[0.06em] text-ink placeholder:text-ink-muted/75 focus:outline-none focus:ring-2 focus:ring-accent"
          />
          {errorMsg && (
            <p className="mt-1.5 text-[12.5px] font-medium text-status-bad leading-[1.4]">
              {errorMsg}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="route-name-input"
            className="block text-[13px] font-semibold text-ink leading-[1.4] mb-1.5"
          >
            Route label
          </label>
          <input
            id="route-name-input"
            type="text"
            value={routeInput}
            onChange={(e) => setRouteInput(e.target.value)}
            className="w-full h-11 min-h-[44px] px-3.5 py-2 rounded-[10px] bg-canvas border border-line-strong text-base text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="pt-1 space-y-2.5">
          <Button
            type="submit"
            variant="accent"
            fullWidth
            icon={<Plus className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />}
            actionState={submitState}
            loadingLabel="Saving pass..."
            successLabel="Added to Wallet"
          >
            Save to Wallet
          </Button>

          {showRestoreOption && (
            <Button
              type="button"
              variant="secondary"
              fullWidth
              icon={<Ticket className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
              onClick={() => {
                onRestoreDefaults();
                onClose();
              }}
            >
              Restore 3 Default Passes
            </Button>
          )}
        </div>
      </form>
    </OverlaySurface>
  );
};
