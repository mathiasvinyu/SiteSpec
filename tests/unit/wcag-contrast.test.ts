import { describe, expect, it } from "vitest";
import { getContrastRatio, getRelativeLuminance, meetsContrastTarget } from "../../src/validator/wcag-contrast.js";

describe("WCAG 2.1 Contrast Verification (VAL-CON-005)", () => {
  it("computes exact luminance and contrast ratios for sRGB hex colours", () => {
    expect(getRelativeLuminance("#000000")).toBeCloseTo(0, 4);
    expect(getRelativeLuminance("#FFFFFF")).toBeCloseTo(1, 4);
    expect(getContrastRatio("#000000", "#FFFFFF")).toBe(21);

    // Veridian Peak textPrimary (#0B1114) on backgroundPrimary (#F8FAFC)
    const check = meetsContrastTarget("#0B1114", "#F8FAFC", "WCAG-AA");
    expect(check.passes).toBe(true);
    expect(check.ratio).toBeGreaterThan(15);
  });

  it("supports perceptual oklch(L C H) colour notation", () => {
    const check = meetsContrastTarget("oklch(0.18 0.02 220)", "oklch(0.98 0.01 220)", "WCAG-AAA");
    expect(check.passes).toBe(true);
    expect(check.ratio).toBeGreaterThan(10);
  });

  it("fails low-contrast foreground/background token pairs against WCAG-AA and WCAG-AAA", () => {
    const aaFail = meetsContrastTarget("#94A3B8", "#F8FAFC", "WCAG-AA");
    expect(aaFail.passes).toBe(false);
    expect(aaFail.ratio).toBeLessThan(4.5);

    const aaaFail = meetsContrastTarget("#4A5A65", "#F8FAFC", "WCAG-AAA");
    expect(aaaFail.passes).toBe(false);
    expect(aaaFail.requiredRatio).toBe(7.0);
  });
});

