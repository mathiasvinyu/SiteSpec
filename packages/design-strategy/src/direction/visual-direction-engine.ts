import type { VisualDirection, BrandPersonality } from "@sitespec/design-blueprint";
import { ARCHETYPE_DESIGN_MAP } from "../personality/archetype-mappings.js";
import type { StrategyContext } from "../personality/brand-personality-engine.js";

export class VisualDirectionEngine {
  deriveVisualDirection(context: StrategyContext, personality: BrandPersonality): VisualDirection {
    const rawKey = (context.industry || context.businessCategory || "legal").toLowerCase();

    let matched = ARCHETYPE_DESIGN_MAP[rawKey];
    if (!matched) {
      if (personality.primaryTraits.includes("friendly") || personality.primaryTraits.includes("accessible")) {
        matched = ARCHETYPE_DESIGN_MAP["healthcare"];
      } else if (personality.primaryTraits.includes("innovative") || personality.primaryTraits.includes("bold")) {
        matched = ARCHETYPE_DESIGN_MAP["saas"];
      } else {
        matched = ARCHETYPE_DESIGN_MAP["legal"];
      }
    }

    const isHighContrast = personality.primaryTraits.includes("authoritative") || personality.primaryTraits.includes("bold");

    return {
      style: matched.visualStyle,
      density: matched.layoutDensity,
      visualRhythm: {
        baselineGridUnit: 8,
        verticalSpacingPreference: matched.layoutDensity === "compact" ? "tight" : matched.layoutDensity === "spacious" ? "open" : "balanced",
      },
      surfacePhilosophy: {
        useElevation: matched.visualStyle !== "technical-precision",
        useBorders: true,
        useGlassmorphism: matched.visualStyle === "modern-minimal",
        contrastPreference: isHighContrast ? "high-contrast" : "subtle",
      },
      rationale: `Derived visual direction '${matched.visualStyle}' with '${matched.layoutDensity}' density to support primary traits: ${personality.primaryTraits.join(", ")}.`,
    };
  }
}

