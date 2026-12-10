import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { validateSiteSpec } from "../../src/validator/index.js";
import {
  SECTION_CATALOG,
  buildSectionInstance,
  getAvailableSectionCatalog,
  getRepeatableListSpecs,
  resolveDefaultTargetPageId,
  uniqueKebabId
} from "../../src/studio/section-catalog.js";

function loadStarterSpec(): Record<string, any> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-catalog-"));
  try {
    initializeSiteSpec({ name: "Catalog Test Co", outDir: dir });
    return YAML.parse(fs.readFileSync(path.join(dir, "sitespec.yaml"), "utf8"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe("canonical section catalog", () => {
  it("builds a strictly schema-valid section for every catalog type on a starter spec", () => {
    const base = loadStarterSpec();
    const available = getAvailableSectionCatalog(base);
    expect(available.length).toBe(SECTION_CATALOG.length);

    for (const entry of SECTION_CATALOG) {
      const spec = structuredClone(base);
      const home = spec.pages[0];
      const allowedRegions = new Set<string>(spec.pageTemplates[0].regions.map((r: any) => r.id));
      const section = buildSectionInstance(entry.type, {
        pageSlug: home.slug,
        existingSectionIds: home.sections.map((s: any) => s.id),
        targetPageId: resolveDefaultTargetPageId(spec, home.id),
        firstFormId: spec.forms[0].id,
        allowedRegions
      });
      home.sections.push(section);

      const validation = validateSiteSpec(spec);
      expect(validation.errors, `${entry.type} errors: ${JSON.stringify(validation.errors)}`).toEqual([]);

      // Also verify every repeatable list template produces a valid spec when appended
      const repeatables = getRepeatableListSpecs(
        entry.type,
        (section.props ?? {}) as Record<string, any>,
        resolveDefaultTargetPageId(spec, home.id)
      );
      for (const list of repeatables) {
        const cloned = structuredClone(spec);
        const sec = cloned.pages[0].sections.at(-1);
        const propKey = String(list.path[1]);
        sec.props[propKey].push(structuredClone(list.itemTemplate));
        const afterAppend = validateSiteSpec(cloned);
        expect(afterAppend.errors, `${entry.type} append ${propKey}: ${JSON.stringify(afterAppend.errors)}`).toEqual([]);
      }
    }
  });

  it("hides form-section when the spec defines no forms", () => {
    const spec = loadStarterSpec();
    delete spec.forms;
    const available = getAvailableSectionCatalog(spec);
    expect(available.some((c) => c.type === "form-section")).toBe(false);
  });

  it("generates unique kebab IDs without colliding with existing IDs", () => {
    expect(uniqueKebabId("sec-home-feature-grid", ["sec-home-feature-grid"])).toBe("sec-home-feature-grid-2");
    expect(uniqueKebabId("sec-home-feature-grid", ["sec-home-feature-grid", "sec-home-feature-grid-2"])).toBe("sec-home-feature-grid-3");
  });
});
