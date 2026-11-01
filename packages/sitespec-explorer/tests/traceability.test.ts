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

  it("detects no orphans on complete chains", () => {
    const chains = buildTraceabilityChains(dummyBlueprints);
    const orphans = findOrphanedElements(chains);
    expect(orphans.length).toBe(0);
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

