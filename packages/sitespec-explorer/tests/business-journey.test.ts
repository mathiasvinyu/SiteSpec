import { describe, it, expect } from "vitest";
import { renderBusinessViewer } from "../src/business/business-viewer.js";
import { renderJourneyViewer } from "../src/journey/journey-viewer.js";
import { VisualizationContext } from "@sitespec/visualization-core";

describe("Business and Journey Viewers", () => {
  const dummyContext: VisualizationContext = {
    id: "test",
    blueprints: {
      businessProfile: {
        overview: {
          name: "Acme Advisory",
          industry: "Finance"
        },
        audience: ["Corporate Treasuries"],
        goals: ["Expand Portfolio"]
      }
    },
    validationReport: {
      blueprintStatus: "review",
      overallValid: true,
      readyForGeneration: true,
      completeness: {
        businessProfile: { complete: true, score: 100, missing: [] },
        architecture: { complete: false, score: 0, missing: [] },
        contentModel: { complete: false, score: 0, missing: [] },
        designSystem: { complete: false, score: 0, missing: [] },
        siteSpec: { complete: false, score: 0, missing: [] }
      },
      diagnostics: []
    },
    activeView: "user-journeys"
  };

  it("renders business overview card with data", () => {
    const html = renderBusinessViewer(dummyContext);
    expect(html).toContain("Acme Advisory");
    expect(html).toContain("Finance");
    expect(html).toContain("Corporate Treasuries");
  });

  it("renders user journey SVG with transition arrows", () => {
    const html = renderJourneyViewer(dummyContext);
    expect(html).toContain("<svg");
    expect(html).toContain("marker id=\"arrow\"");
    expect(html).toContain("Prospective Client");
  });
});

