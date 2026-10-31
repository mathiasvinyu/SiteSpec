import { describe, it, expect } from "vitest";
import { calculateContrastRatio, calculateLuminance, hexToRgb } from "../src/validation/contrast-validator.js";

describe("Contrast Validator", () => {
  it("converts hex to RGB accurately", () => {
    expect(hexToRgb("#ffffff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb("#000000")).toEqual({ r: 0, g: 0, b: 0 });
    expect(hexToRgb("#fff")).toEqual({ r: 255, g: 255, b: 255 });
  });

  it("calculates relative luminance per sRGB formula", () => {
    expect(calculateLuminance("#ffffff")).toBeCloseTo(1.0, 2);
    expect(calculateLuminance("#000000")).toBeCloseTo(0.0, 2);
  });

  it("calculates WCAG contrast ratios", () => {
    // Pure black on pure white is 21:1
    const blackWhite = calculateContrastRatio("#000000", "#ffffff");
    expect(blackWhite).toBe(21);

    // Same colors have 1:1 ratio
    const same = calculateContrastRatio("#123456", "#123456");
    expect(same).toBe(1);

    // Standard accessible dark blue on white >= 4.5:1
    const navyWhite = calculateContrastRatio("#0a2540", "#ffffff");
    expect(navyWhite).toBeGreaterThanOrEqual(4.5);
  });
});

