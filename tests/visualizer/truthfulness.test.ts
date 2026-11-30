/**
 * Every visualizer tab must show what the specification says, and nothing else.
 *
 * A "probe" spec is filled with values nothing could mistake for a default. Each tab has to show those values,
 * must never show a known fabricated sample string, and must say so when the spec defines nothing. This catches
 * the whole class of bug (a viewer that reads the wrong field and quietly shows made-up data), not just the
 * instances found so far.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { REFERENCE_PROJECT_SPEC } from "../../src/cli/reference-project.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { evaluateGenerationGate } from "../../src/cli/generation-gate.js";
import { createVisualizationContext } from "../../packages/blueprint-visualizer/src/loader.js";
import { renderGovernanceDashboard } from "../../packages/blueprint-visualizer/src/index.js";
import {
  renderSitemapViewer,
  renderNavigationViewer,
  renderJourneyViewer,
  renderContentEntityExplorer,
  renderDesignSystemViewer,
  renderSiteSpecViewer,
  renderLineageViewer
} from "../../packages/sitespec-explorer/src/index.js";

type Doc = Record<string, any>;

const TABS: Record<string, (ctx: any) => string> = {
  sitemap: renderSitemapViewer,
  navigation: renderNavigationViewer,
  "user-journeys": renderJourneyViewer,
  "content-model": renderContentEntityExplorer,
  "design-tokens": renderDesignSystemViewer,
  sitespec: renderSiteSpecViewer,
  traceability: renderLineageViewer,
  governance: renderGovernanceDashboard
};

/** Strings that only ever came from sample data baked into viewers. None may appear for the probe spec. */
const FABRICATED = [
  "Veridian",
  "AdvisoryService",
  "Establish Brand Presence",
  "hero-section",
  "Strategic Financial",
  "Advisory Practices",
  "Empowering leaders",
  "Cinzel",
  "#0A2540",
  "#635BFF",
  "#00D4B2",
  "Team Member",
  "Standard Page",
  "Full-bleed background",
  "Professional",
  "Authoritative",
  "100% Traceability Coverage"
];

const visibleText = (html: string): string =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ");

let tmp: string;
const write = (name: string, doc: Doc): string => {
  const file = path.join(tmp, name);
  fs.writeFileSync(file, YAML.stringify(doc, { lineWidth: 100 }));
  return file;
};
const render = (file: string): Record<string, string> => {
  const ctx = createVisualizationContext(file);
  return Object.fromEntries(Object.entries(TABS).map(([tab, fn]) => [tab, visibleText(fn(ctx))]));
};
const reference = (): Doc => YAML.parse(fs.readFileSync(REFERENCE_PROJECT_SPEC, "utf8"));

/** The reference project with every visible value replaced by something unmistakable. */
function probeSpec(): Doc {
  const d = reference();
  d.site.audiences = [{ id: "quokka-keepers", name: "Quokka Keepers", needs: ["Feeding schedules"] }];
  d.site.goals = [{ id: "befriend", name: "Befriend the quokkas", priority: "primary", targetPageId: "page-contact" }];
  d.research.sources = [{ id: "src-field", type: "interview", title: "Quokka Island Field Notes", date: "2026-09-01" }];
  d.research.findings = [{ id: "finding-mornings", statement: "Quokkas prefer morning visits", sourceIds: ["src-field"], confidence: "high", audienceIds: ["quokka-keepers"] }];
  for (const p of d.pages) {
    p.audienceIds = ["quokka-keepers"];
    p.goalIds = ["befriend"];
    p.evidenceIds = ["finding-mornings"];
  }
  d.pages[0].title = "Quokka Home";
  d.navigation = [
    { id: "nav-zan", name: "Zanzibar Menu", placement: "primaryHeader", items: [
      { id: "nav-zan-1", label: "Zanzibar Link", targetType: "page", pageId: "page-contact" },
      { id: "nav-zan-grp", label: "Zanzibar Group", targetType: "group", children: [{ id: "nav-zan-2", label: "Nested Quokka Link", targetType: "page", pageId: "page-about" }] }
    ] }
  ];
  d.designSystem.brand.personality = ["zebra-calm", "quokka-bold"];
  d.designSystem.colors.palette = { plainswatch: "#fedcba", quasar: { "100": "#123abc", "900": "#0a1b2c" } };
  d.designSystem.typography.fontFamilies = {
    heading: { name: "Zorblax Sans", fallbackStack: "sans-serif", source: "webFont", weights: [700] },
    body: { name: "Quillon Text", fallbackStack: "serif", source: "webFont", weights: [400] }
  };
  d.designSystem.typography.scale = { display: { fontSize: "4.2rem", lineHeight: "1.05", letterSpacing: "-0.02em", fontWeight: 800 } };
  d.designSystem.spacing.tokens = { gizmo: "3.3rem", doodad: "0.4rem" };
  d.contentModel.contentTypes = [
    { id: "gadget-widget", name: "Gadget Widget", pluralName: "Gadget Widgets", kind: "collection", routeable: false, identifierField: "sprocket",
      publishingPolicy: { supportsDrafts: true, defaultSort: { field: "sprocket", direction: "asc" } },
      fields: [{ id: "sprocket", label: "Sprocket Count", type: "shortText", required: true }] },
    { id: "doohickey", name: "Doohickey", pluralName: "Doohickeys", kind: "collection", routeable: false, identifierField: "label",
      publishingPolicy: { supportsDrafts: true, defaultSort: { field: "label", direction: "asc" } },
      fields: [{ id: "label", label: "Label", type: "shortText", required: true }] }
  ];
  d.contentModel.relationships = [{ id: "rel-gd", sourceContentTypeId: "gadget-widget", targetContentTypeId: "doohickey", cardinality: "manyToOne", required: false, onDelete: "restrict" }];
  d.contentModel.taxonomies = [{ id: "flavour", name: "Flavour Profile", pluralName: "Flavour Profiles", hierarchical: false, applicableContentTypes: ["gadget-widget"], selectionCardinality: "single", terms: [{ id: "t1", slug: "sweet", label: "Sweet" }] }];
  d.contentModel.seedEntries = {};
  return d;
}

/** A spec that parses as a SiteSpec but defines almost nothing. */
const emptySpec = (): Doc => ({
  specVersion: "1.0.0",
  metadata: { id: "empty", status: "draft" },
  site: { id: "empty", name: "Empty", audiences: [], goals: [] },
  business: {},
  designSystem: {},
  contentModel: {},
  pages: [{ id: "page-only", title: "Only Page", path: "/only", sections: [] }],
  navigation: []
});

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-truth-"));
});
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe("visualizer tabs show the values in the specification", () => {
  let tabs: Record<string, string>;
  beforeAll(() => {
    tabs = render(write("probe.yaml", probeSpec()));
  });

  it("sitemap lists the real page titles", () => {
    expect(tabs.sitemap).toContain("Quokka Home");
    expect(tabs.sitemap).toContain("/contact");
  });

  it("navigation shows each menu, nested items, and the real route behind every page link", () => {
    expect(tabs.navigation).toContain("Zanzibar Menu");
    expect(tabs.navigation).toContain("Zanzibar Link");
    expect(tabs.navigation).toContain("Nested Quokka Link");
    expect(tabs.navigation).toContain("/contact");
    expect(tabs.navigation).toContain("/about");
    expect(tabs.navigation).not.toContain("No primary navigation defined");
  });

  it("user journeys show the declared audience and goal", () => {
    expect(tabs["user-journeys"]).toContain("Quokka Keepers");
    expect(tabs["user-journeys"]).toContain("Befriend the quokkas");
  });

  it("content model shows the real content types, relationships and taxonomies", () => {
    expect(tabs["content-model"]).toContain("Gadget Widget");
    expect(tabs["content-model"]).toContain("Doohickey");
    expect(tabs["content-model"]).toContain("2 Entities");
    expect(tabs["content-model"]).toContain("1 Relation");
    expect(tabs["content-model"]).toContain("1 Taxonomy");
    expect(tabs["content-model"]).toContain("Flavour Profiles");
  });

  it("design tokens show the real personality, palette, fonts, scale, spacing and components", () => {
    const t = tabs["design-tokens"];
    expect(t).toContain("zebra-calm");
    expect(t).toContain("quokka-bold");
    expect(t).toContain("#123abc");
    expect(t).toContain("quasar");
    expect(t).toContain("#fedcba");
    expect(t).toContain("Zorblax Sans");
    expect(t).toContain("Quillon Text");
    expect(t).toContain("4.2rem");
    expect(t).toContain("gizmo");
    expect(t).toContain("3.3rem");
    expect(t).toContain("hero-banner");
    expect(t).not.toContain("[object Object]");
  });

  it("lineage traces each page to its audience, goal, finding and source", () => {
    const t = tabs.traceability;
    expect(t).toContain("Quokka Keepers");
    expect(t).toContain("Befriend the quokkas");
    expect(t).toContain("Quokkas prefer morning visits");
    expect(t).toContain("Quokka Island Field Notes");
  });

  it("never shows a fabricated sample string on any tab", () => {
    for (const [tab, html] of Object.entries(tabs)) {
      for (const sample of FABRICATED) {
        expect(html, `${tab} shows the sample value "${sample}"`).not.toContain(sample);
      }
    }
  });
});

describe("visualizer tabs say so when the specification defines nothing", () => {
  let tabs: Record<string, string>;
  beforeAll(() => {
    tabs = render(write("empty.yaml", emptySpec()));
  });

  it("shows empty states and no sample data", () => {
    for (const [tab, html] of Object.entries(tabs)) {
      for (const sample of FABRICATED) {
        expect(html, `${tab} shows the sample value "${sample}"`).not.toContain(sample);
      }
    }
    expect(tabs.navigation).toContain("No navigation defined");
    expect(tabs["content-model"]).toContain("No content types are defined");
    expect(tabs["content-model"]).toContain("0 Entities");
    expect(tabs["design-tokens"]).toContain("No brand personality defined");
    expect(tabs["design-tokens"]).toContain("No color palette defined");
    expect(tabs["design-tokens"]).toContain("No typography defined");
    expect(tabs["design-tokens"]).toContain("No spacing tokens defined");
    expect(tabs["design-tokens"]).toContain("No page sections defined");
    expect(tabs.traceability).toContain("not in use yet");
  });
});

describe("governance and lineage report the real state", () => {
  it("an unfinished starter is not shown as complete or ready", () => {
    const raw = initializeSiteSpec({ name: "Truth Co", outDir: path.join(tmp, "starter") }).content;
    const file = path.join(tmp, "starter", "sitespec.yaml");
    const ctx: any = createVisualizationContext(file);
    const report = ctx.validationReport;
    expect(report.blueprintStatus).toBe("draft");
    expect(report.readyForGeneration).toBe(false);
    for (const facet of ["businessProfile", "architecture", "contentModel"] as const) {
      expect(report.completeness[facet].complete, facet).toBe(false);
      expect(report.completeness[facet].score, facet).toBeLessThan(100);
    }
    expect(report.completeness.siteSpec.complete).toBe(false);

    const failing = report.gateChecks.filter((c: any) => !c.pass).map((c: any) => c.id);
    expect(failing).toEqual(["approval", "placeholders"]);

    // The visualizer and the CLI gate must count the same placeholders.
    const gate = evaluateGenerationGate(raw);
    const placeholders = report.gateChecks.find((c: any) => c.id === "placeholders").detail;
    expect(placeholders).toBe(`${gate.todoPaths.length} remaining`);

    const html = visibleText(renderGovernanceDashboard(ctx));
    expect(html).toContain("rules do not hold yet");
    expect(html).not.toContain("GENERATION READY");
  });

  it("the finished reference project passes every gate rule and every facet", () => {
    const ctx: any = createVisualizationContext(REFERENCE_PROJECT_SPEC);
    const report = ctx.validationReport;
    expect(report.readyForGeneration).toBe(true);
    expect(report.gateChecks.every((c: any) => c.pass)).toBe(true);
    for (const facet of Object.values<any>(report.completeness)) {
      expect(facet.complete).toBe(true);
      expect(facet.score).toBe(100);
    }
    const lineage = visibleText(renderLineageViewer(ctx));
    expect(lineage).toContain("No gaps");
    expect(lineage).toContain("Facility directors request a site survey");
    expect(lineage).toContain("Most enquiries begin as a request to survey one site");
    expect(lineage).not.toContain("gap to close");
  });

  it("an edit after sign-off turns the hash rule red", () => {
    const edited = reference();
    edited.site.tagline = "Changed after the hash was stamped";
    const ctx: any = createVisualizationContext(write("tampered.yaml", edited));
    const hash = ctx.validationReport.gateChecks.find((c: any) => c.id === "hash");
    expect(hash.pass).toBe(false);
    expect(hash.detail).toMatch(/Edited since/);
    expect(ctx.validationReport.readyForGeneration).toBe(false);
  });

  it("lineage names the gaps when an audience is unserved and a finding is uncited", () => {
    const d = reference();
    d.site.audiences.push({ id: "ghost-audience", name: "Ghost Audience", needs: ["Nothing"] });
    d.research.findings.push({ id: "finding-ghost", statement: "Nobody cites this", sourceIds: [d.research.sources[0].id], confidence: "low" });
    const lineage = visibleText(renderLineageViewer(createVisualizationContext(write("gaps.yaml", d)) as any));
    expect(lineage).toContain("2 gaps to close");
    expect(lineage).toContain("Ghost Audience");
    expect(lineage).toContain("finding-ghost");
  });
});
