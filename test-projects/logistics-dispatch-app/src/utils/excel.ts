import * as XLSX from 'xlsx';
import { DriverVehicle, Waybill, WaybillStatus } from '../types';
import { STATUS_META, downloadBlob, normalizeStatusFromInput, parseNumericVi } from './format';

const HEADERS = [
  'Mã vận đơn',
  'Người gửi',
  'SĐT gửi',
  'Người nhận',
  'SĐT nhận',
  'Địa chỉ nhận',
  'Tỉnh gửi',
  'Tỉnh nhận',
  'Kho trung chuyển',
  'Khối lượng (kg)',
  'Số kiện',
  'COD (VNĐ)',
  'Cước vận chuyển (VNĐ)',
  'Đối soát COD',
  'Tài xế',
  'Biển số xe',
  'Hạn giao',
  'Trạng thái',
  'Ghi chú điều phối',
];

export function waybillsToRows(waybills: Waybill[], driverMap: Map<string, DriverVehicle>): (string | number)[][] {
  return waybills.map((w) => {
    const driver = w.driverId ? driverMap.get(w.driverId) : undefined;
    return [
      w.code,
      w.senderName,
      w.senderPhone,
      w.receiverName,
      w.receiverPhone,
      w.receiverAddress,
      w.originProvince,
      w.destProvince,
      w.hubCode,
      w.weightKg,
      w.packages,
      w.codAmount,
      w.shippingFee + w.extraFee,
      w.codReconciled ? 'Đã đối soát' : 'Chưa đối soát',
      driver?.name ?? 'Chưa gán',
      driver?.plate ?? '',
      `${w.etaTime} ${w.etaDate}`,
      STATUS_META[w.status].label,
      w.dispatchNote,
    ];
  });
}

export function buildTsvFromWaybills(waybills: Waybill[], driverMap: Map<string, DriverVehicle>): string {
  const rows = [HEADERS, ...waybillsToRows(waybills, driverMap)];
  return rows.map((r) => r.map((v) => String(v).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
}

export function exportWaybillsXlsx(
  waybills: Waybill[],
  driverMap: Map<string, DriverVehicle>,
  filename = 'TrucViet-VanDon-25-12-2026.xlsx',
): void {
  const data = [HEADERS, ...waybillsToRows(waybills, driverMap)];
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [
    { wch: 15 },
    { wch: 28 },
    { wch: 14 },
    { wch: 26 },
    { wch: 14 },
    { wch: 36 },
    { wch: 14 },
    { wch: 14 },
    { wch: 12 },
    { wch: 14 },
    { wch: 10 },
    { wch: 15 },
    { wch: 18 },
    { wch: 15 },
    { wch: 22 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 30 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'VanDon');
  XLSX.writeFile(wb, filename);
}

export function exportTemplateXlsx(): void {
  const sample = [
    HEADERS,
    [
      'TV2612-0901',
      'Công ty TNHH Bao bì Nam Phương',
      '0908112233',
      'Lê Hoàng Phúc',
      '0934556677',
      '184 Nguyễn Văn Linh, P. Hòa Thuận Tây, Q. Hải Châu',
      'TP.HCM',
      'Đà Nẵng',
      'KTC-DN',
      18.5,
      3,
      3250000,
      215000,
      'Chưa đối soát',
      'Trần Minh Quân',
      '43C-209.44',
      '16:30 25/12',
      'Chờ lấy',
      'Hàng dễ vỡ, xếp tầng trên',
    ],
    [
      'TV2612-0902',
      'Kho Dược phẩm Đông Đô',
      '0912334455',
      'Nhà thuốc Đức Minh',
      '0987665544',
      '52 Lê Lợi, Q. Ngô Quyền',
      'Hà Nội',
      'Hải Phòng',
      'KTC-GL',
      6.2,
      1,
      0,
      95000,
      'Đã đối soát',
      'Phạm Quang Huy',
      '29H-315.67',
      '14:00 25/12',
      'Đang giao',
      'Giao giờ hành chính trước 17h',
    ],
  ];
  const ws = XLSX.utils.aoa_to_sheet(sample);
  ws['!cols'] = HEADERS.map(() => ({ wch: 18 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'MauNhapVanDon');
  XLSX.writeFile(wb, 'TrucViet-Mau-Nhap-Excel.xlsx');
}

export function exportWaybillsCsv(
  waybills: Waybill[],
  driverMap: Map<string, DriverVehicle>,
  filename = 'TrucViet-VanDon-25-12-2026.csv',
): void {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [HEADERS, ...waybillsToRows(waybills, driverMap)].map((row) => row.map(esc).join(',')).join('\r\n');
  // UTF-8 BOM guarantees proper Vietnamese characters when opened directly in Microsoft Excel
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
}

export interface ParsedImportRow {
  rowIndex: number;
  code: string;
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  originProvince: string;
  destProvince: string;
  hubCode: string;
  weightKg: number;
  packages: number;
  codAmount: number;
  shippingFee: number;
  status: WaybillStatus;
  etaTime: string;
  etaDate: string;
  dispatchNote: string;
  valid: boolean;
  issues: string[];
  duplicate: boolean;
}

function getByAlias(record: Record<string, unknown>, aliases: string[]): string {
  const entries = Object.entries(record);
  for (const alias of aliases) {
    const found = entries.find(([k]) => k.trim().toLowerCase().includes(alias));
    if (found && found[1] !== undefined && found[1] !== null && String(found[1]).trim() !== '') {
      return String(found[1]).trim();
    }
  }
  return '';
}

function parseEta(raw: string): { etaTime: string; etaDate: string } {
  const timeMatch = raw.match(/(\d{1,2}:\d{2})/);
  const dateMatch = raw.match(/(\d{1,2}\/\d{1,2})/);
  return {
    etaTime: timeMatch ? timeMatch[1].padStart(5, '0') : '17:00',
    etaDate: dateMatch ? dateMatch[1] : '25/12',
  };
}

export function normalizeImportRecords(
  records: Record<string, unknown>[],
  existingCodes: Set<string>,
): ParsedImportRow[] {
  const seenInBatch = new Set<string>();
  return records
    .filter((rec) => Object.values(rec).some((v) => String(v ?? '').trim() !== ''))
    .map((rec, idx) => {
      const code = getByAlias(rec, ['mã vận đơn', 'ma van don', 'mã đơn', 'code', 'waybill']).toUpperCase();
      const senderName = getByAlias(rec, ['người gửi', 'nguoi gui', 'sender']) || 'Đối tác chưa đặt tên';
      const senderPhone = getByAlias(rec, ['sđt gửi', 'sdt gui', 'senderphone']) || '0900000000';
      const receiverName = getByAlias(rec, ['người nhận', 'nguoi nhan', 'receiver']);
      const receiverPhone = getByAlias(rec, ['sđt nhận', 'sdt nhan', 'receiverphone', 'sđt']) || '0901000000';
      const receiverAddress = getByAlias(rec, ['địa chỉ', 'dia chi', 'address']) || 'Chờ xác nhận địa chỉ';
      const originProvince = getByAlias(rec, ['tỉnh gửi', 'tinh gui', 'origin', 'điểm gửi']) || 'TP.HCM';
      const destProvince = getByAlias(rec, ['tỉnh nhận', 'tinh nhan', 'dest', 'điểm đến', 'tuyến']) || 'Hà Nội';
      const hubCode = getByAlias(rec, ['kho', 'hub']) || 'KTC-ST';
      const weightKg = parseNumericVi(getByAlias(rec, ['khối lượng', 'khoi luong', 'weight', 'kg']));
      const packages = Math.max(1, Math.round(parseNumericVi(getByAlias(rec, ['số kiện', 'so kien', 'packages'])) || 1));
      const codAmount = parseNumericVi(getByAlias(rec, ['cod', 'thu hộ', 'thu ho']));
      const shippingFee = parseNumericVi(getByAlias(rec, ['cước', 'cuoc', 'fee', 'phí']));
      const statusRaw = getByAlias(rec, ['trạng thái', 'trang thai', 'status']);
      const etaRaw = getByAlias(rec, ['hạn giao', 'han giao', 'eta']);
      const dispatchNote = getByAlias(rec, ['ghi chú', 'ghi chu', 'note']);

      const issues: string[] = [];
      if (!code) issues.push('Thiếu mã vận đơn');
      if (!receiverName) issues.push('Thiếu người nhận');
      if (weightKg <= 0) issues.push('Khối lượng <= 0');

      const duplicate = Boolean(code && (existingCodes.has(code) || seenInBatch.has(code)));
      if (duplicate) issues.push('Trùng mã đã có');
      if (code) seenInBatch.add(code);

      const { etaTime, etaDate } = parseEta(etaRaw);

      return {
        rowIndex: idx + 1,
        code: code || `TV-TMP-${idx + 1}`,
        senderName,
        senderPhone,
        receiverName,
        receiverPhone,
        receiverAddress,
        originProvince,
        destProvince,
        hubCode,
        weightKg,
        packages,
        codAmount,
        shippingFee: shippingFee > 0 ? shippingFee : Math.max(35000, Math.round(weightKg * 12000)),
        status: normalizeStatusFromInput(statusRaw),
        etaTime,
        etaDate,
        dispatchNote,
        valid: issues.length === 0,
        issues,
        duplicate,
      };
    });
}

export async function parseExcelFile(
  file: File,
  existingCodes: Set<string>,
): Promise<ParsedImportRow[]> {
  if (file.name.toLowerCase().endsWith('.json')) {
    const txt = await file.text();
    const parsed = JSON.parse(txt);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    return normalizeImportRecords(arr as Record<string, unknown>[], existingCodes);
  }
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) return [];
  const ws = wb.Sheets[firstSheet];
  const records = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
  return normalizeImportRecords(records, existingCodes);
}

export function parsePastedTsv(raw: string, existingCodes: Set<string>): ParsedImportRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const headers = lines[0].split(delimiter).map((h) => h.trim());
  const records = lines.slice(1).map((line) => {
    const cols = line.split(delimiter);
    const rec: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      rec[h] = (cols[i] ?? '').trim();
    });
    return rec;
  });
  return normalizeImportRecords(records, existingCodes);
}

export function parsedRowToWaybill(row: ParsedImportRow): Waybill {
  const hour = Number(row.etaTime.split(':')[0] || 14);
  const slotHour = Math.min(20, Math.max(6, Math.floor(hour / 2) * 2));
  return {
    id: `imp-${row.code}-${Date.now()}-${row.rowIndex}`,
    code: row.code,
    senderName: row.senderName,
    senderPhone: row.senderPhone,
    senderAddress: `${row.originProvince} (nhập từ Excel đối tác)`,
    receiverName: row.receiverName,
    receiverPhone: row.receiverPhone,
    receiverAddress: row.receiverAddress,
    originProvince: row.originProvince,
    destProvince: row.destProvince,
    routeLabel: `${row.originProvince} → ${row.destProvince}`,
    hubCode: row.hubCode,
    weightKg: row.weightKg,
    packages: row.packages,
    codAmount: row.codAmount,
    codReconciled: false,
    shippingFee: row.shippingFee,
    extraFee: 0,
    driverId: null,
    etaDate: row.etaDate,
    etaTime: row.etaTime,
    slotHour,
    delayMinutes: 0,
    status: row.status,
    dispatchNote: row.dispatchNote,
    trackingHistory: [
      {
        id: `leg-${row.code}-1`,
        timestamp: '25/12 22:20',
        hubCode: row.hubCode,
        location: `Hệ thống nhập Excel · ${row.hubCode}`,
        note: 'Tiếp nhận vận đơn từ bảng Excel đối tác',
        actor: 'Điều phối viên',
        kind: 'pickup',
      },
    ],
    incidents: [],
    createdAt: '2026-12-25T22:20:00+07:00',
    updatedAt: '2026-12-25T22:20:00+07:00',
  };
}
