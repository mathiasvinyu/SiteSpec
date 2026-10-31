import type { TypographySystem, BrandPersonality, VisualDirection } from "@sitespec/design-blueprint";
import { ARCHETYPE_DESIGN_MAP } from "../personality/archetype-mappings.js";
import type { StrategyContext } from "../personality/brand-personality-engine.js";

export class TypographyEngine {
  generateTypography(
    context: StrategyContext,
    personality: BrandPersonality,
    direction: VisualDirection
  ): TypographySystem {
    const rawKey = (context.industry || context.businessCategory || "legal").toLowerCase();
    const matched = ARCHETYPE_DESIGN_MAP[rawKey] || ARCHETYPE_DESIGN_MAP["legal"];
    const ratio = matched.modularRatio;

    // Font category determination
    const isEditorial = direction.style === "luxury-editorial" || personality.primaryTraits.includes("editorial") || rawKey.includes("legal");
    const isTech = direction.style === "technical-precision" || personality.primaryTraits.includes("corporate") || rawKey.includes("account");

    const headingFont = isEditorial
      ? { category: "editorial-serif" as const, suggestedFamily: "Playfair Display", fallbackStack: ["Georgia", "serif"] }
      : isTech
      ? { category: "geometric-sans" as const, suggestedFamily: "Plus Jakarta Sans", fallbackStack: ["system-ui", "sans-serif"] }
      : { category: "humanist-sans" as const, suggestedFamily: "Inter", fallbackStack: ["system-ui", "sans-serif"] };

    const bodyFont = {
      category: "humanist-sans" as const,
      suggestedFamily: "Inter",
      fallbackStack: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
    };

    // Calculate modular steps from base 16px
    const base = 16;
    const calc = (power: number) => Math.round(base * Math.pow(ratio, power) * 100) / 100;

    return {
      fontFamilies: {
        heading: headingFont,
        body: bodyFont,
      },
      modularScale: {
        ratio,
        baseFontSize: "16px",
      },
      scale: {
        display: { fontSize: `${calc(4) / 16}rem`, lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: 700 },
        h1: { fontSize: `${calc(3) / 16}rem`, lineHeight: "1.2", letterSpacing: "-0.015em", fontWeight: 700 },
        h2: { fontSize: `${calc(2) / 16}rem`, lineHeight: "1.25", letterSpacing: "-0.01em", fontWeight: 600 },
        h3: { fontSize: `${calc(1.5) / 16}rem`, lineHeight: "1.3", fontWeight: 600 },
        h4: { fontSize: `${calc(1) / 16}rem`, lineHeight: "1.35", fontWeight: 600 },
        h5: { fontSize: `${calc(0.5) / 16}rem`, lineHeight: "1.4", fontWeight: 600 },
        h6: { fontSize: "1.0rem", lineHeight: "1.4", fontWeight: 600 },
        bodyLarge: { fontSize: "1.125rem", lineHeight: "1.6", fontWeight: 400 },
        body: { fontSize: "1.0rem", lineHeight: "1.5", fontWeight: 400 },
        bodySmall: { fontSize: "0.875rem", lineHeight: "1.5", fontWeight: 400 },
        caption: { fontSize: "0.75rem", lineHeight: "1.4", fontWeight: 400 },
      },
      rationale: `Selected ${headingFont.category} for headings and ${bodyFont.category} for body with modular ratio ${ratio} to deliver ${direction.style} clarity.`,
    };
  }
}

