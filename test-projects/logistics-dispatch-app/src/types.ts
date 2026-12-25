export type WaybillStatus =
  | 'pending_pickup'
  | 'at_hub'
  | 'in_transit'
  | 'delayed'
  | 'incident'
  | 'delivered';

export type WorkspaceTab = 'waybills' | 'fleet_hubs' | 'timeline';

export type DemoSystemState = 'ready' | 'loading' | 'error' | 'role_locked';

export type IncidentSeverity = 'low' | 'medium' | 'high';

export interface TrackingLeg {
  id: string;
  timestamp: string;
  hubCode: string;
  location: string;
  note: string;
  actor: string;
  kind: 'pickup' | 'hub_in' | 'depart' | 'transit' | 'deliver' | 'delay' | 'incident';
}

export interface IncidentReport {
  id: string;
  code: string;
  reportedAt: string;
  severity: IncidentSeverity;
  category: string;
  summary: string;
  resolutionNote: string;
  resolved: boolean;
  reporter: string;
}

export interface Waybill {
  id: string;
  code: string;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  originProvince: string;
  destProvince: string;
  routeLabel: string;
  hubCode: string;
  weightKg: number;
  packages: number;
  codAmount: number;
  codReconciled: boolean;
  shippingFee: number;
  extraFee: number;
  driverId: string | null;
  etaDate: string; // e.g. '25/12'
  etaTime: string; // HH:mm
  slotHour: number; // 6..20 even
  delayMinutes: number; // >0 overdue, 0 on-time, <0 early
  status: WaybillStatus;
  dispatchNote: string;
  trackingHistory: TrackingLeg[];
  incidents: IncidentReport[];
  createdAt: string;
  updatedAt: string;
}

export interface DriverVehicle {
  id: string;
  name: string;
  phone: string;
  plate: string;
  vehicleType: string;
  capacityKg: number;
  hubCode: string;
  activeRoute: string;
  status: 'running' | 'loading' | 'available' | 'maintenance';
  shiftStart: string;
  shiftEnd: string;
  currentLocation: string;
}

export interface TransferHub {
  code: string;
  name: string;
  shortName: string;
  city: string;
  address: string;
  managerName: string;
  hotline: string;
  capacityPallets: number;
  occupiedPallets: number;
  activeDocks: number;
  totalDocks: number;
  status: 'normal' | 'busy' | 'overload';
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'neutral' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}
