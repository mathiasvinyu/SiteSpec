/**
 * Every Studio route that changes a specification goes through the SpecEditor, so none of them can wipe comments,
 * leave a stale hash, save an invalid spec or quietly edit an approved one.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { startStudioServer } from "../../src/studio/server.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { REFERENCE_PROJECT_SPEC } from "../../src/cli/reference-project.js";
import { validateSiteSpec } from "../../src/validator/index.js";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";

const PORT = 3941;
let tmp: string;
let draftDir: string;
let server: http.Server;

const specOf = (dir: string): string => path.join(dir, "sitespec.yaml");
const read = (dir: string): string => fs.readFileSync(specOf(dir), "utf8");
const parsed = (dir: string): any => YAML.parse(read(dir));
const post = async (url: string, body: unknown): Promise<{ status: number; json: any }> => {
  const res = await fetch(`http://127.0.0.1:${PORT}${url}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return { status: res.status, json: await res.json() };
};
const freshDraft = (): string => {
  const dir = fs.mkdtempSync(path.join(tmp, "draft-"));
  initializeSiteSpec({ name: "Edit Co", outDir: dir });
  return dir;
};
const freshApproved = (): string => {
  const dir = fs.mkdtempSync(path.join(tmp, "approved-"));
  fs.copyFileSync(REFERENCE_PROJECT_SPEC, specOf(dir));
  return dir;
};
const comments = (raw: string): number => raw.split("\n").filter((l) => l.startsWith("#")).length;

beforeAll(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-studio-edit-"));
  draftDir = freshDraft();
  server = startStudioServer({ port: PORT, workspaceDir: draftDir, outDir: path.join(tmp, "out") });
  await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));
});
afterAll(async () => {
  ProcessOrchestrator.getInstance().stopAllSync();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe("POST /api/studio/tokens", () => {
  it("picks readable text for a dark brand colour, keeps comments, and leaves a spec that validates with its hash", async () => {
    const dir = freshDraft();
    const before = read(dir);
    const { status, json } = await post("/api/studio/tokens", { workspaceDir: dir, tokens: { actionPrimary: "#1e3a8a" } });
    expect(status).toBe(200);
    expect(json.success).toBe(true);
    const light = parsed(dir).designSystem.colors.semantic.light;
    expect(light.actionPrimary).toBe("#1e3a8a");
    expect(light.textOnBrand).toBe("#ffffff");
    expect(comments(read(dir))).toBe(comments(before));
    const result = validateSiteSpec(read(dir), { verifyContentHash: true });
    expect(result.errors).toEqual([]);
  });

  it("picks dark text for a light brand colour", async () => {
    const dir = freshDraft();
    expect((await post("/api/studio/tokens", { workspaceDir: dir, tokens: { actionPrimary: "#fde047" } })).status).toBe(200);
    expect(parsed(dir).designSystem.colors.semantic.light.textOnBrand).toBe("#000000");
    expect(validateSiteSpec(read(dir)).errors).toEqual([]);
  });

  it("will not change an approved spec without confirmation, and leaves it untouched", async () => {
    const dir = freshApproved();
    const before = read(dir);
    const refused = await post("/api/studio/tokens", { workspaceDir: dir, tokens: { actionPrimary: "#065f46" } });
    expect(refused.status).toBe(409);
    expect(refused.json.code).toBe("APPROVAL_WOULD_BE_REVOKED");
    expect(read(dir)).toBe(before);

    const confirmed = await post("/api/studio/tokens", { workspaceDir: dir, confirmRevokeApproval: true, tokens: { actionPrimary: "#065f46" } });
    expect(confirmed.status).toBe(200);
    expect(parsed(dir).metadata.status).toBe("draft");
    expect(parsed(dir).metadata.approval).toBeUndefined();
  });
});

describe("POST /api/studio/spec-node/update", () => {
  it("edits a value with the hash re-stamped and the comments kept", async () => {
    const dir = freshDraft();
    const before = read(dir);
    const { status } = await post("/api/studio/spec-node/update", { workspaceDir: dir, path: ["site", "tagline"], value: "Edited in the inspector" });
    expect(status).toBe(200);
    expect(parsed(dir).site.tagline).toBe("Edited in the inspector");
    expect(comments(read(dir))).toBe(comments(before));
    expect(validateSiteSpec(read(dir), { verifyContentHash: true }).errors).toEqual([]);
  });

  it("refuses an edit that would break the spec, naming the problem, and leaves the file as it was", async () => {
    const dir = freshDraft();
    const before = read(dir);
    const { status, json } = await post("/api/studio/spec-node/update", { workspaceDir: dir, path: ["pages", 0, "evidenceIds"], value: ["no-such-finding"] });
    expect(status).toBe(422);
    expect(json.code).toBe("INVALID");
    expect(json.problems.length).toBeGreaterThan(0);
    expect(read(dir)).toBe(before);
  });

  it("refuses an edit based on a file that has since changed", async () => {
    const dir = freshDraft();
    const stale = (await import("../../src/blueprint/spec-editor.js")).etagOf(read(dir));
    fs.writeFileSync(specOf(dir), read(dir).replace("Edit Co", "Changed Elsewhere"));
    const { status, json } = await post("/api/studio/spec-node/update", { workspaceDir: dir, path: ["site", "tagline"], value: "Late", ifMatch: stale });
    expect(status).toBe(409);
    expect(json.code).toBe("CONFLICT");
  });
});

describe("POST /api/studio/spec-node/reorder", () => {
  it("moves a section and keeps the spec valid with a current hash", async () => {
    const dir = freshDraft();
    const ids = parsed(dir).pages[0].sections.map((s: any) => s.id);
    const { status, json } = await post("/api/studio/spec-node/reorder", { workspaceDir: dir, pageSlug: "home", fromIndex: 0, toIndex: 1 });
    expect(status).toBe(200);
    expect(json.newOrder).toEqual([...ids].reverse());
    expect(parsed(dir).pages[0].sections.map((s: any) => s.id)).toEqual([...ids].reverse());
    expect(validateSiteSpec(read(dir), { verifyContentHash: true }).errors).toEqual([]);
  });

  it("refuses reordering an approved spec without confirmation, returning 409 APPROVAL_WOULD_BE_REVOKED", async () => {
    const dir = freshApproved();
    const before = read(dir);
    const refused = await post("/api/studio/spec-node/reorder", { workspaceDir: dir, pageSlug: "home", fromIndex: 0, toIndex: 1 });
    expect(refused.status).toBe(409);
    expect(refused.json.code).toBe("APPROVAL_WOULD_BE_REVOKED");
    expect(read(dir)).toBe(before);
  });
});

describe("POST /api/refine/apply", () => {
  it("applies only what differs from the spec on disk, so unrelated text and comments are untouched", async () => {
    const dir = freshDraft();
    const before = read(dir);
    const proposed = parsed(dir);
    proposed.pages[0].sections[0].props.headline = "A rewritten headline";

    const { status, json } = await post("/api/refine/apply", { workspaceDir: dir, proposedSpec: proposed });
    expect(status).toBe(200);
    expect(json.changed).toBe(true);
    const after = read(dir);
    expect(parsed(dir).pages[0].sections[0].props.headline).toBe("A rewritten headline");
    expect(comments(after)).toBe(comments(before));
    const a = new Set(before.split("\n"));
    const added = after.split("\n").filter((l) => !a.has(l));
    expect(added.length).toBeLessThanOrEqual(2); // the headline and the content hash
  });

  it("refuses a proposal that would make the spec invalid, and leaves the file as it was", async () => {
    const dir = freshDraft();
    const before = read(dir);
    const proposed = parsed(dir);
    proposed.pages[0].evidenceIds = ["no-such-finding"];
    const { status, json } = await post("/api/refine/apply", { workspaceDir: dir, proposedSpec: proposed });
    expect(status).toBe(422);
    expect(json.code).toBe("INVALID");
    expect(read(dir)).toBe(before);
  });

  it("will not let a proposal edit an approved spec without confirmation", async () => {
    const dir = freshApproved();
    const before = read(dir);
    const proposed = parsed(dir);
    proposed.site.tagline = "Sneaky change";
    const { status, json } = await post("/api/refine/apply", { workspaceDir: dir, proposedSpec: proposed });
    expect(status).toBe(409);
    expect(json.code).toBe("APPROVAL_WOULD_BE_REVOKED");
    expect(read(dir)).toBe(before);
  });

  it("says so when the proposal matches what is already there", async () => {
    const dir = freshDraft();
    const before = read(dir);
    const { status, json } = await post("/api/refine/apply", { workspaceDir: dir, proposedSpec: parsed(dir) });
    expect(status).toBe(200);
    expect(json.changed).toBe(false);
    expect(read(dir)).toBe(before);
  });
});
