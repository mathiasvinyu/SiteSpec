import fs from "node:fs";
import path from "node:path";
import yaml from "yaml";
import { describe, expect, it } from "vitest";
import { VisualizationContext } from "@sitespec/visualization-core";
import { renderJourneyViewer } from "../src/journey/journey-viewer.js";

type Doc = Record<string, any>;
const EXAMPLE = path.resolve(process.cwd(), "tests/fixtures/golden-veridian-peak.sitespec.yaml");

function spec(): Doc {
  const doc = structuredClone(yaml.parse(fs.readFileSync(EXAMPLE, "utf8")));
  doc.research = {
    findings: [
      {
        id: "finding-roi-first",
        statement: "Executives look for quantified return before technical detail.",
        confidence: "medium",
        audienceIds: ["industrial-executives"]
      },
      {
        id: "finding-legacy-urls",
        statement: "Legacy URL redirects must preserve search equity.",
        confidence: "high",
        audienceIds: ["facility-directors"]
      },
      {
        id: "finding-turnkey-epc",
        statement: "Plant directors prioritize single-point EPC accountability.",
        confidence: "high",
        audienceIds: ["facility-directors"]
      },
      {
        id: "finding-carbon-mandates",
        statement: "Compliance timelines drive immediate capital allocation.",
        confidence: "medium",
        audienceIds: ["facility-directors"]
      }
    ]
  };

  const pageMap: Record<string, { audienceIds?: string[]; goalIds?: string[]; evidenceIds?: string[]; kind?: string }> = {
    "page-home": {
      audienceIds: ["industrial-executives", "facility-directors"],
      goalIds: ["primary-consultation-booking"],
      evidenceIds: ["finding-roi-first"]
    },
    "page-about": {
      audienceIds: ["industrial-executives"],
      evidenceIds: ["finding-carbon-mandates"]
    },
    "page-services-index": {
      audienceIds: ["industrial-executives", "facility-directors"],
      evidenceIds: ["finding-turnkey-epc"]
    },
    "page-service-detail": {
      audienceIds: ["facility-directors"],
      evidenceIds: ["finding-turnkey-epc"]
    },
    "page-case-studies-index": {
      audienceIds: ["industrial-executives"],
      goalIds: ["case-study-validation"],
      evidenceIds: ["finding-roi-first"]
    },
    "page-case-study-detail": {
      audienceIds: ["industrial-executives"],
      goalIds: ["case-study-validation"],
      evidenceIds: ["finding-legacy-urls"]
    },
    "page-contact": {
      audienceIds: ["industrial-executives", "facility-directors"],
      goalIds: ["primary-consultation-booking"]
    },
    "page-privacy": {
      kind: "system"
    }
  };

  doc.pages.forEach((p: Doc) => {
    const m = pageMap[p.id];
    if (m) {
      if (m.audienceIds) p.audienceIds = [...m.audienceIds];
      if (m.goalIds) p.goalIds = [...m.goalIds];
      if (m.evidenceIds) p.evidenceIds = [...m.evidenceIds];
      if (m.kind) p.kind = m.kind;
    }
  });

  return doc;
}

const ctx = (siteSpec?: Doc): VisualizationContext => ({
  id: "test",
  blueprints: siteSpec ? { siteSpec } : {},
  validationReport: {
    blueprintStatus: "review",
    overallValid: true,
    readyForGeneration: false,
    completeness: {
      businessProfile: { complete: false, score: 0, missing: [] },
      architecture: { complete: false, score: 0, missing: [] },
      contentModel: { complete: false, score: 0, missing: [] },
      designSystem: { complete: false, score: 0, missing: [] },
      siteSpec: { complete: false, score: 0, missing: [] }
    },
    diagnostics: []
  },
  activeView: "user-journeys"
});

describe("Audience journey viewer", () => {
  it("draws audiences, pages and goals from the spec, not a canned journey", () => {
    const html = renderJourneyViewer(ctx(spec()));
    expect(html).toContain("<svg");
    expect(html).toContain('id="journey-arrow"');
    expect(html).toContain("Engineering Services");
    expect(html).toContain("Schedule Technical Discovery Assessment");
    expect(html).not.toContain("Prospective Client");
    expect(html).not.toContain("Qualified Advisory Lead");
  });

  it("defines the arrow marker once, not once per edge", () => {
    const html = renderJourneyViewer(ctx(spec()));
    expect(html.match(/id="journey-arrow"/g)).toHaveLength(1);
  });

  it("labels templated detail pages by route instead of the raw placeholder", () => {
    const html = renderJourneyViewer(ctx(spec()));
    expect(html).toContain("/services/{slug}");
    expect(html).not.toContain("{item.title}");
  });

  it("shows research findings under the audience they concern", () => {
    const html = renderJourneyViewer(ctx(spec()));
    expect(html).toContain("Executives look for quantified return before technical detail.");
    expect(html).toContain("medium confidence");
  });

  it("reports a clean bill when nothing is missing", () => {
    expect(renderJourneyViewer(ctx(spec()))).toContain("Every audience is served");
  });

  it("lists gaps instead of hiding them", () => {
    const doc = spec();
    doc.pages.forEach((p: Doc) => {
      p.audienceIds = (p.audienceIds ?? []).filter((a: string) => a !== "facility-directors");
    });
    const html = renderJourneyViewer(ctx(doc));
    expect(html).toContain("Audiences with no page");
    expect(html).toContain("facility-directors");
    expect(html).not.toContain("Every audience is served");
  });

  it("asks for page mappings when audiences exist but no page declares one", () => {
    const doc = spec();
    doc.pages.forEach((p: Doc) => {
      delete p.audienceIds;
      delete p.goalIds;
      delete p.evidenceIds;
    });
    const html = renderJourneyViewer(ctx(doc));
    expect(html).toContain("Pages are not mapped yet");
    expect(html).not.toContain("<svg");
  });

  it("shows an honest empty state when no spec or audiences are loaded", () => {
    for (const html of [renderJourneyViewer(ctx()), renderJourneyViewer(ctx({ site: { audiences: [] }, pages: [] }))]) {
      expect(html).toContain("No audiences were found");
      expect(html).not.toContain("<svg");
    }
  });

  it("escapes spec text before rendering it", () => {
    const doc = spec();
    doc.site.audiences[0].name = "<img src=x onerror=alert(1)>";
    doc.site.audiences[0].needs = ["<script>alert(2)</script>"];
    const html = renderJourneyViewer(ctx(doc));
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<script>alert(2)");
    expect(html).toContain("&lt;img");
  });
});
