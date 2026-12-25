export type HierarchyTierCode = 'L6' | 'L5' | 'L4' | 'L3' | 'L2' | 'L1';

export type AttendanceStatus =
  | 'on_time'
  | 'late'
  | 'overtime'
  | 'absent'
  | 'leave'
  | 'missing_out';

export type AuthMethod = 'face' | 'fingerprint' | 'pin' | 'rfid' | 'manual';

export type NavSection = 'tracking' | 'biometric' | 'employees' | 'devices';

export type ViewMode = 'flat' | 'grouped' | 'tree';

export type GroupByField = 'tier' | 'department';

export type DensityMode = 'compact' | 'comfortable';

export type SystemStateMode =
  | 'populated'
  | 'loading'
  | 'empty'
  | 'error'
  | 'role_locked';

export type ExceptionType =
  | 'missing_out'
  | 'late_threshold'
  | 'low_confidence'
  | 'leave_request'
  | 'ot_request';

export interface HistoryEntry {
  date: string; // e.g., "24/12"
  dayLabel: string; // e.g., "T5"
  checkIn: string | null;
  checkOut: string | null;
  hoursWorked: number; // minutes
  lateMinutes: number;
  overtimeMinutes: number;
  method: AuthMethod | null;
  status: AttendanceStatus;
}

export interface Employee {
  id: string;
  fullName: string;
  roleTitle: string;
  tier: HierarchyTierCode;
  department: string;
  branch: string;
  managerId: string | null;
  email: string;
  phone: string;
  pinCode: string;
  shiftName: string;
  shiftStart: string; // "HH:mm"
  shiftEnd: string;   // "HH:mm"
  checkIn: string | null;
  checkOut: string | null;
  status: AttendanceStatus;
  workedMinutes: number;
  lateMinutes: number;
  overtimeMinutes: number;
  method: AuthMethod | null;
  gate: string | null;
  confidence: number | null; // 0..100
  hasAvatar: boolean;
  avatarTone: string; // neutral calibrated tone only
  faceEnrolled: boolean;
  faceTemplateDate: string | null;
  fingerprintsEnrolled: number; // 0..3
  fingerprintQuality: number | null;
  leaveBalance: number;
  leaveUsed: number;
  permissions: string[];
  history: HistoryEntry[];
}

export interface ExceptionItem {
  id: string;
  employeeId: string;
  employeeName: string;
  tier: HierarchyTierCode;
  department: string;
  type: ExceptionType;
  summary: string;
  detail: string;
  timestamp: string;
  severity: 'high' | 'medium' | 'normal';
  confidence?: number;
  status: 'pending' | 'approved' | 'rejected';
}

export interface DeviceLog {
  id: string;
  timestamp: string; // "HH:mm:ss"
  gate: string;
  branch: string;
  employeeId: string;
  employeeName: string;
  action: 'check_in' | 'check_out' | 'rejected';
  method: AuthMethod;
  confidence: number | null;
  note: string;
}

export interface TerminalDevice {
  id: string;
  name: string;
  branch: string;
  type: 'Face + Vân tay' | 'Vân tay + PIN' | 'Kiosk Face ID';
  status: 'online' | 'degraded' | 'offline';
  latencyMs: number;
  lastHeartbeat: string;
  todayScans: number;
  firmware: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'ok' | 'warn' | 'bad' | 'neutral';
  undoLabel?: string;
  onUndo?: () => void;
}
