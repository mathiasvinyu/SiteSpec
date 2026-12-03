/**
 * The acceptance test for the whole process: a new project goes from a blank scaffold, through research,
 * structure and validation, to sign-off and a generated site. Each step asserts what the generation gate
 * says, so a regression anywhere in the journey fails here.
 *
 * Set SITESPEC_JOURNEY_BUILD=1 to also install dependencies and run `astro build` on the generated site
 * (needs network access, takes about 30 seconds).
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { evaluateGenerationGate } from "../../src/cli/generation-gate.js";
import { runGenerateCommand } from "../../src/cli/generate-command.js";
import { stampContentHash } from "../../src/cli/content-hash-stamp.js";
import { computeContentHash } from "../../src/canonical/hash.js";
import { validateSiteSpec } from "../../src/validator/index.js";

type Doc = Record<string, any>;

let tmp: string;
let specPath: string;

const read = (): string => fs.readFileSync(specPath, "utf8");
const edit = (fn: (doc: Doc) => void): void => {
  const doc = YAML.parse(read());
  fn(doc);
  const text = YAML.stringify(doc, { lineWidth: 100 });
  fs.writeFileSync(specPath, stampContentHash(text, computeContentHash(YAML.parse(text)))!);
};
const home = (doc: Doc) => doc.pages.find((p: Doc) => p.id === "page-home");

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-journey-"));
  specPath = initializeSiteSpec({ name: "Journey Logistics", outDir: path.join(tmp, "project") }).outPath;
});
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe("research to site journey", () => {
  it("1. scaffolds a valid draft with no sample-business content and the research layer in place", () => {
    const raw = read();
    const result = validateSiteSpec(raw, { verifyContentHash: true });
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    const doc = YAML.parse(raw);
    expect(doc.metadata.status).toBe("draft");
    expect(doc.metadata.approval).toBeUndefined();
    expect(doc.site.name).toBe("Journey Logistics");
    expect(raw).not.toMatch(/veridian/i);
    expect(doc.research.sources.length).toBeGreaterThan(0);
    expect(doc.research.findings.length).toBeGreaterThan(0);
    expect(doc.pages.every((p: Doc) => p.audienceIds?.length)).toBe(true);
  });

  it("2. refuses an approved build while the scaffold is unfinished, but allows a labelled draft", () => {
    const gate = evaluateGenerationGate(read());
    expect(gate.ok).toBe(false);
    expect(gate.blockers.join(" ")).toMatch(/not approved/);
    expect(gate.todoPaths.length).toBeGreaterThan(10);

    const draft = evaluateGenerationGate(read(), { draft: true });
    expect(draft.ok).toBe(true);
    expect(draft.notices.join(" ")).toMatch(/DRAFT BUILD/);
  });

  it("3. recording research shrinks the list of placeholders", () => {
    const before = evaluateGenerationGate(read(), { draft: true }).todoPaths.length;
    edit((doc) => {
      doc.site.tagline = "Freight that arrives when procurement promised it would";
      doc.site.audiences[0] = {
        id: "primary-audience",
        name: "Procurement leads at manufacturers shipping across four countries",
        needs: ["Reliable delivery windows", "One contact for cross-border paperwork"]
      };
      doc.site.goals[0].name = "Procurement leads request a freight quote";
      doc.research.sources[0].title = "Interviews with six procurement leads";
      doc.research.sources[0].participants = "Six procurement leads";
      doc.research.sources[0].notes = "Five of six start by asking for transit-time guarantees.";
      doc.research.findings[0].statement = "Five of six procurement leads ask for transit-time guarantees before price.";
      doc.research.findings[0].implication = "Lead every page with guaranteed delivery windows and a quote call to action.";
    });
    const after = evaluateGenerationGate(read(), { draft: true }).todoPaths.length;
    expect(after).toBeLessThan(before);
  });

  it("4. the research gate flags an audience no page serves and a finding no page cites", () => {
    edit((doc) => {
      doc.site.audiences.push({ id: "carriers", name: "Carrier partners", needs: ["Predictable volumes"] });
      doc.research.findings.push({
        id: "finding-uncited",
        statement: "Carriers want weekly volume forecasts.",
        sourceIds: [doc.research.sources[0].id],
        confidence: "low"
      });
    });
    const codes = validateSiteSpec(read()).warnings.map((w) => w.code);
    expect(codes).toContain("VAL-CON-009");
    expect(codes).toContain("VAL-CON-011");
    expect(evaluateGenerationGate(read(), { draft: true, strictWarnings: true }).ok).toBe(false);
  });

  it("5. wiring the pages to the research clears both warnings", () => {
    edit((doc) => {
      home(doc).audienceIds.push("carriers");
      home(doc).evidenceIds.push("finding-uncited");
    });
    expect(validateSiteSpec(read()).warnings).toEqual([]);
    expect(evaluateGenerationGate(read(), { draft: true, strictWarnings: true }).ok).toBe(true);
  });

  it("6. finishing the copy and approving it opens the gate", () => {
    edit((doc) => {
      const clean = (n: any): any => {
        if (typeof n === "string") return n.replace(/TODO:?\s*/g, "");
        if (Array.isArray(n)) return n.map(clean);
        if (n && typeof n === "object") for (const k of Object.keys(n)) n[k] = clean(n[k]);
        return n;
      };
      Object.assign(doc, clean(doc));
      doc.metadata.status = "approved";
      doc.metadata.approval = { approvedBy: "Sam Okafor, Head of Procurement", approvedAt: "2026-12-01T09:00:00Z" };
    });
    const gate = evaluateGenerationGate(read(), { strictWarnings: true });
    expect(gate.blockers).toEqual([]);
    expect(gate.ok).toBe(true);
  });

  it("7. an edit after sign-off is caught until the hash is re-stamped", () => {
    const approved = read();
    const tampered = approved.replace("Journey Logistics", "Journey Logistics Ltd");
    const refused = evaluateGenerationGate(tampered);
    expect(refused.ok).toBe(false);
    expect(refused.blockers.join(" ")).toMatch(/VAL-CON-001/);
    // Re-stamping restores a verifiable spec (a real team would re-approve at this point).
    const restamped = stampContentHash(tampered, computeContentHash(YAML.parse(tampered)))!;
    expect(evaluateGenerationGate(restamped).ok).toBe(true);
  });

  it("8. generates the approved site with no placeholder text and a page per route", async () => {
    const outDir = path.join(tmp, "site");
    const res = await runGenerateCommand({ specFile: specPath, outDir, clean: true });
    expect(res.success).toBe(true);
    expect(res.draft).toBe(false);
    const files = fs.readdirSync(path.join(outDir, "src", "pages"), { recursive: true }) as string[];
    expect(files.filter((f) => String(f).endsWith(".astro")).length).toBeGreaterThanOrEqual(3);
    const everything = (fs.readdirSync(outDir, { recursive: true }) as string[])
      .map((f) => path.join(outDir, String(f)))
      .filter((f) => fs.statSync(f).isFile() && /\.(astro|ts|json|mjs|md)$/.test(f))
      .map((f) => fs.readFileSync(f, "utf8"))
      .join("\n");
    expect(everything).not.toMatch(/\bTODO\b/);
    expect(everything).toContain("Journey Logistics");
  });

  it.skipIf(!process.env.SITESPEC_JOURNEY_BUILD)(
    "9. the generated site installs and builds with Astro",
    () => {
      const outDir = path.join(tmp, "site");
      execSync("npm install --no-audit --no-fund", { cwd: outDir, stdio: "pipe", timeout: 240_000 });
      const out = execSync("npm run build", { cwd: outDir, stdio: "pipe", timeout: 240_000 }).toString();
      expect(out).toMatch(/page\(s\) built/);
      expect(fs.existsSync(path.join(outDir, "dist", "index.html"))).toBe(true);
      // Every rendered block carries the id of the spec section it came from.
      const html = fs.readFileSync(path.join(outDir, "dist", "index.html"), "utf8");
      expect(html).toContain('data-block-id="sec-home-hero"');
      expect(html).toContain('data-block-id="sec-home-cta"');
    },
    540_000
  );
});
