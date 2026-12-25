const viNumber = new Intl.NumberFormat('vi-VN');
const viOneDec = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const viInt = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 0,
});

export function formatTy(billionVnd: number): string {
  return `${viOneDec.format(billionVnd)} tỷ`;
}

export function formatTyShort(billionVnd: number): string {
  const rounded = Number(billionVnd.toFixed(1));
  return `${rounded % 1 === 0 ? viInt.format(rounded) : viOneDec.format(rounded)} tỷ`;
}

export function formatUnitPrice(millionPerSqm: number): string {
  return `${viOneDec.format(millionPerSqm)} tr/m²`;
}

export function formatArea(sqm: number): string {
  return `${viOneDec.format(sqm)} m²`;
}

export function formatVndMillion(millionVnd: number): string {
  if (millionVnd >= 1000) {
    return `${viOneDec.format(millionVnd / 1000)} tỷ`;
  }
  return `${viOneDec.format(millionVnd)} tr`;
}

export function formatVndFullMillion(millionVnd: number): string {
  return `${viInt.format(Math.round(millionVnd * 100) / 100)} triệu đ`;
}

export function formatVndExact(vnd: number): string {
  return `${viNumber.format(Math.round(vnd))} đ`;
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) return `${viOneDec.format(meters / 1000)} km`;
  return `${viInt.format(meters)} m`;
}

export function isValidVnPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s.-]/g, '');
  return /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(cleaned);
}

export interface MortgageResult {
  downPaymentMillion: number;
  loanMillion: number;
  firstMonthPrincipalMillion: number;
  firstMonthInterestMillion: number;
  firstMonthTotalMillion: number;
  lastMonthTotalMillion: number;
  totalInterestMillion: number;
  totalPaidMillion: number;
  principalRatio: number;
  yearlySchedule: Array<{
    year: number;
    principalMillion: number;
    interestMillion: number;
    totalMillion: number;
    remainingMillion: number;
  }>;
}

export type RepaymentMode = 'reducing' | 'annuity';

/**
 * Computes Vietnamese residential mortgage schedule in million VND.
 */
export function calculateMortgage(
  priceBillion: number,
  ltvPercent: number,
  years: number,
  annualRatePercent: number,
  mode: RepaymentMode,
): MortgageResult {
  const totalMillion = priceBillion * 1000;
  const loanMillion = totalMillion * (ltvPercent / 100);
  const downPaymentMillion = totalMillion - loanMillion;
  const months = Math.max(1, years * 12);
  const r = annualRatePercent / 100 / 12;

  let remaining = loanMillion;
  let totalInterest = 0;
  let firstPrincipal = 0;
  let firstInterest = 0;
  let lastTotal = 0;

  const yearlySchedule: MortgageResult['yearlySchedule'] = [];
  let yPrincipal = 0;
  let yInterest = 0;

  const annuityPayment =
    r === 0 ? loanMillion / months : (loanMillion * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);

  for (let m = 1; m <= months; m++) {
    const interest = remaining * r;
    const principal =
      mode === 'reducing' ? loanMillion / months : Math.min(remaining, annuityPayment - interest);
    remaining = Math.max(0, remaining - principal);
    totalInterest += interest;
    yPrincipal += principal;
    yInterest += interest;

    if (m === 1) {
      firstPrincipal = principal;
      firstInterest = interest;
    }
    if (m === months) {
      lastTotal = principal + interest;
    }
    if (m % 12 === 0 || m === months) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        principalMillion: yPrincipal,
        interestMillion: yInterest,
        totalMillion: yPrincipal + yInterest,
        remainingMillion: remaining,
      });
      yPrincipal = 0;
      yInterest = 0;
    }
  }

  const totalPaid = loanMillion + totalInterest;
  return {
    downPaymentMillion,
    loanMillion,
    firstMonthPrincipalMillion: firstPrincipal,
    firstMonthInterestMillion: firstInterest,
    firstMonthTotalMillion: firstPrincipal + firstInterest,
    lastMonthTotalMillion: lastTotal,
    totalInterestMillion: totalInterest,
    totalPaidMillion: totalPaid,
    principalRatio: totalPaid > 0 ? loanMillion / totalPaid : 1,
    yearlySchedule,
  };
}
