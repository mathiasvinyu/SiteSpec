/**
 * The Studio must not undermine the governance rules the CLI enforces: wizard output starts as a draft with no
 * borrowed sign-off, and rebuilding never silently replaces a specification someone has edited.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { startStudioServer } from "../../src/studio/server.js";
import { generateSiteSpecFromDiscovery } from "../../src/studio/discovery-engine.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { evaluateGenerationGate } from "../../src/cli/generation-gate.js";
import { formatSiteSpec } from "../../src/canonical/serializer.js";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";
import { readableTextOn } from "../../src/studio/readable-text.js";

const PORT = 3921;
let tmp: string;
let server: http.Server;
let outDir: string;

const post = async (url: string, body: unknown): Promise<{ status: number; json: any }> => {
  const res = await fetch(`http://127.0.0.1:${PORT}${url}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return { status: res.status, json: await res.json() };
};

beforeAll(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-studio-gov-"));
  outDir = path.join(tmp, "site");
  const workspace = path.join(tmp, "workspace");
  initializeSiteSpec({ name: "Gov Workspace", outDir: workspace });
  server = startStudioServer({ port: PORT, workspaceDir: workspace, outDir });
  await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));
});
afterAll(async () => {
  ProcessOrchestrator.getInstance().stopAllSync();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe("wizard output", () => {
  it("starts as a draft with no borrowed sign-off, so the approved gate refuses it", () => {
    for (const archetype of ["professional-services", "local-business", "saas", "enterprise", "contractor"] as const) {
      const spec = generateSiteSpecFromDiscovery({ businessName: "Wizard Co", archetype });
      expect(spec.metadata.status, archetype).toBe("draft");
      expect(spec.metadata.approval, archetype).toBeUndefined();
      const gate = evaluateGenerationGate(formatSiteSpec(spec, "yaml"));
      expect(gate.ok, archetype).toBe(false);
      expect(gate.blockers.join(" "), archetype).toMatch(/not approved/);
      expect(gate.blockers.join(" "), archetype).not.toMatch(/VAL-/);
    }
  });
});

describe("wizard output is always a valid draft", () => {
  const themes = [undefined, "navy-corporate", "emerald-modern", "purple-digital", "slate-minimal", "amber-warm"] as const;
  for (const archetype of ["professional-services", "local-business", "saas", "enterprise", "contractor"] as const) {
    it(`${archetype}: every colour theme passes validation, including the WCAG contrast rules`, () => {
      for (const colorTheme of themes) {
        const spec = generateSiteSpecFromDiscovery({ businessName: "Valid Co", archetype, colorTheme });
        const gate = evaluateGenerationGate(formatSiteSpec(spec, "yaml"), { draft: true });
        expect(gate.blockers, `${archetype} / ${colorTheme}`).toEqual([]);
      }
    });
  }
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

describe("POST /api/build", () => {
  it("builds into an empty folder as a draft and records what it wrote", async () => {
    const { status, json } = await post("/api/build", { businessName: "First Build Co", archetype: "saas" });
    expect(status).toBe(200);
    expect(json.draft).toBe(true);
    expect(YAML.parse(fs.readFileSync(path.join(outDir, "sitespec.yaml"), "utf8")).metadata.status).toBe("draft");
    expect(fs.existsSync(path.join(outDir, ".sitespec", "studio-wizard.json"))).toBe(true);
  });

  it("rebuilds freely while the spec is untouched since the wizard wrote it", async () => {
    const { status } = await post("/api/build", { businessName: "Second Build Co", archetype: "saas" });
    expect(status).toBe(200);
    expect(YAML.parse(fs.readFileSync(path.join(outDir, "sitespec.yaml"), "utf8")).site.name).toBe("Second Build Co");
  });

  it("refuses to replace a spec that was edited since, and leaves it exactly as it was", async () => {
    const specPath = path.join(outDir, "sitespec.yaml");
    const edited = fs.readFileSync(specPath, "utf8").replace("Second Build Co", "Hand Edited Co");
    fs.writeFileSync(specPath, edited);

    const { status, json } = await post("/api/build", { businessName: "Third Build Co", archetype: "saas" });
    expect(status).toBe(409);
    expect(json.code).toBe("SPEC_MODIFIED");
    expect(fs.readFileSync(specPath, "utf8")).toBe(edited);
  });

  it("replaces it only when told to, and keeps a backup of what was there", async () => {
    const specPath = path.join(outDir, "sitespec.yaml");
    const edited = fs.readFileSync(specPath, "utf8");

    const { status, json } = await post("/api/build", { businessName: "Third Build Co", archetype: "saas", confirmOverwrite: true });
    expect(status).toBe(200);
    expect(json.backup).toBeTruthy();
    expect(fs.readFileSync(json.backup, "utf8")).toBe(edited);
    expect(YAML.parse(fs.readFileSync(specPath, "utf8")).site.name).toBe("Third Build Co");
  });

  it("treats a hand-authored spec with no wizard record as edited", async () => {
    const dir = fs.mkdtempSync(path.join(tmp, "hand-"));
    const handAuthored = initializeSiteSpec({ name: "Hand Authored", outDir: dir });
    const other = startStudioServer({ port: PORT + 1, workspaceDir: dir, outDir: dir });
    await new Promise<void>((resolve) => (other.listening ? resolve() : other.once("listening", () => resolve())));
    try {
      const res = await fetch(`http://127.0.0.1:${PORT + 1}/api/build`, { method: "POST", body: JSON.stringify({ businessName: "Overwriter", archetype: "saas" }) });
      expect(res.status).toBe(409);
      expect(fs.readFileSync(handAuthored.outPath, "utf8")).toBe(handAuthored.content);
    } finally {
      await new Promise<void>((resolve) => other.close(() => resolve()));
    }
  });
});
