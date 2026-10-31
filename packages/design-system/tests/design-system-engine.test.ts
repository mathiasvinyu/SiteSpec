import { describe, it, expect } from "vitest";
import { DesignSystemEngine } from "../src/engines/design-system-engine.js";
import { DesignReviewService } from "../src/review/design-review-service.js";
import { DesignBlueprintValidator } from "@sitespec/design-blueprint";

describe("Design System Engine End-to-End", () => {
  const engine = new DesignSystemEngine();
  const reviewService = new DesignReviewService();
  const validator = new DesignBlueprintValidator();

  const mockInput = {
    businessProfile: {
      id: "bp-apex-legal",
      business_name: "Apex Legal Partners",
      industry: "legal",
      business_category: "legal",
      target_audience: "Corporate enterprises and executive leadership",
    },
    architectureBlueprint: {
      id: "ab-apex-legal",
      pages: [
        { id: "p1", title: "Home", route: "/" },
        { id: "p2", title: "Practices", route: "/practices" },
      ],
    },
    contentModelBlueprint: {
      id: "cb-apex-legal",
      entities: [{ name: "Attorney" }, { name: "CaseStudy" }],
    },
  };

  it("generates a canonical, schema-valid DesignSystemBlueprint draft", async () => {
    const blueprint = await engine.generate(mockInput);

    expect(blueprint.id).toBeDefined();
    expect(blueprint.schemaVersion).toBe("1.0.0");
    expect(blueprint.metadata.name).toBe("Apex Legal Partners Design System");
    expect(blueprint.review.status).toBe("draft");
    expect(blueprint.brandPersonality.primaryTraits).toContain("authoritative");
    expect(blueprint.visualDirection.style).toBe("corporate-clean");
    expect(blueprint.tokens.colors.palette.primary.base.hex).toBeDefined();
    expect(blueprint.componentGuidance.hero.family).toBe("hero");

    const validation = validator.validate(blueprint);
    expect(validation.valid).toBe(true);
  });

  it("completes full review lifecycle: draft -> in-review -> applyOverrides -> approved", async () => {
    const blueprint = await engine.generate(mockInput);

    // 1. Start review
    const inReview = reviewService.startReview(blueprint, "user-lead-designer");
    expect(inReview.review.status).toBe("in-review");

    // 2. Apply token override (e.g. adjust modular ratio)
    const overridden = reviewService.applyOverrides(
      inReview,
      { modularRatioOverride: 1.333 },
      "user-lead-designer",
      "Switched heading scale to Perfect Fourth"
    );
    expect(overridden.tokens.typography.modularScale.ratio).toBe(1.333);

    // 3. Approve blueprint
    const approved = reviewService.approve(
      overridden,
      "user-lead-designer",
      "Executive aesthetic approved for generation"
    );
    expect(approved.review.status).toBe("approved");
    expect(approved.review.approvedBy).toBe("user-lead-designer");
    expect(approved.metadata.contentHash).toBeDefined();
    expect(approved.metadata.contentHash?.length).toBe(64); // SHA-256

    // 4. Validate final approved state
    const validation = validator.validate(approved);
    expect(validation.valid).toBe(true);
  });
});

