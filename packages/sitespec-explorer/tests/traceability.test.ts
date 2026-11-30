import { describe, it, expect } from "vitest";
import { buildTraceabilityChains } from "@sitespec/visualization-core";
import { findOrphanedElements } from "../src/traceability/orphan-detector.js";
import { renderLineageViewer } from "../src/traceability/lineage-viewer.js";
import { VisualizationContext } from "@sitespec/visualization-core";

describe("Traceability and Lineage Engine", () => {
  const dummyBlueprints = {
    businessProfile: {
      goals: ["Accelerate High-Net-Worth Advisory"]
    },
    architecture: {
      pages: [
        { path: "/advisory", title: "Advisory" },
        { path: "/insights", title: "Market Insights" }
      ]
    },
    contentModel: {
      entities: [
        { name: "Advisory", fields: [{ name: "tier", type: "string" }] }
      ]
    },
    siteSpec: {
      pages: [
        { path: "/advisory", sections: [{ id: "sec-adv-1", component: "HeroAdvisory" }] }
      ]
    }
  };

  it("builds end-to-end traceability chains", () => {
    const chains = buildTraceabilityChains(dummyBlueprints);
    expect(chains.length).toBe(2);
    expect(chains[0].steps.length).toBe(4);
    expect(chains[0].steps[0].type).toBe("business-goal");
    expect(chains[0].steps[1].type).toBe("architecture-page");
    expect(chains[0].steps[2].type).toBe("content-entity");
    expect(chains[0].steps[3].type).toBe("sitespec-section");
  });

  // Every page has a matching entity and a compiled section, so nothing needs to be guessed.
  const completeBlueprints = {
    ...dummyBlueprints,
    contentModel: { entities: [{ name: "Advisory", fields: [] }, { name: "Insights", fields: [] }] },
    siteSpec: {
      pages: [
        { path: "/advisory", sections: [{ id: "sec-adv-1", component: "HeroAdvisory" }] },
        { path: "/insights", sections: [{ id: "sec-ins-1", component: "ArticleList" }] }
      ]
    }
  };

  it("detects no orphans on complete chains", () => {
    const chains = buildTraceabilityChains(completeBlueprints);
    expect(chains.map((c) => c.confidence)).toEqual(["derived", "derived"]);
    expect(findOrphanedElements(chains).length).toBe(0);
  });

  it("flags a page whose chain cannot be resolved instead of inventing the missing links", () => {
    // /insights has no matching entity and no compiled section in this fixture.
    const chains = buildTraceabilityChains(dummyBlueprints);
    expect(chains[0].confidence).toBe("derived");
    expect(chains[1].confidence).toBe("unlinked");
    const broken = chains[1].steps.filter((step) => step.id === "").map((step) => step.type);
    expect(broken).toEqual(["content-entity", "sitespec-section"]);
    expect(chains[1].steps.every((step) => step.name !== "AdvisoryService" && step.name !== "hero-section")).toBe(true);

    const orphans = findOrphanedElements(chains);
    expect(orphans).toHaveLength(1);
    expect(orphans[0].id).toBe("trace-_insights");
    expect(orphans[0].reason).toMatch(/content entity/);
  });

  it("does not link a page to an objective when several exist and the page names none", () => {
    const chains = buildTraceabilityChains({
      ...completeBlueprints,
      businessProfile: { goals: ["Grow enquiries", "Reduce support calls"] }
    });
    expect(chains[0].steps[0].name).toBe("Not linked");
    expect(chains[0].confidence).toBe("unlinked");
  });

  it("uses the objective a page declares", () => {
    const chains = buildTraceabilityChains({
      ...completeBlueprints,
      businessProfile: { goals: [{ id: "g-grow", title: "Grow enquiries" }, { id: "g-support", title: "Reduce support calls" }] },
      architecture: { pages: [{ path: "/advisory", title: "Advisory", goalId: "g-support" }] }
    });
    expect(chains[0].steps[0].name).toBe("Reduce support calls");
  });

  it("renders lineage HTML view", () => {
    const dummyContext: VisualizationContext = {
      id: "trace-test",
      blueprints: dummyBlueprints,
      validationReport: {
        blueprintStatus: "approved",
        overallValid: true,
        readyForGeneration: true,
        completeness: {
          businessProfile: { complete: true, score: 100, missing: [] },
          architecture: { complete: true, score: 100, missing: [] },
          contentModel: { complete: true, score: 100, missing: [] },
          designSystem: { complete: true, score: 100, missing: [] },
          siteSpec: { complete: true, score: 100, missing: [] }
        },
        diagnostics: []
      },
      activeView: "traceability"
    };

    const html = renderLineageViewer(dummyContext);
    expect(html).toContain("Specification Lineage & Traceability");
    expect(html).toContain("Accelerate High-Net-Worth Advisory");
    expect(html).toContain("Route: /advisory");
  });
});

