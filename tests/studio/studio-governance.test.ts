/**
 * Governance invariants enforced for new projects and Studio colour utilities:
 *  - Every new blank starter begins as an unapproved draft refused by the production gate until completed & signed off.
 *  - Retired pre-made industry template names are refused with a clear migration error.
 *  - Brand foreground text automatically stays WCAG-readable on dark and light colours.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { initializeSiteSpec, RETIRED_TEMPLATES } from "../../src/cli/init-command.js";
import { evaluateGenerationGate } from "../../src/cli/generation-gate.js";
import { readableTextOn } from "../../src/studio/readable-text.js";

let tmp: string;

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-studio-gov-"));
});

afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe("blank starter governance", () => {
  it("starts as a valid draft with no approval, refused by production gate until signed off", () => {
    const dir = path.join(tmp, "blank-starter");
    const { content } = initializeSiteSpec({ name: "Fresh Co", outDir: dir });
    const parsed = YAML.parse(content);

    expect(parsed.metadata.status).toBe("draft");
    expect(parsed.metadata.approval).toBeUndefined();

    const prodGate = evaluateGenerationGate(content, { draft: false });
    expect(prodGate.ok).toBe(false);
    expect(prodGate.blockers.join(" ")).toMatch(/not approved/);

    const draftGate = evaluateGenerationGate(content, { draft: true });
    expect(draftGate.ok).toBe(true);
    expect(draftGate.blockers).toEqual([]);
  });

  it("refuses every retired pre-made industry template name with a clear migration error", () => {
    for (const retired of RETIRED_TEMPLATES) {
      const dir = path.join(tmp, `retired-${retired}`);
      expect(() => initializeSiteSpec({ name: "Blocked Co", template: retired, outDir: dir })).toThrow(/retired/i);
      expect(fs.existsSync(path.join(dir, "sitespec.yaml"))).toBe(false);
    }
  });
});

describe("readableTextOn", () => {
  it("picks white on dark brand colours and black on light ones", () => {
    expect(readableTextOn("#1e3a8a")).toBe("#ffffff");
    expect(readableTextOn("#581c87")).toBe("#ffffff");
    expect(readableTextOn("#fde047")).toBe("#000000");
    expect(readableTextOn("#ffffff")).toBe("#000000");
  });

  it("falls back to white for a colour it cannot read", () => {
    expect(readableTextOn("not-a-colour")).toBe("#ffffff");
  });
});
