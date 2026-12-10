import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseSiteSpec } from "../../src/canonical/serializer.js";
import { deriveTraceability } from "../../src/blueprint/traceability.js";

type Doc = Record<string, any>;
const EXAMPLE = path.resolve(process.cwd(), "tests/fixtures/golden-veridian-peak.sitespec.yaml");

function load(): Doc {
  const doc = structuredClone(parseSiteSpec(fs.readFileSync(EXAMPLE, "utf8"))) as Doc;
  // The example now ships its own research and page mappings; start clean so this
  // fixture's overlay below is the only source of blueprint data.
  delete doc.research;
  delete doc.urlMigration;
  doc.pages.forEach((p: Doc) => {
    for (const k of ["purpose", "rationale", "audienceIds", "goalIds", "evidenceIds"]) delete p[k];
  });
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

describe("deriveTraceability", () => {
  it("maps audiences, pages, goals and evidence for the Veridian example", () => {
    const t = deriveTraceability(load());
    expect(t.inUse).toBe(true);
    expect(t.audiences.map((a) => a.id)).toEqual(["industrial-executives", "facility-directors"]);
    expect(t.pages).toHaveLength(8);
    expect(t.gaps).toEqual({
      pagesWithoutAudience: [],
      unservedAudiences: [],
      goalsWithoutSupport: [],
      uncitedFindings: []
    });
    expect(t.evidence).toEqual({ findingCount: 4, citedFindingCount: 4, pagesCitingEvidence: 6, pageCount: 8 });
  });

  it("includes a goal's own target page among its supporting pages", () => {
    const t = deriveTraceability(load());
    const primary = t.goals.find((g) => g.id === "primary-consultation-booking")!;
    expect(primary.supportingPageIds).toContain("page-contact");
    const secondary = t.goals.find((g) => g.id === "case-study-validation")!;
    expect(secondary.supportingPageIds).toEqual(expect.arrayContaining(["page-case-studies-index", "page-case-study-detail"]));
  });

  it("orders pages by first appearance in navigation, then spec order", () => {
    const doc = load();
    const firstNavPage = doc.navigation[0].items.find((i: Doc) => i.pageId).pageId;
    expect(deriveTraceability(doc).pages[0].id).toBe(firstNavPage);
  });

  it("attaches findings to the audience they concern", () => {
    const t = deriveTraceability(load());
    const execs = t.audiences.find((a) => a.id === "industrial-executives")!;
    expect(execs.findings.map((f) => f.id)).toEqual(["finding-roi-first"]);
  });

  it("reports gaps once mapping is in use", () => {
    const doc = load();
    doc.pages.forEach((p: Doc) => {
      p.audienceIds = (p.audienceIds ?? []).filter((a: string) => a !== "facility-directors");
    });
    delete doc.pages.find((p: Doc) => p.id === "page-about").audienceIds;
    doc.pages.forEach((p: Doc) => {
      p.evidenceIds = (p.evidenceIds ?? []).filter((e: string) => e !== "finding-legacy-urls");
    });
    const t = deriveTraceability(doc);
    expect(t.gaps.unservedAudiences).toEqual(["facility-directors"]);
    // page-service-detail served only facility-directors, so it is orphaned too
    expect([...t.gaps.pagesWithoutAudience].sort()).toEqual(["page-about", "page-service-detail"]);
    expect(t.gaps.uncitedFindings).toEqual(["finding-legacy-urls"]);
  });

  it("flags a goal that no page supports", () => {
    const doc = load();
    doc.site.goals.push({ id: "orphan-goal", name: "Orphan", priority: "secondary", targetPageId: "page-gone" });
    expect(deriveTraceability(doc).gaps.goalsWithoutSupport).toEqual(["orphan-goal"]);
  });

  it("is not in use, and reports no audience gaps, for a spec without mappings", () => {
    const doc = load();
    doc.pages.forEach((p: Doc) => {
      delete p.audienceIds;
      delete p.goalIds;
      delete p.evidenceIds;
    });
    const t = deriveTraceability(doc);
    expect(t.inUse).toBe(false);
    expect(t.gaps.pagesWithoutAudience).toEqual([]);
    expect(t.gaps.unservedAudiences).toEqual([]);
  });

  it("never throws on malformed input", () => {
    for (const bad of [undefined, null, 42, "text", [], { pages: "x" }, { pages: [null, 7, {}], site: { audiences: [{}], goals: "no" }, navigation: [{ items: "x" }] }]) {
      expect(() => deriveTraceability(bad)).not.toThrow();
      expect(deriveTraceability(bad).inUse).toBe(false);
    }
  });
});
