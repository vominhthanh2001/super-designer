import React, { useEffect, useMemo, useState } from 'react';
import { Check, FileUp, Upload, UserPlus } from 'lucide-react';
import { DEPARTMENT_PRESETS, SHIFT_CONFIG } from '../../data/patients';
import { ClinicShift, PatientRecord, TriageStatus } from '../../types/clinical';
import { Button } from '../ui/Button';
import { Combobox, ComboboxOption } from '../ui/Combobox';
import { Input } from '../ui/Input';
import { OverlaySurface } from '../ui/OverlaySurface';
import { SegmentedTabs, TabOption } from '../ui/SegmentedTabs';

export type IntakeModalMode = 'single' | 'batch';

interface TableImportModalProps {
  open: boolean;
  initialMode?: IntakeModalMode;
  shift: ClinicShift;
  onClose: () => void;
  onCommit: (records: PatientRecord[]) => void;
  disabled?: boolean;
}

interface ParsedRow {
  valid: boolean;
  reason?: string;
  record: PatientRecord;
}

const MODE_TABS: TabOption<IntakeModalMode>[] = [
  { value: 'single', label: 'Admit Single Patient' },
  { value: 'batch', label: 'Batch Import (CSV / Excel)' },
];

const GENDER_OPTIONS: ComboboxOption<'Male' | 'Female'>[] = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
];

const TRIAGE_OPTIONS: ComboboxOption<TriageStatus>[] = [
  { value: 'waiting', label: 'Routine Waiting', dotClass: 'bg-status-neutralDot' },
  { value: 'critical', label: 'Urgent Priority', dotClass: 'bg-status-badDot' },
  { value: 'waiting_lab', label: 'Lab Ready / Collection', dotClass: 'bg-status-warnDot' },
];

const DEPT_OPTIONS: ComboboxOption<string>[] = DEPARTMENT_PRESETS.map((d) => ({
  value: d.department,
  label: d.department,
}));

const SAMPLE_PASTE = `AC-26091\tClaire Donovan\t36\tFemale\t(415) 555-0188\tInternal Med · Rm 101\tPersistent dry cough for 7 days\t12\twaiting
AC-26092\tMarcus Delgado\t54\tMale\t(415) 555-0195\tCardiology · Rm 104\tElevated BP 165/95 mmHg with dizziness\t6\tcritical`;

function parseClinicalInput(raw: string, shift: ClinicShift): ParsedRow[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      return list.map((item, idx) => buildParsedRow(item, idx, shift));
    } catch {
      return [];
    }
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const rows = lines.map((line) =>
    line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, ''))
  );

  const firstLower = rows[0].join(' ').toLowerCase();
  const dataRows =
    firstLower.includes('mrn') || firstLower.includes('patient') || firstLower.includes('fullname')
      ? rows.slice(1)
      : rows;

  return dataRows.map((cols, idx) => {
    const rawSex = (cols[3] || '').toLowerCase();
    const obj = {
      id: cols[0] || `AC-26${91 + idx}`,
      fullName: cols[1] || '',
      age: Number(cols[2]) || 35,
      gender: rawSex.startsWith('m') ? 'Male' : 'Female',
      phone: cols[4] || '(415) 555-0100',
      department: cols[5] || 'Internal Med · Rm 101',
      chiefComplaint: cols[6] || 'New outpatient clinic intake',
      waitMinutes: Number(cols[7]) || 5,
      status: cols[8] || 'waiting',
    };
    return buildParsedRow(obj, idx, shift);
  });
}

function buildParsedRow(raw: Record<string, unknown>, idx: number, shift: ClinicShift): ParsedRow {
  const fullName = String(raw.fullName ?? raw.name ?? '').trim();
  const id = String(raw.id ?? `AC-26${91 + idx}`).trim();
  const age = Number(raw.age) || 35;
  const gender: 'Male' | 'Female' =
    String(raw.gender ?? '').toLowerCase().startsWith('m') ? 'Male' : 'Female';
  const department = String(raw.department ?? 'Internal Med · Rm 101').trim();
  const matchedPreset = DEPARTMENT_PRESETS.find((d) => d.department === department);
  const roomMatch = department.match(/Rm\s*\d+/i);
  const room = matchedPreset?.room ?? (roomMatch ? roomMatch[0] : 'Rm 101');
  const doctor = String(raw.doctor ?? matchedPreset?.doctor ?? 'Dr. Claire Bennett, MD');
  const rawStatus = String(raw.status ?? 'waiting');
  const validStatuses = ['critical', 'waiting_lab', 'in_exam', 'waiting', 'stable'] as const;
  const status = (validStatuses as readonly string[]).includes(rawStatus)
    ? (rawStatus as TriageStatus)
    : 'waiting';

  const shiftCfg = SHIFT_CONFIG[shift];
  const defaultHour = Math.floor(shiftCfg.nowHour);

  const record: PatientRecord = {
    id,
    shift,
    fullName: fullName || '(Missing Name)',
    age,
    gender,
    phone: String(raw.phone ?? '(415) 555-0100'),
    insuranceId: String(raw.insuranceId ?? `BCBS-900${2691 + idx}`),
    bloodType: String(raw.bloodType ?? 'O+'),
    department,
    room,
    doctor,
    chiefComplaint: String(raw.chiefComplaint ?? 'New outpatient triage intake'),
    preliminaryDiagnosis: 'Preliminary: Awaiting physician evaluation',
    arrivalTime: shiftCfg.nowLabel,
    arrivalHour: defaultHour,
    waitMinutes: Math.max(0, Number(raw.waitMinutes) || 0),
    status,
    vitals: { spo2: 98, bpSystolic: 120, bpDiastolic: 76, heartRate: 78, tempC: 36.6 },
    allergies: [],
    hasAvatar: false,
    labOrders: [],
    history: [],
    triageNote: 'Imported via Alder Clinical Suite 3B intake desk.',
  };

  if (!fullName || fullName.length < 2) {
    return { valid: false, reason: 'Missing patient name', record };
  }
  return { valid: true, record };
}

export const TableImportModal: React.FC<TableImportModalProps> = ({
  open,
  initialMode = 'single',
  shift,
  onClose,
  onCommit,
  disabled = false,
}) => {
  const [mode, setMode] = useState<IntakeModalMode>(initialMode);

  // Single patient quick intake form state
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('38');
  const [gender, setGender] = useState<'Male' | 'Female'>('Female');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState(DEPARTMENT_PRESETS[0].department);
  const [status, setStatus] = useState<TriageStatus>('waiting');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [spo2, setSpo2] = useState('98');
  const [bpSystolic, setBpSystolic] = useState('120');
  const [bpDiastolic, setBpDiastolic] = useState('76');
  const [formError, setFormError] = useState<string | null>(null);

  // Batch import state
  const [rawText, setRawText] = useState(SAMPLE_PASTE);
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setFormError(null);
    }
  }, [open, initialMode]);

  const parsedRows = useMemo(() => parseClinicalInput(rawText, shift), [rawText, shift]);
  const validRecords = useMemo(
    () => parsedRows.filter((r) => r.valid).map((r) => r.record),
    [parsedRows]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirmSingle = () => {
    if (disabled) return;
    const trimmedName = fullName.trim();
    const trimmedComplaint = chiefComplaint.trim();
    const numAge = Number(age);
    const numSpo2 = Number(spo2);
    const numSys = Number(bpSystolic);
    const numDia = Number(bpDiastolic);

    if (trimmedName.length < 2) {
      setFormError('Please enter the patient full name.');
      return;
    }
    if (!trimmedComplaint) {
      setFormError('Please enter a chief complaint for triage routing.');
      return;
    }
    if (!Number.isFinite(numAge) || numAge < 0 || numAge > 120) {
      setFormError('Age must be between 0 and 120.');
      return;
    }
    if (!Number.isFinite(numSpo2) || numSpo2 < 70 || numSpo2 > 100) {
      setFormError('SpO2 must be between 70% and 100%.');
      return;
    }
    if (!Number.isFinite(numSys) || !Number.isFinite(numDia) || numSys <= numDia) {
      setFormError('Systolic BP must be greater than diastolic BP.');
      return;
    }

    const preset =
      DEPARTMENT_PRESETS.find((d) => d.department === department) ?? DEPARTMENT_PRESETS[0];
    const shiftCfg = SHIFT_CONFIG[shift];
    const autoCritical = numSpo2 < 95 || numSys >= 160 ? 'critical' : status;
    const seq = Math.floor(70 + Math.random() * 25);

    const record: PatientRecord = {
      id: `AC-260${seq}`,
      shift,
      fullName: trimmedName,
      age: Math.round(numAge),
      gender,
      phone: phone.trim() || '(415) 555-0140',
      insuranceId: `BCBS-900260${seq}`,
      bloodType: 'Pending',
      department: preset.department,
      room: preset.room,
      doctor: preset.doctor,
      chiefComplaint: trimmedComplaint,
      preliminaryDiagnosis: 'Preliminary: Awaiting attending evaluation',
      arrivalTime: shiftCfg.nowLabel,
      arrivalHour: Math.floor(shiftCfg.nowHour),
      waitMinutes: 1,
      status: autoCritical,
      vitals: {
        spo2: Math.round(numSpo2),
        bpSystolic: Math.round(numSys),
        bpDiastolic: Math.round(numDia),
        heartRate: 80,
        tempC: 36.7,
      },
      allergies: [],
      hasAvatar: false,
      labOrders: [],
      history: [],
      triageNote: 'Admitted directly at Alder Clinical Suite 3B triage desk.',
    };

    onCommit([record]);
    setFullName('');
    setPhone('');
    setChiefComplaint('');
    setFormError(null);
    onClose();
  };

  const handleConfirmBatch = () => {
    if (validRecords.length === 0 || disabled) return;
    onCommit(validRecords);
    onClose();
  };

  const shiftLabel = SHIFT_CONFIG[shift].label;

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      title={mode === 'single' ? 'Admit New Patient' : 'Batch Import Patients'}
      subtitle={`${shiftLabel} · Suite 3B`}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {mode === 'batch' ? (
            <span className="tabular-mono text-xs text-ink-secondary">
              Valid: {validRecords.length} / {parsedRows.length} rows
            </span>
          ) : (
            <span className="text-xs text-ink-muted">
              SpO2 &lt; 95% or BP ≥ 160 automatically flags Urgent priority
            </span>
          )}
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            {mode === 'single' ? (
              <Button
                variant="primary"
                disabled={disabled}
                onClick={handleConfirmSingle}
                icon={<UserPlus className="h-4 w-4" strokeWidth={1.5} />}
              >
                Add to Queue
              </Button>
            ) : (
              <Button
                variant="primary"
                disabled={disabled || validRecords.length === 0}
                onClick={handleConfirmBatch}
                icon={<Check className="h-4 w-4" strokeWidth={1.5} />}
              >
                Import {validRecords.length} {validRecords.length === 1 ? 'Record' : 'Records'}
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="overflow-x-auto no-scrollbar">
          <SegmentedTabs
            value={mode}
            options={MODE_TABS}
            onChange={setMode}
            ariaLabel="Select intake method"
            className="w-max"
          />
        </div>

        {mode === 'single' ? (
          <div className="space-y-3.5">
            {formError && (
              <div
                role="alert"
                className="rounded-[6px] border border-status-badBorder bg-status-badBg px-3 py-2 text-xs font-medium text-status-badInk"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label
                  htmlFor="intake-name"
                  className="block text-xs font-medium text-ink-secondary mb-1"
                >
                  Patient Full Name *
                </label>
                <Input
                  id="intake-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Claire Donovan"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="intake-age"
                  className="block text-xs font-medium text-ink-secondary mb-1"
                >
                  Age *
                </label>
                <Input
                  id="intake-age"
                  type="number"
                  min={0}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div className="sm:col-span-3">
                <span className="block text-xs font-medium text-ink-secondary mb-1">
                  Sex
                </span>
                <Combobox
                  value={gender}
                  options={GENDER_OPTIONS}
                  onChange={setGender}
                  ariaLabel="Select patient sex"
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-6">
                <span className="block text-xs font-medium text-ink-secondary mb-1">
                  Department &amp; Exam Room
                </span>
                <Combobox
                  value={department}
                  options={DEPT_OPTIONS}
                  onChange={setDepartment}
                  ariaLabel="Select department and exam room"
                  className="w-full"
                />
              </div>
              <div className="sm:col-span-6">
                <span className="block text-xs font-medium text-ink-secondary mb-1">
                  Triage Priority
                </span>
                <Combobox
                  value={status}
                  options={TRIAGE_OPTIONS}
                  onChange={setStatus}
                  ariaLabel="Select triage priority"
                  menuAlign="right"
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="intake-complaint"
                className="block text-xs font-medium text-ink-secondary mb-1"
              >
                Chief Complaint / Primary Symptoms *
              </label>
              <Input
                id="intake-complaint"
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                placeholder="e.g., Persistent dull headache for 2 days, mild dizziness"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div>
                <label
                  htmlFor="intake-spo2"
                  className="block text-xs font-medium text-ink-secondary mb-1"
                >
                  SpO2 (%)
                </label>
                <Input
                  id="intake-spo2"
                  type="number"
                  min={70}
                  max={100}
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="intake-sys"
                  className="block text-xs font-medium text-ink-secondary mb-1"
                >
                  Systolic BP
                </label>
                <Input
                  id="intake-sys"
                  type="number"
                  min={70}
                  max={240}
                  value={bpSystolic}
                  onChange={(e) => setBpSystolic(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="intake-dia"
                  className="block text-xs font-medium text-ink-secondary mb-1"
                >
                  Diastolic BP
                </label>
                <Input
                  id="intake-dia"
                  type="number"
                  min={40}
                  max={150}
                  value={bpDiastolic}
                  onChange={(e) => setBpDiastolic(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="intake-phone"
                  className="block text-xs font-medium text-ink-secondary mb-1"
                >
                  Phone Number
                </label>
                <Input
                  id="intake-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(415) 555-0100"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex h-11 sm:h-9 cursor-pointer items-center gap-1.5 rounded-[6px] border border-line bg-surface px-3 text-xs font-medium leading-[1.4] text-ink-primary transition-colors hover:border-line-strong hover:bg-subtle">
                <Upload className="h-3.5 w-3.5 text-clinical" strokeWidth={1.5} aria-hidden="true" />
                <span>{fileName ?? 'Choose .csv / .json file'}</span>
                <input
                  type="file"
                  accept=".csv,.tsv,.json,.txt"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <Button
                variant="ghost"
                onClick={() => {
                  setRawText(SAMPLE_PASTE);
                  setFileName(null);
                }}
                icon={<FileUp className="h-3.5 w-3.5" strokeWidth={1.5} />}
              >
                Load Sample Data
              </Button>
            </div>

            <div>
              <label
                htmlFor="import-paste-area"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                Columns: MRN, Full Name, Age, Sex, Phone, Department, Chief Complaint, Wait (min), Status
              </label>
              <textarea
                id="import-paste-area"
                rows={4}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste rows from Excel (TSV), CSV, or a JSON array..."
                className="w-full rounded-[6px] border border-line bg-canvas p-2.5 font-mono text-base sm:text-sm leading-[1.5] text-ink-primary placeholder:text-ink-muted focus:border-clinical focus:outline-none focus:ring-2 focus:ring-clinical/20"
              />
            </div>

            <div className="border-t border-line pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
                  Validation Preview ({parsedRows.length})
                </span>
              </div>
              {parsedRows.length === 0 ? (
                <p className="rounded-[6px] border border-line bg-canvas px-3 py-4 text-center text-xs text-ink-muted">
                  No valid rows to preview yet.
                </p>
              ) : (
                <>
                  {/* Desktop Validation Table (md+) */}
                  <div className="hidden md:block max-h-[200px] overflow-auto rounded-[6px] border border-line">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="sticky top-0 bg-band text-ink-secondary">
                        <tr className="border-b border-line">
                          <th className="px-2.5 py-2 font-semibold">MRN</th>
                          <th className="px-2.5 py-2 font-semibold">Patient</th>
                          <th className="px-2.5 py-2 font-semibold">Department</th>
                          <th className="px-2.5 py-2 font-semibold text-right tabular-nums">Wait</th>
                          <th className="px-2.5 py-2 font-semibold">Check</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line bg-surface">
                        {parsedRows.map((row, i) => (
                          <tr key={`${row.record.id}-${i}`}>
                            <td className="px-2.5 py-2 tabular-mono text-ink-secondary">
                              {row.record.id}
                            </td>
                            <td className="px-2.5 py-2 font-medium text-ink-primary">
                              {row.record.fullName}
                            </td>
                            <td className="px-2.5 py-2 text-ink-secondary">
                              {row.record.department}
                            </td>
                            <td className="px-2.5 py-2 text-right tabular-mono">
                              {row.record.waitMinutes}m
                            </td>
                            <td className="px-2.5 py-2">
                              {row.valid ? (
                                <span className="text-status-okInk font-medium">Valid</span>
                              ) : (
                                <span className="text-status-badInk font-medium">{row.reason}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Stacked Validation Cards (< md) */}
                  <div className="md:hidden max-h-[220px] overflow-y-auto divide-y divide-line rounded-[6px] border border-line bg-surface">
                    {parsedRows.map((row, i) => (
                      <div key={`${row.record.id}-m-${i}`} className="px-3 py-2.5 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-ink-primary truncate">
                            {row.record.fullName}
                          </span>
                          {row.valid ? (
                            <span className="text-status-okInk font-medium shrink-0">Valid</span>
                          ) : (
                            <span className="text-status-badInk font-medium shrink-0">
                              {row.reason}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 tabular-mono text-ink-muted">
                          <span className="truncate">
                            {row.record.id} · {row.record.department}
                          </span>
                          <span className="shrink-0">{row.record.waitMinutes}m</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </OverlaySurface>
  );
};
