import { describe, it, expect } from "vitest";
import { BrandPersonalityEngine } from "../src/personality/brand-personality-engine.js";

describe("Brand Personality Engine", () => {
  const engine = new BrandPersonalityEngine();

  it("derives authoritative legal profile for law firms", () => {
    const personality = engine.derivePersonality({
      businessCategory: "legal",
      targetAudience: "General counsels and high net worth individuals",
    });

    expect(personality.primaryTraits).toContain("authoritative");
    expect(personality.primaryTraits).toContain("professional");
    expect(personality.brandVoice.adjectives.length).toBeGreaterThan(0);
    expect(personality.selectionRationale).toContain("legal");
  });

  it("derives friendly approachable profile for healthcare / pediatric clinics", () => {
    const personality = engine.derivePersonality({
      businessCategory: "healthcare",
      targetAudience: "Families with young children",
    });

    expect(personality.primaryTraits).toContain("friendly");
    expect(personality.primaryTraits).toContain("accessible");
  });

  it("derives innovative bold profile for tech / SaaS", () => {
    const personality = engine.derivePersonality({
      businessCategory: "saas",
      targetAudience: "Engineering teams",
    });

    expect(personality.primaryTraits).toContain("innovative");
    expect(personality.primaryTraits).toContain("modern");
  });
});

