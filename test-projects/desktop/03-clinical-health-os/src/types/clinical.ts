export type ActiveView = 'queue' | 'labs' | 'schedule';

export type UserRole = 'physician' | 'nurse' | 'lab_director';

export type ClinicShift = 'morning' | 'afternoon';

export type TriageStatus = 'critical' | 'waiting_lab' | 'in_exam' | 'waiting' | 'stable';

export type LabApprovalStatus = 'critical_flag' | 'pending_review' | 'approved' | 'processing';

export interface VitalSigns {
  spo2: number;
  bpSystolic: number;
  bpDiastolic: number;
  heartRate: number;
  tempC: number;
}

export interface VitalAssessment {
  severity: 'critical' | 'warn' | 'ok';
  headline: string;
  flags: string[];
}

export interface LabOrder {
  id: string;
  patientId: string;
  patientName: string;
  testName: string;
  shortTestName?: string;
  panel: 'Hematology' | 'Chemistry' | 'Immunology' | 'Imaging';
  orderedAt: string;
  resultValue: string;
  unit: string;
  referenceRange: string;
  status: LabApprovalStatus;
  turnaroundMin: number;
  technician: string;
}

export interface ClinicalHistoryItem {
  date: string;
  facility: string;
  summary: string;
}

export interface PatientRecord {
  id: string;
  shift: ClinicShift;
  fullName: string;
  age: number;
  gender: 'Male' | 'Female';
  phone: string;
  insuranceId: string;
  bloodType: string;
  department: string;
  room: string;
  doctor: string;
  chiefComplaint: string;
  preliminaryDiagnosis: string;
  arrivalTime: string;
  arrivalHour: number;
  waitMinutes: number;
  status: TriageStatus;
  vitals: VitalSigns;
  allergies: string[];
  hasAvatar: boolean;
  labOrders: LabOrder[];
  history: ClinicalHistoryItem[];
  triageNote: string;
}

export interface ClinicRoomSlot {
  id: string;
  shift: ClinicShift;
  roomCode: string;
  roomName: string;
  doctor: string;
  specialty: string;
  bookedCount: number;
  capacity: number;
  activePatientId: string | null;
  status: 'active' | 'busy' | 'ready';
  blocks: {
    startHour: number;
    endHour: number;
    patientId: string;
    patientName: string;
    type: 'exam' | 'priority' | 'lab_review';
  }[];
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'neutral' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}
