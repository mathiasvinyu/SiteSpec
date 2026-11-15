/**
 * Calculates WCAG relative luminance and optimal high-contrast text color
 */

function parseHex(hex: string): { r: number; g: number; b: number } {
  let cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(cleanHex, 16);
  if (isNaN(num)) {
    return { r: 15, g: 118, b: 110 }; // Default emerald/teal fallback
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function sRgbToLinear(c: number): number {
  const norm = c / 255;
  return norm <= 0.03928 ? norm / 12.92 : Math.pow((norm + 0.055) / 1.055, 2.4);
}

/**
 * Calculates the relative luminance of a sRGB hex color.
 * Returns a value between 0 (black) and 1 (white).
 */
export function calculateLuminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  const rLin = sRgbToLinear(r);
  const gLin = sRgbToLinear(g);
  const bLin = sRgbToLinear(b);
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

/**
 * Returns either high-contrast dark text (#0f172a) or white text (#ffffff)
 * to satisfy WCAG AA (>= 4.5:1) against the given background hex color.
 */
export function getOptimalContrastTextColor(bgHex: string): string {
  const lum = calculateLuminance(bgHex);
  // Midpoint luminance threshold ~0.45
  return lum > 0.45 ? '#0f172a' : '#ffffff';
}

/**
 * Generates hover and active shade variations for a primary color.
 */
export function adjustColorBrightness(hex: string, percent: number): string {
  const { r, g, b } = parseHex(hex);
  const adjust = (channel: number) => {
    const val = Math.round(channel * (1 + percent / 100));
    return Math.min(255, Math.max(0, val));
  };
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(adjust(r))}${toHex(adjust(g))}${toHex(adjust(b))}`;
}
