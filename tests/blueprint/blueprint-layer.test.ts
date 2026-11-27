import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { computeContentHash } from "../../src/canonical/hash.js";
import { parseSiteSpec } from "../../src/canonical/serializer.js";
import { PageSchema } from "../../src/schema/pages-navigation.js";
import { ResearchSchema, UrlMigrationSchema } from "../../src/schema/blueprint.js";
import { validateSiteSpec } from "../../src/validator/index.js";

const EXAMPLE = path.resolve(process.cwd(), "examples/veridian-peak-advisory.sitespec.yaml");
const CONTRACT = path.resolve(process.cwd(), "specs/001-define-sitespec-v1/contracts/sitespec.schema.json");

type Doc = Record<string, any>;
const load = (): Doc => structuredClone(parseSiteSpec(fs.readFileSync(EXAMPLE, "utf8"))) as Doc;
/** Recompute the stored hash so only the rule under test can fail. */
const rehash = (doc: Doc): Doc => {
  doc.metadata.contentHash = computeContentHash(doc);
  return doc;
};
const run = (doc: Doc) => validateSiteSpec(rehash(doc) as any, { verifyContentHash: true });
const codes = (items: Array<{ code: string }>) => items.map((i) => i.code);

describe("Blueprint layer: research, traceability and URL migration", () => {
  it("validates the Veridian example with zero errors and zero warnings", () => {
    const result = run(load());
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.valid).toBe(true);
  });

  describe("referential errors", () => {
    it("rejects a page that references an unknown audience, goal or finding", () => {
      const doc = load();
      doc.pages[0].audienceIds = ["nobody"];
      doc.pages[0].goalIds = ["no-goal"];
      doc.pages[0].evidenceIds = ["no-finding"];
      const errs = run(doc).errors.filter((e) => e.code === "VAL-REF-002");
      expect(errs.map((e) => e.path)).toEqual(
        expect.arrayContaining([
          "$.pages[0].audienceIds[0]",
          "$.pages[0].goalIds[0]",
          "$.pages[0].evidenceIds[0]"
        ])
      );
    });

    it("rejects evidence citations when the spec has no research section", () => {
      const doc = load();
      delete doc.research;
      const errs = run(doc).errors;
      expect(errs.some((e) => e.code === "VAL-REF-002" && e.message.includes("no research section"))).toBe(true);
    });

    it("rejects findings that cite unknown sources or audiences, and duplicate ids", () => {
      const doc = load();
      doc.research.findings[0].sourceIds = ["src-missing"];
      doc.research.findings[0].audienceIds = ["ghost"];
      doc.research.sources.push({ ...doc.research.sources[0] });
      const result = run(doc);
      expect(result.errors.map((e) => e.path)).toEqual(
        expect.arrayContaining([
          "$.research.findings[0].sourceIds[0]",
          "$.research.findings[0].audienceIds[0]"
        ])
      );
      expect(codes(result.errors)).toContain("VAL-REF-001");
    });

    it("requires a target for redirect and merge, and a real target page", () => {
      const doc = load();
      delete doc.urlMigration.urlMap[0].targetPageId; // redirect without target
      doc.urlMigration.urlMap[1].targetPageId = "page-nope"; // unknown page
      const errs = run(doc).errors.filter((e) => e.code === "VAL-REF-002");
      expect(errs.map((e) => e.path)).toEqual(
        expect.arrayContaining([
          "$.urlMigration.urlMap[0].targetPageId",
          "$.urlMigration.urlMap[1].targetPageId"
        ])
      );
    });

    it("flags a legacy path mapped twice, ignoring case and trailing slash", () => {
      const doc = load();
      doc.urlMigration.urlMap.push({ id: "legacy-dup", legacyPath: "/Capabilities/", action: "retire" });
      const errs = run(doc).errors;
      expect(errs.some((e) => e.code === "VAL-REF-001" && e.path.endsWith(".legacyPath"))).toBe(true);
    });

    it("allows retire without a target", () => {
      const result = run(load());
      expect(result.errors.filter((e) => e.path.includes("legacy-news"))).toEqual([]);
    });
  });

  describe("traceability warnings (opt-in)", () => {
    it("warns about a page that serves no audience once mapping is in use", () => {
      const doc = load();
      delete doc.pages.find((p: Doc) => p.id === "page-about").audienceIds;
      const warn = run(doc).warnings.filter((w) => w.code === "VAL-CON-008");
      expect(warn).toHaveLength(1);
      expect(warn[0].message).toContain("page-about");
    });

    it("warns about an audience that no page serves", () => {
      const doc = load();
      doc.pages.forEach((p: Doc) => {
        p.audienceIds = (p.audienceIds ?? []).filter((a: string) => a !== "facility-directors");
      });
      const warn = run(doc).warnings.filter((w) => w.code === "VAL-CON-009");
      expect(warn.map((w) => w.message).join(" ")).toContain("facility-directors");
    });

    it("warns about a finding that informs no page", () => {
      const doc = load();
      doc.pages.forEach((p: Doc) => {
        p.evidenceIds = (p.evidenceIds ?? []).filter((e: string) => e !== "finding-legacy-urls");
      });
      const warn = run(doc).warnings.filter((w) => w.code === "VAL-CON-011");
      expect(warn.map((w) => w.message).join(" ")).toContain("finding-legacy-urls");
    });

    it("warns when a legacy path is still served by a live page", () => {
      const doc = load();
      doc.urlMigration.urlMap.push({ id: "legacy-about", legacyPath: "/about", action: "redirect", targetPageId: "page-home" });
      expect(codes(run(doc).warnings)).toContain("VAL-CON-010");
    });

    it("stays silent for legacy specs that use none of the new fields", () => {
      const doc = load();
      delete doc.research;
      delete doc.urlMigration;
      doc.pages.forEach((p: Doc) => {
        for (const k of ["purpose", "rationale", "audienceIds", "goalIds", "evidenceIds"]) delete p[k];
      });
      const result = run(doc);
      expect(result.errors).toEqual([]);
      expect(result.warnings.filter((w) => /^VAL-CON-0(08|09|10|11)$/.test(w.code))).toEqual([]);
    });
  });

  describe("integrity", () => {
    it("includes research and URL migration in the canonical content hash", () => {
      const base = load();
      const a = computeContentHash(base);
      const editedFinding = load();
      editedFinding.research.findings[0].statement = "A different conclusion.";
      const editedMap = load();
      editedMap.urlMigration.urlMap[0].legacyPath = "/capabilities-old";
      expect(computeContentHash(editedFinding)).not.toBe(a);
      expect(computeContentHash(editedMap)).not.toBe(a);
    });

    it("rejects malformed values at the schema stage", () => {
      const doc = load();
      doc.research.sources[0].date = "08/09/2026";
      doc.research.findings[0].confidence = "certain";
      doc.urlMigration.urlMap[0].action = "delete";
      doc.urlMigration.urlMap[1].legacyPath = "no-leading-slash";
      const result = validateSiteSpec(doc as any);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.code.startsWith("VAL-SYN"))).toBe(true);
    });
  });

  describe("JSON contract stays aligned with the zod schema", () => {
    const contract = JSON.parse(fs.readFileSync(CONTRACT, "utf8"));
    const keys = (o: Record<string, unknown>) => Object.keys(o).sort();

    it("lists the same Page properties as PageSchema", () => {
      expect(keys(contract.$defs.Page.properties)).toEqual(keys(PageSchema.shape));
    });

    it("lists the same research and URL migration properties", () => {
      expect(keys(contract.$defs.Research.properties)).toEqual(keys(ResearchSchema.shape));
      expect(keys(contract.$defs.UrlMigration.properties)).toEqual(keys(UrlMigrationSchema.shape));
      expect(contract.properties.research).toEqual({ $ref: "#/$defs/Research" });
      expect(contract.properties.urlMigration).toEqual({ $ref: "#/$defs/UrlMigration" });
    });
  });
});
