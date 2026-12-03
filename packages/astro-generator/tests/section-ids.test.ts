/**
 * A click in the live preview must be traceable to the spec section it came from. That needs the section's id
 * in every generated block, and the dispatcher to put it on the rendered element.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseSiteSpec } from "../../../src/canonical/serializer.js";
import { REFERENCE_PROJECT_SPEC } from "../../../src/cli/reference-project.js";
import { generateAstroSite } from "../src/index.js";

let out: string;
let spec: any;

beforeAll(async () => {
  out = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-secids-"));
  spec = parseSiteSpec(fs.readFileSync(REFERENCE_PROJECT_SPEC, "utf8"));
  await generateAstroSite(spec, { outDir: out, mode: "sync" });
});
afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

const pageFile = (pagePath: string): string => (pagePath === "/" ? "src/pages/index.astro" : `src/pages${pagePath}.astro`);

describe("section ids in generated pages", () => {
  it("puts every spec section's id into its page's block list, in order", () => {
    for (const page of spec.pages) {
      const source = fs.readFileSync(path.join(out, pageFile(page.path)), "utf8");
      const ids = [...source.matchAll(/"sectionId": "([^"]+)"/g)].map((m) => m[1]);
      expect(ids, page.id).toEqual(page.sections.map((s: any) => s.id));
    }
  });

  it("has the dispatcher mark each rendered block with that id, falling back to the index only without one", () => {
    const dispatcher = fs.readFileSync(path.join(out, "src/components/registry/BlockDispatcher.astro"), "utf8");
    expect(dispatcher).toContain("data-block-id={block.sectionId || block.id || idx}");
  });
});
