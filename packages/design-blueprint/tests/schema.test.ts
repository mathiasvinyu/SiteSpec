import { describe, it, expect } from "vitest";
import { DesignBlueprintValidator } from "../src/validation/index.js";
import type { DesignSystemBlueprint } from "../src/schemas/blueprint.schema.js";

export function createValidBlueprintFixture(): DesignSystemBlueprint {
  return {
    schemaVersion: "1.0.0",
    id: "123e4567-e89b-12d3-a456-426614174000",
    metadata: {
      name: "Acme Legal Design System",
      sourceBusinessProfileId: "bp-1",
      sourceArchitectureBlueprintId: "ab-1",
      sourceContentModelBlueprintId: "cb-1",
      createdAt: "2026-10-31T08:00:00.000Z",
      updatedAt: "2026-10-31T08:00:00.000Z",
      generatorVersion: "1.0.0",
    },
    brandPersonality: {
      primaryTraits: ["authoritative", "professional", "premium"],
      brandVoice: {
        adjectives: ["Direct", "Scholarly", "Measured"],
        toneDescription: "Authoritative and reassuring counsel for enterprise matters",
        targetAudienceResonance: "Instills deep trust in institutional clients",
      },
      designPrinciples: [
        {
          title: "Substance First",
          statement: "Content and clarity outrank decorative flair.",
          implication: "High contrast and generous whitespace without loud gradients.",
        },
      ],
      selectionRationale: "Corporate legal requires dignified, authoritative presence.",
    },
    visualDirection: {
      style: "corporate-clean",
      density: "comfortable",
      visualRhythm: {
        baselineGridUnit: 8,
        verticalSpacingPreference: "balanced",
      },
      surfacePhilosophy: {
        useElevation: true,
        useBorders: true,
        useGlassmorphism: false,
        contrastPreference: "subtle",
      },
      rationale: "Balances authority with modern readability.",
    },
    tokens: {
      colors: {
        palette: {
          primary: {
            base: { hex: "#0b2240", role: "brand-primary" },
            contrastText: { hex: "#ffffff", role: "brand-primary-contrast" },
          },
          secondary: {
            base: { hex: "#7a623a", role: "brand-secondary" },
            contrastText: { hex: "#ffffff", role: "brand-secondary-contrast" },
          },
          accent: {
            base: { hex: "#c29b38", role: "brand-accent" },
            contrastText: { hex: "#000000", role: "brand-accent-contrast" },
          },
          neutrals: {
            background: { hex: "#fcfcfd", role: "background-root" },
            surface: { hex: "#ffffff", role: "surface-card" },
            surfaceMuted: { hex: "#f4f5f7", role: "surface-muted" },
            border: { hex: "#dcdfe4", role: "border-default" },
            borderMuted: { hex: "#ebeef2", role: "border-subtle" },
            textPrimary: { hex: "#111827", role: "text-primary" },
            textSecondary: { hex: "#4b5563", role: "text-secondary" },
            textMuted: { hex: "#9ca3af", role: "text-muted" },
          },
          semantic: {
            success: {
              base: { hex: "#047857", role: "semantic-success" },
              contrastText: { hex: "#ffffff", role: "semantic-success-contrast" },
            },
            warning: {
              base: { hex: "#b45309", role: "semantic-warning" },
              contrastText: { hex: "#ffffff", role: "semantic-warning-contrast" },
            },
            danger: {
              base: { hex: "#b91c1c", role: "semantic-danger" },
              contrastText: { hex: "#ffffff", role: "semantic-danger-contrast" },
            },
            info: {
              base: { hex: "#1d4ed8", role: "semantic-info" },
              contrastText: { hex: "#ffffff", role: "semantic-info-contrast" },
            },
          },
        },
        rationale: "Deep midnight blue and warm bronze convey enduring prestige.",
      },
      typography: {
        fontFamilies: {
          heading: {
            category: "editorial-serif",
            suggestedFamily: "Playfair Display",
            fallbackStack: ["Georgia", "serif"],
          },
          body: {
            category: "humanist-sans",
            suggestedFamily: "Inter",
            fallbackStack: ["system-ui", "sans-serif"],
          },
        },
        modularScale: {
          ratio: 1.25,
          baseFontSize: "16px",
        },
        scale: {
          display: { fontSize: "3rem", lineHeight: "1.1", fontWeight: 700 },
          h1: { fontSize: "2.4rem", lineHeight: "1.2", fontWeight: 700 },
          h2: { fontSize: "1.92rem", lineHeight: "1.25", fontWeight: 600 },
          h3: { fontSize: "1.53rem", lineHeight: "1.3", fontWeight: 600 },
          h4: { fontSize: "1.25rem", lineHeight: "1.35", fontWeight: 600 },
          h5: { fontSize: "1.1rem", lineHeight: "1.4", fontWeight: 600 },
          h6: { fontSize: "1.0rem", lineHeight: "1.4", fontWeight: 600 },
          bodyLarge: { fontSize: "1.125rem", lineHeight: "1.6", fontWeight: 400 },
          body: { fontSize: "1.0rem", lineHeight: "1.5", fontWeight: 400 },
          bodySmall: { fontSize: "0.875rem", lineHeight: "1.5", fontWeight: 400 },
          caption: { fontSize: "0.75rem", lineHeight: "1.4", fontWeight: 400 },
        },
        rationale: "Serif headings paired with high-legibility sans body.",
      },
      spacing: {
        baseUnit: 8,
        scale: {
          xxs: "4px",
          xs: "8px",
          sm: "12px",
          md: "16px",
          lg: "24px",
          xl: "32px",
          xxl: "48px",
          xxxl: "64px",
        },
        containerConstraints: {
          narrow: "768px",
          standard: "1200px",
          wide: "1440px",
        },
      },
      radius: {
        scale: {
          none: "0px",
          sm: "4px",
          md: "8px",
          lg: "12px",
          full: "9999px",
        },
      },
      shadows: {
        tiers: {
          none: { boxShadow: "none", elevationLevel: 0 },
          low: { boxShadow: "0 1px 2px rgba(0,0,0,0.05)", elevationLevel: 1 },
          medium: { boxShadow: "0 4px 6px rgba(0,0,0,0.07)", elevationLevel: 2 },
          high: { boxShadow: "0 10px 15px rgba(0,0,0,0.1)", elevationLevel: 3 },
        },
      },
    },
    componentGuidance: {
      hero: {
        family: "hero",
        visualHierarchy: "primary",
        backgroundTreatment: "primary-tint",
        borderStyle: "none",
        radiusTier: "none",
        shadowTier: "none",
        layoutDensity: "spacious",
        roleColorBindings: {
          backgroundToken: "neutrals.background",
          foregroundToken: "neutrals.textPrimary",
          accentToken: "accent.base",
        },
        designIntentNotes: "Generous vertical breathing room with authoritative headline.",
      },
    },
    accessibility: {
      overallCompliance: "AA",
      pairings: [],
      typographyStandards: {
        minimumBodyFontSize: "16px",
        minimumContrastRatioBody: 4.5,
        minimumLineHeightBody: 1.5,
      },
      interactiveStandards: {
        minimumTouchTarget: "44x44px",
        focusIndicatorRequired: true,
      },
      warnings: [],
    },
    review: {
      status: "draft",
      revisions: [],
    },
  };
}

describe("Design Blueprint Schema & Validator", () => {
  const validator = new DesignBlueprintValidator();

  it("validates a complete, compliant blueprint", () => {
    const fixture = createValidBlueprintFixture();
    const result = validator.validate(fixture);
    expect(result.valid).toBe(true);
    expect(result.syntactic.valid).toBe(true);
    expect(result.semantic?.valid).toBe(true);
    expect(result.leakage?.valid).toBe(true);
  });

  it("catches syntactic invalid UUID or missing properties", () => {
    const fixture = createValidBlueprintFixture();
    // @ts-expect-error invalid UUID
    fixture.id = "not-a-uuid";
    const result = validator.validateSyntactic(fixture);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.path === "id")).toBe(true);
  });
});

