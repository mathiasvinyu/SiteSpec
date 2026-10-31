import { describe, it, expect } from "vitest";
import { DesignSystemEngine } from "../src/engines/design-system-engine.js";
import { DesignBlueprintValidator } from "@sitespec/design-blueprint";
import { INDUSTRY_SCENARIOS } from "./fixtures/industry-scenarios.js";

describe("Industry Scenario Verification", () => {
  const engine = new DesignSystemEngine();
  const validator = new DesignBlueprintValidator();

  for (const scenario of INDUSTRY_SCENARIOS) {
    it(`generates valid, contrast-compliant design blueprint for ${scenario.industry} (${scenario.businessName})`, async () => {
      const input = {
        businessProfile: {
          id: `bp-${scenario.industry}`,
          business_name: scenario.businessName,
          industry: scenario.industry,
          business_category: scenario.industry,
          target_audience: scenario.targetAudience,
        },
        architectureBlueprint: {
          id: `ab-${scenario.industry}`,
          pages: scenario.pageTypes.map((p, idx) => ({ id: `p${idx}`, title: p, route: `/${p.toLowerCase().replace(/\s+/g, "-")}` })),
        },
        contentModelBlueprint: {
          id: `cb-${scenario.industry}`,
          entities: [{ name: "Service" }, { name: "Testimonial" }],
        },
      };

      const blueprint = await engine.generate(input);

      // 1. Syntactic & Semantic Validation
      const validation = validator.validate(blueprint);
      expect(validation.valid).toBe(true);

      // 2. Accessibility verification
      expect(blueprint.accessibility.overallCompliance).not.toBe("non-compliant");
      expect(blueprint.accessibility.pairings.length).toBeGreaterThanOrEqual(6);

      // 3. Zero technology leakage check
      const leakage = validator.validateLeakage(blueprint);
      expect(leakage.valid).toBe(true);
      expect(leakage.violations.length).toBe(0);

      // 4. Token presence
      expect(blueprint.tokens.colors.palette.primary.base.hex).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(blueprint.tokens.typography.scale.h1.fontSize).toBeDefined();
      expect(blueprint.tokens.spacing.scale.md).toBeDefined();
    });
  }
});

