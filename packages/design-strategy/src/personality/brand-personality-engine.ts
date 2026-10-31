import type { BrandPersonality } from "@sitespec/design-blueprint";
import { ARCHETYPE_DESIGN_MAP } from "./archetype-mappings.js";

export interface StrategyContext {
  businessCategory?: string;
  industry?: string;
  businessName?: string;
  targetAudience?: string;
}

export class BrandPersonalityEngine {
  derivePersonality(context: StrategyContext): BrandPersonality {
    const rawKey = (context.industry || context.businessCategory || "legal").toLowerCase();

    let matched = ARCHETYPE_DESIGN_MAP[rawKey];
    if (!matched) {
      if (rawKey.includes("law") || rawKey.includes("attorney") || rawKey.includes("legal")) {
        matched = ARCHETYPE_DESIGN_MAP["legal"];
      } else if (rawKey.includes("health") || rawKey.includes("clinic") || rawKey.includes("dental") || rawKey.includes("vet")) {
        matched = ARCHETYPE_DESIGN_MAP["healthcare"];
      } else if (rawKey.includes("tech") || rawKey.includes("software") || rawKey.includes("saas") || rawKey.includes("app")) {
        matched = ARCHETYPE_DESIGN_MAP["saas"];
      } else if (rawKey.includes("finance") || rawKey.includes("account") || rawKey.includes("tax") || rawKey.includes("bookkeep")) {
        matched = ARCHETYPE_DESIGN_MAP["accounting"];
      } else if (rawKey.includes("design") || rawKey.includes("market") || rawKey.includes("agency")) {
        matched = ARCHETYPE_DESIGN_MAP["agency"];
      } else {
        matched = ARCHETYPE_DESIGN_MAP["legal"]; // default high-trust profile
      }
    }

    return {
      primaryTraits: [...matched.primaryTraits],
      brandVoice: {
        adjectives: [...matched.brandVoice.adjectives],
        toneDescription: matched.brandVoice.toneDescription,
        targetAudienceResonance: context.targetAudience
          ? `Tailored to resonate deeply with ${context.targetAudience}: ${matched.brandVoice.targetAudienceResonance}`
          : matched.brandVoice.targetAudienceResonance,
      },
      designPrinciples: matched.designPrinciples.map((dp) => ({ ...dp })),
      selectionRationale: `Selected primary brand attributes based on industry category '${context.industry || context.businessCategory || "general"}' and business context.`,
    };
  }
}

