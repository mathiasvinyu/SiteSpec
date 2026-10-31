import type {
  ComponentFamily,
  ComponentGuidanceRecord,
  VisualDirection,
  DesignTokens,
} from "@sitespec/design-blueprint";

export class ComponentGuidanceEngine {
  generateGuidance(
    direction: VisualDirection,
    tokens: DesignTokens
  ): ComponentGuidanceRecord {
    const isSpacious = direction.density === "spacious";
    const density = direction.density;

    return {
      hero: {
        family: "hero",
        visualHierarchy: "primary",
        backgroundTreatment: direction.style === "modern-minimal" ? "primary-tint" : "neutral-surface",
        borderStyle: "none",
        radiusTier: "none",
        shadowTier: "none",
        layoutDensity: isSpacious ? "spacious" : "comfortable",
        roleColorBindings: {
          backgroundToken: "neutrals.background",
          foregroundToken: "neutrals.textPrimary",
          accentToken: "accent.base",
        },
        designIntentNotes: "Dominant value proposition with strong typographic hierarchy and authoritative focus.",
      },
      card: {
        family: "card",
        visualHierarchy: "secondary",
        backgroundTreatment: "neutral-surface",
        borderStyle: direction.surfacePhilosophy.useBorders ? "subtle" : "none",
        radiusTier: direction.style === "warm-approachable" ? "md" : "sm",
        shadowTier: direction.surfacePhilosophy.useElevation ? "low" : "none",
        layoutDensity: density,
        roleColorBindings: {
          backgroundToken: "neutrals.surface",
          foregroundToken: "neutrals.textPrimary",
        },
        designIntentNotes: "Structured content unit with subtle separation and clear visual container.",
      },
      testimonial: {
        family: "testimonial",
        visualHierarchy: "secondary",
        backgroundTreatment: "muted",
        borderStyle: "none",
        radiusTier: "sm",
        shadowTier: "none",
        layoutDensity: "comfortable",
        roleColorBindings: {
          backgroundToken: "neutrals.surfaceMuted",
          foregroundToken: "neutrals.textPrimary",
          accentToken: "secondary.base",
        },
        designIntentNotes: "High-credibility trust proof block featuring quote styling and reviewer attribution.",
      },
      cta: {
        family: "cta",
        visualHierarchy: "primary",
        backgroundTreatment: "primary-tint",
        borderStyle: "none",
        radiusTier: direction.style === "warm-approachable" ? "md" : "sm",
        shadowTier: direction.surfacePhilosophy.useElevation ? "medium" : "none",
        layoutDensity: "spacious",
        roleColorBindings: {
          backgroundToken: "primary.base",
          foregroundToken: "primary.contrastText",
          accentToken: "accent.base",
        },
        designIntentNotes: "High-conversion banner with decisive contrast and urgent visual hierarchy.",
      },
      form: {
        family: "form",
        visualHierarchy: "secondary",
        backgroundTreatment: "neutral-surface",
        borderStyle: "subtle",
        radiusTier: "sm",
        shadowTier: "none",
        layoutDensity: "comfortable",
        roleColorBindings: {
          backgroundToken: "neutrals.surface",
          foregroundToken: "neutrals.textPrimary",
        },
        designIntentNotes: "Frictionless input fields with distinct focus indicators and accessible labels.",
      },
      navigation: {
        family: "navigation",
        visualHierarchy: "subtle",
        backgroundTreatment: "neutral-surface",
        borderStyle: "subtle",
        radiusTier: "none",
        shadowTier: "none",
        layoutDensity: "compact",
        roleColorBindings: {
          backgroundToken: "neutrals.surface",
          foregroundToken: "neutrals.textPrimary",
        },
        designIntentNotes: "Clean, persistent architectural landmarks that recede behind primary page content.",
      },
      footer: {
        family: "footer",
        visualHierarchy: "subtle",
        backgroundTreatment: "muted",
        borderStyle: "subtle",
        radiusTier: "none",
        shadowTier: "none",
        layoutDensity: "comfortable",
        roleColorBindings: {
          backgroundToken: "neutrals.surfaceMuted",
          foregroundToken: "neutrals.textSecondary",
        },
        designIntentNotes: "Comprehensive secondary navigation, compliance disclosures, and brand closure.",
      },
      "content-section": {
        family: "content-section",
        visualHierarchy: "secondary",
        backgroundTreatment: "transparent",
        borderStyle: "none",
        radiusTier: "none",
        shadowTier: "none",
        layoutDensity: density,
        roleColorBindings: {
          backgroundToken: "neutrals.background",
          foregroundToken: "neutrals.textPrimary",
        },
        designIntentNotes: "Standard prose and content rhythm containers maintaining optimal measure.",
      },
    };
  }
}

