function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(rgb: [number, number, number]): number {
  return 0.2126 * srgbToLinear(rgb[0]) + 0.7152 * srgbToLinear(rgb[1]) + 0.0722 * srgbToLinear(rgb[2]);
}

export function compositeRgbaOverHex(
  fgRgb: [number, number, number],
  alpha: number,
  bgHex: string
): [number, number, number] {
  const bg = hexToRgb(bgHex);
  return [
    Math.round(fgRgb[0] * alpha + bg[0] * (1 - alpha)),
    Math.round(fgRgb[1] * alpha + bg[1] * (1 - alpha)),
    Math.round(fgRgb[2] * alpha + bg[2] * (1 - alpha)),
  ];
}

export function contrastRatio(rgbA: [number, number, number], rgbB: [number, number, number]): number {
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export function contrastOnHex(fgHex: string, bgHex: string): number {
  return contrastRatio(hexToRgb(fgHex), hexToRgb(bgHex));
}

export function contrastOnCompositedChrome(
  fgHex: string,
  chromeRgb: [number, number, number],
  alpha: number,
  backdropHex: string
): number {
  const surface = compositeRgbaOverHex(chromeRgb, alpha, backdropHex);
  return contrastRatio(hexToRgb(fgHex), surface);
}

export function formatRatio(ratio: number): string {
  return `${ratio.toFixed(1)}:1`;
}

/** Approximate perceptual RGB swatch for blackbody Kelvin temperature (2700K–6500K). */
export function kelvinToHex(kelvin: number): string {
  const clamped = Math.max(2700, Math.min(6500, kelvin));
  const t = (clamped - 2700) / (6500 - 2700);
  // Warm amber-ivory (2700K) -> neutral daylight white (4600K) -> crisp sky-white (6500K)
  const r = Math.round(255 - 32 * Math.max(0, t - 0.35));
  const g = Math.round(189 + 55 * Math.min(1, t * 1.15) - 6 * Math.max(0, t - 0.7));
  const b = Math.round(118 + 137 * t);
  const toHex = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
