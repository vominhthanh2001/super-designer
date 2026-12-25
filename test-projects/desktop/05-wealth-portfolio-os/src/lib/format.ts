const usdWholeFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

const usdCentsFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const pctFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatUsd(amount: number, showSign = false, forceCents = false): string {
  const abs = Math.abs(amount);
  const hasCents = forceCents || Math.abs(abs - Math.round(abs)) > 0.004;
  const formatted = hasCents ? usdCentsFormatter.format(abs) : usdWholeFormatter.format(Math.round(abs));
  if (amount < 0) return `-$${formatted}`;
  if (showSign && amount > 0) return `+$${formatted}`;
  return `$${formatted}`;
}

export function formatUsdCompact(amount: number, showSign = false): string {
  const sign = amount < 0 ? '-' : showSign && amount > 0 ? '+' : '';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    const thousands = abs / 1_000;
    const label = Number.isInteger(thousands) || abs >= 100_000 ? `${Math.round(thousands)}K` : `${thousands.toFixed(1)}K`;
    return `${sign}$${label}`;
  }
  return `${sign}$${Math.round(abs)}`;
}

export function formatUsdAxis(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}$${Math.round(abs / 1_000)}K`;
  }
  return `${sign}$${Math.round(abs)}`;
}

export function formatPct(value: number, showSign = false): string {
  const formatted = pctFormatter.format(Math.abs(value));
  if (value < 0) return `-${formatted}%`;
  if (showSign && value > 0) return `+${formatted}%`;
  return `${formatted}%`;
}

const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];

const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = ['', 'thousand', 'million', 'billion'];

function chunkToWords(num: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(num / 100);
  const rem = num % 100;

  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} hundred`);
  }

  if (rem >= 20) {
    const ten = Math.floor(rem / 10);
    const unit = rem % 10;
    parts.push(unit > 0 ? `${TENS[ten]}-${ONES[unit]}` : TENS[ten]);
  } else if (rem > 0) {
    parts.push(ONES[rem]);
  }

  return parts.join(' ');
}

function integerToWords(n: number): string {
  if (n === 0) return 'zero';
  const parts: string[] = [];
  let remaining = n;
  let scaleIdx = 0;

  while (remaining > 0) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const words = chunkToWords(chunk);
      const scale = SCALES[scaleIdx] ?? '';
      parts.unshift(scale ? `${words} ${scale}` : words);
    }
    remaining = Math.floor(remaining / 1000);
    scaleIdx += 1;
  }

  return parts.join(' ');
}

/**
 * Spell out USD amounts in clear English words so large transfers verify at a glance.
 */
export function usdToEnglishWords(amount: number): string {
  const abs = Math.abs(amount);
  const totalCents = Math.round(abs * 100);
  const dollars = Math.floor(totalCents / 100);
  const cents = totalCents % 100;

  if (dollars === 0 && cents === 0) {
    return 'Zero dollars';
  }

  const dollarUnit = dollars === 1 ? 'dollar' : 'dollars';
  const centUnit = cents === 1 ? 'cent' : 'cents';

  let phrase = '';
  if (dollars > 0 && cents > 0) {
    phrase = `${integerToWords(dollars)} ${dollarUnit} and ${integerToWords(cents)} ${centUnit}`;
  } else if (dollars > 0) {
    phrase = `${integerToWords(dollars)} ${dollarUnit}`;
  } else {
    phrase = `${integerToWords(cents)} ${centUnit}`;
  }

  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}
