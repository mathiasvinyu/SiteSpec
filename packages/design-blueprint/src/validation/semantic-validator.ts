import type { DesignSystemBlueprint } from "../schemas/blueprint.schema.js";
import { evaluatePalettePairings } from "./contrast-validator.js";

export interface SemanticValidationError {
  path: string;
  message: string;
  rule: string;
}

export interface SemanticValidationWarning {
  path: string;
  message: string;
}

export interface SemanticValidationResult {
  valid: boolean;
  errors: SemanticValidationError[];
  warnings: SemanticValidationWarning[];
}

export function validateSemantic(blueprint: DesignSystemBlueprint): SemanticValidationResult {
  const errors: SemanticValidationError[] = [];
  const warnings: SemanticValidationWarning[] = [];

  // 1. Validate Typography modular scale ratio
  if (blueprint.tokens.typography.modularScale.ratio < 1.05) {
    errors.push({
      path: "tokens.typography.modularScale.ratio",
      message: "Modular scale ratio must be at least 1.05 to ensure distinguishable heading steps",
      rule: "TYPOGRAPHY_RATIO_MIN",
    });
  }

  // 2. Validate Component Guidance color binding references
  const palette = blueprint.tokens.colors.palette;
  const validTokenPaths = new Set([
    "primary.base",
    "primary.contrastText",
    "secondary.base",
    "secondary.contrastText",
    "accent.base",
    "accent.contrastText",
    "neutrals.background",
    "neutrals.surface",
    "neutrals.surfaceMuted",
    "neutrals.border",
    "neutrals.borderMuted",
    "neutrals.textPrimary",
    "neutrals.textSecondary",
    "neutrals.textMuted",
  ]);

  for (const [family, guidance] of Object.entries(blueprint.componentGuidance)) {
    const bg = guidance.roleColorBindings.backgroundToken;
    const fg = guidance.roleColorBindings.foregroundToken;

    if (!validTokenPaths.has(bg)) {
      warnings.push({
        path: `componentGuidance.${family}.roleColorBindings.backgroundToken`,
        message: `Token binding "${bg}" does not match a standard palette token path`,
      });
    }

    if (!validTokenPaths.has(fg)) {
      warnings.push({
        path: `componentGuidance.${family}.roleColorBindings.foregroundToken`,
        message: `Token binding "${fg}" does not match a standard palette token path`,
      });
    }
  }

  // 3. Contrast verification for key text pairings
  const pairings = evaluatePalettePairings(palette);
  const primaryBgPairing = pairings.find(
    (p) =>
      p.foregroundRole === "palette.neutrals.textPrimary" &&
      p.backgroundRole === "palette.neutrals.background"
  );

  if (primaryBgPairing && !primaryBgPairing.wcagAANormalText) {
    errors.push({
      path: "tokens.colors.palette.neutrals",
      message: `Primary text color (${primaryBgPairing.foregroundColor}) on background (${primaryBgPairing.backgroundColor}) has contrast ratio of ${primaryBgPairing.contrastRatio}:1, failing minimum WCAG AA threshold of 4.5:1`,
      rule: "ACCESSIBILITY_WCAG_AA_FAILED",
    });
  }

  // 4. Approved state requires contentHash and approvedBy
  if (blueprint.review.status === "approved") {
    if (!blueprint.metadata.contentHash) {
      errors.push({
        path: "metadata.contentHash",
        message: "Approved blueprint must have a cryptographic contentHash sealed",
        rule: "SEALED_HASH_REQUIRED",
      });
    }
    if (!blueprint.review.approvedBy) {
      errors.push({
        path: "review.approvedBy",
        message: "Approved blueprint must declare approvedBy reviewer identifier",
        rule: "APPROVED_BY_REQUIRED",
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

