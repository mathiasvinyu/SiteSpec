import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { evaluateGenerationGate, findPlaceholders } from "../../src/cli/generation-gate.js";
import { runGenerateCommand } from "../../src/cli/generate-command.js";
import { stampContentHash } from "../../src/cli/content-hash-stamp.js";
import { computeContentHash } from "../../src/canonical/hash.js";

let tmp: string;
let starter: string;

/** Removes every TODO marker, approves the spec and stamps a correct hash, as a finished project would. */
function approve(raw: string): string {
  const doc = YAML.parse(raw);
  const clean = (n: any): any => {
    if (typeof n === "string") return n.replace(/TODO:?\s*/g, "");
    if (Array.isArray(n)) return n.map(clean);
    if (n && typeof n === "object") for (const k of Object.keys(n)) n[k] = clean(n[k]);
    return n;
  };
  const out = clean(doc);
  out.metadata.status = "approved";
  out.metadata.approval = { approvedBy: "Jane Client, Director", approvedAt: "2026-12-01T09:00:00Z" };
  const text = YAML.stringify(out, { lineWidth: 100 });
  return stampContentHash(text, computeContentHash(YAML.parse(text)))!;
}

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-gate-"));
  starter = initializeSiteSpec({ name: "Gate Test Co", outDir: path.join(tmp, "starter") }).content;
});
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe("generation gate: approved builds", () => {
  it("refuses a fresh draft starter for being unapproved and full of placeholders", () => {
    const gate = evaluateGenerationGate(starter);
    expect(gate.ok).toBe(false);
    expect(gate.blockers.some((b) => b.includes("not approved"))).toBe(true);
    expect(gate.blockers.some((b) => b.includes("TODO placeholder"))).toBe(true);
    expect(gate.todoPaths.length).toBeGreaterThan(10);
  });

  it("refuses an approved spec whose content hash is stale", () => {
    const stale = approve(starter).replace(/(contentHash:\s*)sha256:[0-9a-f]+/, `$1sha256:${"0".repeat(64)}`);
    const gate = evaluateGenerationGate(stale);
    expect(gate.ok).toBe(false);
    expect(gate.blockers.some((b) => b.includes("VAL-CON-001"))).toBe(true);
  });

  it("refuses an approved, hash-correct spec that still contains a placeholder", () => {
    const doc = YAML.parse(approve(starter));
    doc.site.tagline = "TODO: still unwritten";
    let text = YAML.stringify(doc, { lineWidth: 100 });
    text = stampContentHash(text, computeContentHash(YAML.parse(text)))!;
    const gate = evaluateGenerationGate(text);
    expect(gate.ok).toBe(false);
    expect(gate.todoPaths).toContain("$.site.tagline");
  });

  it("allows a valid, approved, hash-verified spec with no placeholders", () => {
    const gate = evaluateGenerationGate(approve(starter));
    expect(gate.blockers).toEqual([]);
    expect(gate.ok).toBe(true);
    expect(gate.notices).toEqual([]);
  });

  it("blocks on warnings only when strictWarnings is set", () => {
    const doc = YAML.parse(approve(starter));
    doc.site.audiences.push({ id: "unserved", name: "Nobody serves this", needs: ["Something"] });
    let text = YAML.stringify(doc, { lineWidth: 100 });
    text = stampContentHash(text, computeContentHash(YAML.parse(text)))!;
    expect(evaluateGenerationGate(text).ok).toBe(true);
    const strict = evaluateGenerationGate(text, { strictWarnings: true });
    expect(strict.ok).toBe(false);
    expect(strict.blockers.some((b) => b.includes("VAL-CON-009"))).toBe(true);
  });
});

describe("generation gate: draft builds", () => {
  it("lets an unapproved spec through with a clear draft notice", () => {
    const gate = evaluateGenerationGate(starter, { draft: true });
    expect(gate.ok).toBe(true);
    expect(gate.notices.join(" ")).toMatch(/DRAFT BUILD/);
    expect(gate.notices.join(" ")).toMatch(/TODO placeholder/);
  });

  it("does not require the content hash to be current", () => {
    const edited = starter.replace("Home | Gate Test Co", "Home | Edited Title");
    expect(evaluateGenerationGate(edited, { draft: true }).ok).toBe(true);
  });

  it("still refuses a spec that fails validation", () => {
    const broken = starter.replace("targetPageId: page-contact", "targetPageId: page-does-not-exist");
    const gate = evaluateGenerationGate(broken, { draft: true });
    expect(gate.ok).toBe(false);
    expect(gate.blockers.length).toBeGreaterThan(0);
  });
});

describe("runGenerateCommand", () => {
  it("throws on a refused spec and creates nothing in the output folder", async () => {
    const specFile = path.join(tmp, "refused.yaml");
    const outDir = path.join(tmp, "refused-site");
    fs.writeFileSync(specFile, starter);
    await expect(runGenerateCommand({ specFile, outDir, clean: true })).rejects.toThrow(/Refusing to generate/);
    expect(fs.existsSync(outDir)).toBe(false);
  });

  it("builds an approved spec and reports it as not a draft", async () => {
    const specFile = path.join(tmp, "approved.yaml");
    const outDir = path.join(tmp, "approved-site");
    fs.writeFileSync(specFile, approve(starter));
    const res = await runGenerateCommand({ specFile, outDir, clean: true });
    expect(res.success).toBe(true);
    expect(res.draft).toBe(false);
    expect(fs.existsSync(path.join(outDir, "package.json"))).toBe(true);
  });

  it("builds a draft with draft: true and flags the result", async () => {
    const specFile = path.join(tmp, "draft.yaml");
    const outDir = path.join(tmp, "draft-site");
    fs.writeFileSync(specFile, starter);
    const res = await runGenerateCommand({ specFile, outDir, clean: true, draft: true });
    expect(res.success).toBe(true);
    expect(res.draft).toBe(true);
  });
});

describe("findPlaceholders", () => {
  it("reports exact paths and ignores words that merely contain todo", () => {
    const paths = findPlaceholders({ a: "TODO: x", b: ["fine", "TODO"], c: { d: "mastodon todos" }, e: 5 });
    expect(paths).toEqual(["$.a", "$.b[1]"]);
  });
});

describe("stampContentHash", () => {
  const HASH = "sha256:" + "a".repeat(64);
  const NEW = "sha256:" + "b".repeat(64);

  it("changes only the hash value and preserves comments and key order", () => {
    const raw = `# keep me\nzebra: 1\nmetadata:\n  contentHash: ${HASH}\n  id: x\nalpha: 2\n`;
    expect(stampContentHash(raw, NEW)).toBe(`# keep me\nzebra: 1\nmetadata:\n  contentHash: ${NEW}\n  id: x\nalpha: 2\n`);
  });

  it("handles quoted YAML and JSON values", () => {
    expect(stampContentHash(`  contentHash: "${HASH}"\n`, NEW)).toBe(`  contentHash: "${NEW}"\n`);
    expect(stampContentHash(`{"metadata":{"contentHash": "${HASH}"}}`, NEW)).toBe(`{"metadata":{"contentHash": "${NEW}"}}`);
  });

  it("returns null when there is no hash to replace", () => {
    expect(stampContentHash("metadata:\n  id: x\n", NEW)).toBeNull();
  });
});
