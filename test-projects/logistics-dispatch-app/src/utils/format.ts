import { WaybillStatus } from '../types';

export const STATUS_META: Record<
  WaybillStatus,
  { label: string; short: string; className: string; dotColor: string; rank: number }
> = {
  incident: {
    label: 'Sự cố gấp',
    short: 'Sự cố gấp',
    className: 'bg-bad-bg text-bad-ink border-bad-line',
    dotColor: '#B91C1C',
    rank: 0,
  },
  delayed: {
    label: 'Trễ hẹn',
    short: 'Trễ hẹn',
    className: 'bg-warn-bg text-warn-ink border-warn-line',
    dotColor: '#B45309',
    rank: 1,
  },
  in_transit: {
    label: 'Đang giao',
    short: 'Đang giao',
    className: 'bg-transit-bg text-transit-ink border-transit-line',
    dotColor: '#1D4ED8',
    rank: 2,
  },
  at_hub: {
    label: 'Tại kho TC',
    short: 'Tại kho TC',
    className: 'bg-hub-bg text-hub-ink border-hub-line',
    dotColor: '#0F766E',
    rank: 3,
  },
  pending_pickup: {
    label: 'Chờ lấy',
    short: 'Chờ lấy',
    className: 'bg-subtle text-ink-2 border-line',
    dotColor: '#566173',
    rank: 4,
  },
  delivered: {
    label: 'Đã giao',
    short: 'Đã giao',
    className: 'bg-ok-bg text-ok-ink border-ok-line',
    dotColor: '#15803D',
    rank: 5,
  },
};

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount))} ₫`;
}

export function formatKg(weight: number): string {
  return `${new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: weight % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  }).format(weight)} kg`;
}

export function formatDelay(delayMinutes: number): string {
  if (delayMinutes <= 0) return 'Đúng giờ';
  const h = Math.floor(delayMinutes / 60);
  const m = delayMinutes % 60;
  if (h === 0) return `Trễ ${m}p`;
  if (m === 0) return `Trễ ${h}g`;
  return `Trễ ${h}g ${m}p`;
}

export function formatPhone(phone: string): string {
  return phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
}

export function safeCopyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => legacyCopyText(text));
  }
  return Promise.resolve(legacyCopyText(text));
}

function legacyCopyText(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function normalizeStatusFromInput(raw: string): WaybillStatus {
  const v = raw.trim().toLowerCase();
  if (v.includes('sự cố') || v.includes('su co') || v === 'incident') return 'incident';
  if (v.includes('trễ') || v.includes('tre') || v === 'delayed') return 'delayed';
  if (v.includes('đang giao') || v.includes('dang giao') || v.includes('transit')) return 'in_transit';
  if (v.includes('kho') || v === 'at_hub') return 'at_hub';
  if (v.includes('chờ') || v.includes('cho') || v === 'pending_pickup') return 'pending_pickup';
  if (v.includes('đã giao') || v.includes('da giao') || v.includes('hoàn tất') || v === 'delivered') {
    return 'delivered';
  }
  return 'pending_pickup';
}

export function parseNumericVi(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const str = String(raw ?? '').trim();
  if (!str) return 0;
  // Handle Vietnamese formatting like "2.450.000 ₫" or "12,5 kg"
  const cleaned = str.replace(/[^\d.,-]/g, '');
  if (!cleaned) return 0;
  if (cleaned.includes('.') && cleaned.includes(',')) {
    const num = Number(cleaned.replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(num) ? num : 0;
  }
  if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    return Number(cleaned.replace(/\./g, ''));
  }
  const num = Number(cleaned.replace(',', '.'));
  return Number.isFinite(num) ? num : 0;
}
