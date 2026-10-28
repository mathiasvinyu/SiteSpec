/**
 * Mathematical WCAG 2.1 Contrast Verification (VAL-CON-005)
 * Supports sRGB hex (#RRGGBB) and perceptual oklch(L C H) colour strings.
 */

export interface RGBLinear {
  r: number;
  g: number;
  b: number;
}

function srgbChannelToLinear(channel8Bit: number): number {
  const c = channel8Bit / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Parses #RRGGBB or oklch(L C H) into linear sRGB channels [0..1].
 */
export function parseColorToLinearRGB(color: string): RGBLinear | null {
  const trimmed = color.trim();
  const hexMatch = /^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(trimmed);
  if (hexMatch) {
    const r = parseInt(hexMatch[1], 16);
    const g = parseInt(hexMatch[2], 16);
    const b = parseInt(hexMatch[3], 16);
    return {
      r: srgbChannelToLinear(r),
      g: srgbChannelToLinear(g),
      b: srgbChannelToLinear(b)
    };
  }

  const oklchMatch = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*[\d.]+%?)?\s*\)$/i.exec(trimmed);
  if (oklchMatch) {
    const rawL = parseFloat(oklchMatch[1]);
    const isPercent = oklchMatch[2] === "%";
    const L = isPercent ? rawL / 100 : rawL;
    const C = parseFloat(oklchMatch[3]);
    const H = (parseFloat(oklchMatch[4]) * Math.PI) / 180;

    const a = C * Math.cos(H);
    const b = C * Math.sin(H);

    // OKLab to linear LMS
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;

    // Linear LMS to linear sRGB
    const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

    return {
      r: Math.max(0, Math.min(1, rLin)),
      g: Math.max(0, Math.min(1, gLin)),
      b: Math.max(0, Math.min(1, bLin))
    };
  }

  return null;
}

/**
 * Computes W3C relative luminance L = 0.2126 * R + 0.7152 * G + 0.0722 * B
 */
export function getRelativeLuminance(color: string): number | null {
  const rgb = parseColorToLinearRGB(color);
  if (!rgb) return null;
  return 0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b;
}

/**
 * Computes WCAG 2.1 contrast ratio (L_lighter + 0.05) / (L_darker + 0.05)
 */
export function getContrastRatio(foreground: string, background: string): number | null {
  const lumFg = getRelativeLuminance(foreground);
  const lumBg = getRelativeLuminance(background);
  if (lumFg === null || lumBg === null) return null;

  const lighter = Math.max(lumFg, lumBg);
  const darker = Math.min(lumFg, lumBg);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function meetsContrastTarget(
  foreground: string,
  background: string,
  target: "WCAG-AA" | "WCAG-AAA"
): { passes: boolean; ratio: number | null; requiredRatio: number } {
  const requiredRatio = target === "WCAG-AAA" ? 7.0 : 4.5;
  const ratio = getContrastRatio(foreground, background);
  return {
    passes: ratio !== null && ratio >= requiredRatio,
    ratio,
    requiredRatio
  };
}

