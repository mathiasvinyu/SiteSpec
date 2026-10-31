import type { ContrastPairingResult, ColorPalette } from "../schemas/index.js";

/**
 * Normalizes 3, 6, or 8-digit hex string into RGB values [0..255]
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (clean.length >= 6) {
    clean = clean.substring(0, 6);
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Calculates WCAG 2.1 relative luminance for an sRGB component
 */
function channelLuminance(channel: number): number {
  const norm = channel / 255;
  return norm <= 0.03928
    ? norm / 12.92
    : Math.pow((norm + 0.055) / 1.055, 2.4);
}

/**
 * Calculates relative luminance L for an RGB color:
 * L = 0.2126 * R + 0.7152 * G + 0.0722 * B
 */
export function calculateLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

/**
 * Calculates contrast ratio between two hex colors:
 * (L1 + 0.05) / (L2 + 0.05) where L1 is the lighter luminance
 */
export function calculateContrastRatio(hex1: string, hex2: string): number {
  const l1 = calculateLuminance(hex1);
  const l2 = calculateLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(ratio * 100) / 100;
}

/**
 * Evaluates pairing against WCAG 2.1 criteria
 */
export function evaluatePairing(
  foregroundRole: string,
  foregroundHex: string,
  backgroundRole: string,
  backgroundHex: string
): ContrastPairingResult {
  const contrastRatio = calculateContrastRatio(foregroundHex, backgroundHex);
  return {
    foregroundRole,
    backgroundRole,
    foregroundColor: foregroundHex,
    backgroundColor: backgroundHex,
    contrastRatio,
    wcagAANormalText: contrastRatio >= 4.5,
    wcagAALargeText: contrastRatio >= 3.0,
    wcagAAANormalText: contrastRatio >= 7.0,
  };
}

/**
 * Evaluates key pairings across a ColorPalette
 */
export function evaluatePalettePairings(palette: ColorPalette): ContrastPairingResult[] {
  const results: ContrastPairingResult[] = [];

  // Primary button text
  results.push(
    evaluatePairing(
      "palette.primary.contrastText",
      palette.primary.contrastText.hex,
      "palette.primary.base",
      palette.primary.base.hex
    )
  );

  // Secondary button text
  results.push(
    evaluatePairing(
      "palette.secondary.contrastText",
      palette.secondary.contrastText.hex,
      "palette.secondary.base",
      palette.secondary.base.hex
    )
  );

  // Accent text
  results.push(
    evaluatePairing(
      "palette.accent.contrastText",
      palette.accent.contrastText.hex,
      "palette.accent.base",
      palette.accent.base.hex
    )
  );

  // Primary text on neutral background
  results.push(
    evaluatePairing(
      "palette.neutrals.textPrimary",
      palette.neutrals.textPrimary.hex,
      "palette.neutrals.background",
      palette.neutrals.background.hex
    )
  );

  // Primary text on neutral surface
  results.push(
    evaluatePairing(
      "palette.neutrals.textPrimary",
      palette.neutrals.textPrimary.hex,
      "palette.neutrals.surface",
      palette.neutrals.surface.hex
    )
  );

  // Secondary text on neutral background
  results.push(
    evaluatePairing(
      "palette.neutrals.textSecondary",
      palette.neutrals.textSecondary.hex,
      "palette.neutrals.background",
      palette.neutrals.background.hex
    )
  );

  // Semantic states
  for (const [key, item] of Object.entries(palette.semantic)) {
    results.push(
      evaluatePairing(
        `palette.semantic.${key}.contrastText`,
        item.contrastText.hex,
        `palette.semantic.${key}.base`,
        item.base.hex
      )
    );
  }

  return results;
}

