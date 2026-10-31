import { describe, it, expect } from "vitest";
import { DesignBlueprintValidator } from "../src/validation/index.js";
import { createValidBlueprintFixture } from "./schema.test.js";

describe("Semantic & Leakage Validation", () => {
  const validator = new DesignBlueprintValidator();

  it("detects CSS / Tailwind / framework leakage", () => {
    const fixture = createValidBlueprintFixture();
    fixture.componentGuidance.hero.designIntentNotes = "Apply tailwind classes bg-blue-500 and rounded-lg";

    const leakage = validator.validateLeakage(fixture);
    expect(leakage.valid).toBe(false);
    expect(leakage.violations.some((v) => v.foundPattern === "tailwind")).toBe(true);
  });

  it("fails semantic check if primary text fails WCAG AA on background", () => {
    const fixture = createValidBlueprintFixture();
    // Set text to very light grey on light background
    fixture.tokens.colors.palette.neutrals.textPrimary.hex = "#f0f0f0";

    const semantic = validator.validateSemantic(fixture);
    expect(semantic.valid).toBe(false);
    expect(semantic.errors.some((e) => e.rule === "ACCESSIBILITY_WCAG_AA_FAILED")).toBe(true);
  });

  it("fails if approved status lacks contentHash", () => {
    const fixture = createValidBlueprintFixture();
    fixture.review.status = "approved";
    fixture.review.approvedBy = "lead-designer";
    // missing contentHash

    const semantic = validator.validateSemantic(fixture);
    expect(semantic.valid).toBe(false);
    expect(semantic.errors.some((e) => e.rule === "SEALED_HASH_REQUIRED")).toBe(true);
  });
});

