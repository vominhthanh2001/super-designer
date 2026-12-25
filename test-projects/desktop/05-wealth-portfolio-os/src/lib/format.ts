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

export function formatVndCompact(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} tỷ`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1).replace('.', ',')} tr`;
  }
  if (abs >= 1_000) {
    return `${sign}${Math.round(abs / 1_000)} nghìn`;
  }
  return `${sign}${Math.round(abs)} ₫`;
}

export function formatPct(value: number, showSign = false): string {
  const formatted = pctFormatter.format(Math.abs(value));
  if (value < 0) return `-${formatted}%`;
  if (showSign && value > 0) return `+${formatted}%`;
  return `${formatted}%`;
}
