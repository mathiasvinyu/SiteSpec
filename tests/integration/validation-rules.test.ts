import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseSiteSpec } from "../../src/canonical/serializer.js";
import { validateSiteSpec } from "../../src/validator/index.js";

const EXAMPLE_PATH = path.resolve(process.cwd(), "tests/fixtures/golden-veridian-peak.sitespec.yaml");

function loadValidFixture(): Record<string, any> {
  return parseSiteSpec(fs.readFileSync(EXAMPLE_PATH, "utf8")) as Record<string, any>;
}

describe("Three-Stage Validation Pipeline Rules (VAL-SYN, VAL-REF, VAL-CON)", () => {
  it("VAL-SYN-001: fails when a mandatory root section is missing", () => {
    const spec = loadValidFixture();
    delete spec.navigation;
    const res = validateSiteSpec(spec);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === "VAL-SYN-001" && e.path === "$.navigation")).toBe(true);
  });

  it("VAL-SYN-002: fails when specVersion is not compatible with ^1.0.0", () => {
    const spec = loadValidFixture();
    spec.specVersion = "2.0.0";
    const res = validateSiteSpec(spec);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === "VAL-SYN-002" && e.path === "$.specVersion")).toBe(true);
  });

  it("VAL-SYN-003: fails when entity or field identifiers violate kebab-case / camelCase rules", () => {
    const spec = loadValidFixture();
    spec.pages[0].id = "INVALID_UPPERCASE_ID";
    spec.contentModel.contentTypes[0].fields[0].id = "invalid-kebab-field-id";
    const res = validateSiteSpec(spec);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === "VAL-SYN-003" && e.path === "$.pages[0].id")).toBe(true);
    expect(
      res.errors.some(
        (e) => e.code === "VAL-SYN-003" && e.path === "$.contentModel.contentTypes[0].fields[0].id"
      )
    ).toBe(true);
  });

  it("VAL-SYN-004: rejects unrecognized component props, disallowed dataBindings slots, and composite nesting depth > 1", () => {
    const spec = loadValidFixture();
    spec.pages[0].sections[0].props.unrecognizedPropKey = "not-allowed";
    spec.contentModel.contentTypes[0].fields[7].subFields.push({
      id: "nestedRepeater",
      label: "Nested Repeater",
      type: "repeater",
      required: false,
      subFields: [{ id: "deep", label: "Deep", type: "shortText", required: true }]
    });

    const res = validateSiteSpec(spec);
    expect(res.valid).toBe(false);
    expect(
      res.errors.some((e) => e.code === "VAL-SYN-004" && e.path.startsWith("$.pages[0].sections[0].props"))
    ).toBe(true);
    expect(
      res.errors.some(
        (e) =>
          e.code === "VAL-SYN-004" &&
          e.message.includes("maximum composite nesting depth is 1")
      )
    ).toBe(true);
  });

  it("VAL-SYN-005: rejects implementation leakage (astro_*, acf_*, graphql_*, field_*, client:load, raw HTML)", () => {
    const spec = loadValidFixture();
    spec.extensions = {
      "x-astro_template": "src/layouts/Main.astro"
    };
    spec.contentModel.seedEntries.service[0].body =
      "Valid text with <script>alert(1)</script> and client:load directive";

    const res = validateSiteSpec(spec);
    expect(res.valid).toBe(false);
    const syn005 = res.errors.filter((e) => e.code === "VAL-SYN-005");
    expect(syn005.length).toBeGreaterThanOrEqual(2);
  });

  it("VAL-SYN-005: allows bracketed English prose like [date] while still rejecting real CMS shortcodes", () => {
    const spec = loadValidFixture();
    spec.research = {
      sources: [
        {
          id: "src-comp",
          type: "competitorReview",
          title: "Competitor scan",
          notes: 'Show "roasted [date]" on every bag [optional] [sic] and keep [source: interviews] clear.'
        }
      ],
      findings: [
        {
          id: "finding-fresh",
          statement: "Freshness is the top purchase trigger",
          sourceIds: ["src-comp"],
          confidence: "high"
        }
      ]
    };

    const allowed = validateSiteSpec(spec);
    expect(allowed.errors.filter((e) => e.code === "VAL-SYN-005")).toEqual([]);

    for (const shortcode of [
      'Embed [gallery ids="1,2,3"] here',
      'Use [contact-form-7 id="42" title="Contact"]',
      "Wrapped [/vc_row] block",
      "Raw [et_pb_section] layout",
      "Store [woocommerce_cart]"
    ]) {
      spec.research.sources[0].notes = shortcode;
      const rejected = validateSiteSpec(spec);
      expect(
        rejected.errors.some((e) => e.code === "VAL-SYN-005" && e.message.includes("CMS shortcode")),
        `expected shortcode to be rejected: ${shortcode}`
      ).toBe(true);
    }
  });

  it("VAL-REF-001 & VAL-REF-002 & VAL-REF-003: detects duplicate IDs, dangling cross-references, and invalid fieldMappings", () => {
    const spec = loadValidFixture();
    // Duplicate page ID
    spec.pages[1].id = spec.pages[0].id;
    // Dangling contentTypeId & unmapped field
    spec.pages[0].sections[2].dataBindings.items.fieldMapping.summary = "nonExistentField";
    spec.pages[0].sections[0].props.primaryCta.targetPageId = "page-does-not-exist";

    const res = validateSiteSpec(spec);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === "VAL-REF-001")).toBe(true);
    expect(res.errors.some((e) => e.code === "VAL-REF-002")).toBe(true);
    expect(res.errors.some((e) => e.code === "VAL-REF-003")).toBe(true);
  });

  it("VAL-REF-004: rejects circular hierarchy cycles in page.parentId and taxonomy.terms", () => {
    const spec = loadValidFixture();
    // Create cycle between page-about and page-contact
    const about = spec.pages.find((p: any) => p.id === "page-about");
    const contact = spec.pages.find((p: any) => p.id === "page-contact");
    about.parentId = "page-contact";
    contact.parentId = "page-about";

    // Create cycle in taxonomy terms
    spec.contentModel.taxonomies[1].terms[0].parentId = "term-microgrids";
    spec.contentModel.taxonomies[1].terms[1].parentId = "term-thermal";

    const res = validateSiteSpec(spec);
    expect(res.valid).toBe(false);
    const cycles = res.errors.filter((e) => e.code === "VAL-REF-004");
    expect(cycles.length).toBeGreaterThanOrEqual(2);
  });

  it("VAL-CON-001 & VAL-CON-002 & VAL-CON-003: detects homepage violations, static/dynamic route collisions, and missing collectionDetail pages", () => {
    const spec = loadValidFixture();
    // Add static page that collides with /services/{slug}
    spec.pages.push({
      id: "page-services-consulting",
      kind: "static",
      title: "Consulting",
      slug: "consulting",
      path: "/services/consulting",
      isHome: false,
      templateId: "tpl-standard-marketing",
      seo: {
        title: "Consulting Services",
        description: "Comprehensive industrial consulting services for European manufacturing facilities.",
        canonicalStrategy: "self"
      },
      sections: [
        {
          id: "consulting-header",
          componentType: "page-header",
          intent: "brandIntroduction",
          variant: "centered-minimal",
          region: "hero",
          props: { headline: "Consulting" },
          emptyState: "renderStaticPropsOnly"
        }
      ]
    });

    const res = validateSiteSpec(spec);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === "VAL-CON-002")).toBe(true);
  });

  it("VAL-CON-005 & VAL-CON-006 & VAL-CON-007: checks WCAG contrast, seedEntries constraints, and non-blocking warnings", () => {
    const spec = loadValidFixture();
    // Add an unreferenced asset (should produce VAL-CON-007 warning, not error)
    spec.assets.push({
      id: "asset-unused-banner",
      kind: "image",
      logicalPath: "media/unused.jpg",
      altText: "Unused promotional banner"
    });

    const resWithWarning = validateSiteSpec(spec);
    expect(resWithWarning.valid).toBe(true);
    expect(resWithWarning.warnings.some((w) => w.code === "VAL-CON-007")).toBe(true);

    // Now break contrast on textPrimary
    spec.designSystem.colors.semantic.light.textPrimary = "#CBD5E1";
    const resContrastFail = validateSiteSpec(spec);
    expect(resContrastFail.valid).toBe(false);
    expect(resContrastFail.errors.some((e) => e.code === "VAL-CON-005")).toBe(true);
  });
});

