const vndFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 0,
});

const pctFormatter = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatVnd(amount: number, showSign = false): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = vndFormatter.format(abs);
  if (amount < 0) return `-${formatted} ₫`;
  if (showSign && amount > 0) return `+${formatted} ₫`;
  return `${formatted} ₫`;
}

export function formatVndCompact(amount: number, showSign = false): string {
  const sign = amount < 0 ? '-' : showSign && amount > 0 ? '+' : '';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} tỷ`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1).replace('.', ',')} triệu`;
  }
  if (abs >= 1_000) {
    return `${sign}${Math.round(abs / 1_000)} nghìn`;
  }
  return `${sign}${Math.round(abs)} ₫`;
}

export function formatVndAxis(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} tỷ`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${Math.round(abs / 1_000_000)} tr`;
  }
  if (abs >= 1_000) {
    return `${sign}${Math.round(abs / 1_000)}k`;
  }
  return `${sign}${Math.round(abs)}`;
}

export function formatPct(value: number, showSign = false): string {
  const formatted = pctFormatter.format(Math.abs(value));
  if (value < 0) return `-${formatted}%`;
  if (showSign && value > 0) return `+${formatted}%`;
  return `${formatted}%`;
}

const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const GROUP_UNITS = ['', 'nghìn', 'triệu', 'tỷ'];

function readThreeDigits(num: number, readLeadingZero: boolean): string {
  const hundred = Math.floor(num / 100);
  const ten = Math.floor((num % 100) / 10);
  const unit = num % 10;
  const parts: string[] = [];

  if (hundred > 0 || readLeadingZero) {
    parts.push(`${DIGITS[hundred]} trăm`);
  }

  if (ten > 1) {
    parts.push(`${DIGITS[ten]} mươi`);
    if (unit === 1) parts.push('mốt');
    else if (unit === 4) parts.push('tư');
    else if (unit === 5) parts.push('lăm');
    else if (unit > 0) parts.push(DIGITS[unit]);
  } else if (ten === 1) {
    parts.push('mười');
    if (unit === 5) parts.push('lăm');
    else if (unit > 0) parts.push(DIGITS[unit]);
  } else if (unit > 0) {
    if (hundred > 0 || readLeadingZero) parts.push('linh');
    parts.push(DIGITS[unit]);
  }

  return parts.join(' ');
}

/**
 * Spell out VND amounts in natural Vietnamese words so large numbers verify in 1 second.
 */
export function vndToVietnameseWords(amount: number): string {
  const rounded = Math.round(Math.abs(amount));
  if (rounded === 0) return 'Không đồng';

  const groups: number[] = [];
  let n = rounded;
  while (n > 0) {
    groups.push(n % 1000);
    n = Math.floor(n / 1000);
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g === 0) continue;
    const isMostSignificant = i === groups.length - 1;
    const text = readThreeDigits(g, !isMostSignificant);
    const unit = GROUP_UNITS[i] ?? '';
    parts.push(unit ? `${text} ${unit}` : text);
  }

  const raw = parts.join(' ').trim();
  const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1);
  return `${capitalized} đồng`;
}
