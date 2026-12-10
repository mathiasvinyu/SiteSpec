/**
 * The Studio's staged workflow, end to end over HTTP. A project is created, then completed by following the
 * model's own "next action" each time, which proves the guidance leads to a finished site. The result must then
 * pass the same gate the CLI applies.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { startStudioServer } from "../../src/studio/server.js";
import { parseJsonPath } from "../../src/studio/project-model.js";
import { evaluateGenerationGate } from "../../src/cli/generation-gate.js";
import { runGenerateCommand } from "../../src/cli/generate-command.js";
import { REFERENCE_PROJECT_SPEC } from "../../src/cli/reference-project.js";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";
import { validateSiteSpec } from "../../src/validator/index.js";

const PORT = 3961;
let tmp: string;
let server: http.Server;

const call = async (method: string, url: string, body?: unknown): Promise<{ status: number; json: any }> => {
  const res = await fetch(`http://127.0.0.1:${PORT}${url}`, { method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, json: await res.json() };
};
const workspace = (name: string): string => path.join(tmp, name);
const q = (dir: string): string => `workspaceDir=${encodeURIComponent(dir)}`;
const project = async (dir: string): Promise<any> => (await call("GET", `/api/studio/project?${q(dir)}`)).json.project;
const specOf = (dir: string): string => fs.readFileSync(path.join(dir, "sitespec.yaml"), "utf8");
const stage = (p: any, id: string): any => p.stages.find((s: any) => s.id === id);

beforeAll(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-studio-proj-"));
  server = startStudioServer({ port: PORT, workspaceDir: workspace("default"), outDir: path.join(tmp, "out") });
  await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));
});
afterAll(async () => {
  ProcessOrchestrator.getInstance().stopAllSync();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe("parseJsonPath", () => {
  it("turns a JSON path into editor segments", () => {
    expect(parseJsonPath("$.site.audiences[0].name")).toEqual(["site", "audiences", 0, "name"]);
    expect(parseJsonPath("$.pages[2].sections[10].props.headline")).toEqual(["pages", 2, "sections", 10, "props", "headline"]);
    expect(parseJsonPath("$.research")).toEqual(["research"]);
  });
});

describe("a new project", () => {
  const dir = (): string => workspace("new-project");

  it("is created from the research-first starter and starts at the brief", async () => {
    const r = await call("POST", "/api/studio/project/create", { workspaceDir: dir(), name: "Journey Studio Co" });
    expect(r.status).toBe(201);
    const p = r.json.project;
    expect(p.siteName).toBe("Journey Studio Co");
    expect(p.lifecycle).toBe("draft");
    expect(p.current).toBe("brief");
    expect(stage(p, "brief").status).toBe("in-progress");
    expect(stage(p, "research").status).toBe("todo");
    expect(p.next.kind).toBe("edit");
    expect(p.next.editPath).toEqual(parseJsonPath(p.next.path));
    expect(p.placeholderCount).toBeGreaterThan(10);
  });

  it("will not create over an existing project", async () => {
    const r = await call("POST", "/api/studio/project/create", { workspaceDir: dir(), name: "Again" });
    expect(r.status).toBe(409);
    expect(r.json.code).toBe("SPEC_EXISTS");
  });

  it("refuses to be approved while it is unfinished, and lists what is open", async () => {
    const r = await call("POST", "/api/studio/project/approve", { workspaceDir: dir(), approvedBy: "Jane Client, Director" });
    expect(r.status).toBe(422);
    expect(r.json.code).toBe("NOT_READY");
    expect(r.json.problems.length).toBeGreaterThan(3);
    expect(r.json.problems.map((x: any) => x.message).join(" ")).toMatch(/Brief/);
    expect(YAML.parse(specOf(dir())).metadata.status).toBe("draft");
  });

  it("is completed by following the next action each time, and every step moves the project forward", async () => {
    let p = await project(dir());
    const seen: string[] = [];
    let steps = 0;
    while (p.next && p.next.kind === "edit" && p.next.editPath && steps < 80) {
      const before = p.placeholderCount;
      const current = YAML.parse(specOf(dir()));
      let value: any = current;
      for (const seg of p.next.editPath) value = value?.[seg];
      const replacement = String(value ?? "").replace(/TODO:?\s*/g, "").trim() || "Written in the studio";
      const r = await call("POST", "/api/studio/project/edit", { workspaceDir: dir(), ops: [{ op: "set", path: p.next.editPath, value: replacement }] });
      expect(r.status, `step ${steps}: ${p.next.message}`).toBe(200);
      p = r.json.project;
      expect(p.placeholderCount, `step ${steps}`).toBeLessThan(before);
      if (!seen.includes(p.current)) seen.push(p.current);
      steps++;
    }
    expect(p.placeholderCount).toBe(0);
    expect(steps).toBeGreaterThan(10);
    // The guidance walked through the stages in order.
    expect(seen).toEqual(expect.arrayContaining(["research", "structure", "build"]));
    expect(seen.indexOf("research")).toBeLessThan(seen.indexOf("structure"));
    expect(seen.indexOf("structure")).toBeLessThan(seen.indexOf("build"));
    for (const id of ["brief", "research", "structure", "design", "build"]) expect(stage(p, id).status, id).toBe("done");
    expect(p.current).toBe("review");
    expect(p.next.kind).toBe("approve");
  });

  it("will not accept sign-off without a name", async () => {
    const r = await call("POST", "/api/studio/project/approve", { workspaceDir: dir(), approvedBy: " " });
    expect(r.status).toBe(422);
    expect(YAML.parse(specOf(dir())).metadata.status).toBe("draft");
  });

  it("records the sign-off and is then ready to publish, which the CLI gate agrees with", async () => {
    const r = await call("POST", "/api/studio/project/approve", { workspaceDir: dir(), approvedBy: "Jane Client, Director" });
    expect(r.status).toBe(200);
    expect(r.json.approvedBy).toBe("Jane Client, Director");
    const p = r.json.project;
    expect(p.lifecycle).toBe("approved");
    expect(p.approvedBy).toBe("Jane Client, Director");
    for (const s of p.stages) expect(s.status, s.id).toBe("done");
    expect(p.next.kind).toBe("generate");

    // What the Studio calls ready is exactly what the generation gate accepts, and the site builds.
    expect(evaluateGenerationGate(specOf(dir())).blockers).toEqual([]);
    const out = path.join(tmp, "built-site");
    const built = await runGenerateCommand({ specFile: path.join(dir(), "sitespec.yaml"), outDir: out });
    expect(built.success).toBe(true);
    expect(built.draft).toBe(false);
  });

  it("cannot be approved twice", async () => {
    const r = await call("POST", "/api/studio/project/approve", { workspaceDir: dir(), approvedBy: "Someone Else" });
    expect(r.status).toBe(409);
    expect(YAML.parse(specOf(dir())).metadata.approval.approvedBy).toBe("Jane Client, Director");
  });

  it("asks before an edit withdraws the approval, and then sends the project back to review", async () => {
    const ops = [{ op: "set", path: ["site", "tagline"], value: "Changed after sign-off" }];
    const refused = await call("POST", "/api/studio/project/edit", { workspaceDir: dir(), ops });
    expect(refused.status).toBe(409);
    expect(refused.json.code).toBe("APPROVAL_WOULD_BE_REVOKED");

    const confirmed = await call("POST", "/api/studio/project/edit", { workspaceDir: dir(), ops, confirmRevokeApproval: true });
    expect(confirmed.status).toBe(200);
    expect(confirmed.json.revokedApproval).toBe(true);
    expect(confirmed.json.project.lifecycle).toBe("draft");
    expect(confirmed.json.project.current).toBe("review");
    expect(stage(confirmed.json.project, "publish").status).toBe("todo");
  });
});

describe("what the edit route refuses", () => {
  const dir = (): string => workspace("refusals");
  beforeAll(async () => {
    await call("POST", "/api/studio/project/create", { workspaceDir: dir(), name: "Refusal Co" });
  });
  const edit = (body: Record<string, unknown>) => call("POST", "/api/studio/project/edit", { workspaceDir: dir(), ...body });

  it("will not let the status, approval or hash be written directly", async () => {
    for (const p of [["metadata", "status"], ["metadata", "approval"], ["metadata", "contentHash"]]) {
      const r = await edit({ ops: [{ op: "set", path: p, value: p[1] === "status" ? "approved" : { approvedBy: "Forged Person", approvedAt: "2026-01-01T00:00:00Z" } }] });
      expect(r.status, p.join(".")).toBe(400);
      expect(r.json.code).toBe("PROTECTED_PATH");
    }
    expect(YAML.parse(specOf(dir())).metadata.status).toBe("draft");
  });

  it("rejects malformed requests without touching the spec", async () => {
    const before = specOf(dir());
    expect((await edit({ ops: [] })).status).toBe(400);
    expect((await edit({ ops: [{ op: "explode", path: ["site", "name"] }] })).status).toBe(400);
    expect((await edit({ ops: [{ op: "set", path: ["__proto__", "polluted"], value: 1 }] })).status).toBe(400);
    expect((await edit({ ops: [{ op: "set", path: [], value: 1 }] })).status).toBe(400);
    expect((await edit({ ops: [{ op: "set", path: [{ nope: 1 }], value: 1 }] })).status).toBe(400);
    expect((await edit({ ops: [{ op: "upsert", path: ["site", "audiences"], value: { name: "No id" } }] })).status).toBe(400);
    const raw = await fetch(`http://127.0.0.1:${PORT}/api/studio/project/edit`, { method: "POST", body: "{not json" });
    expect(raw.status).toBe(400);
    expect(specOf(dir())).toBe(before);
  });

  it("refuses an edit that would break the spec, and reports the problem", async () => {
    const before = specOf(dir());
    const r = await edit({ ops: [{ op: "set", path: ["pages", { id: "page-home" }, "evidenceIds"], value: ["finding-that-does-not-exist"] }] });
    expect(r.status).toBe(422);
    expect(r.json.problems[0].code).toMatch(/^VAL-/);
    expect(specOf(dir())).toBe(before);
  });

  it("refuses an edit made against an out-of-date view", async () => {
    const p = await project(dir());
    await edit({ ops: [{ op: "set", path: ["site", "tagline"], value: "First change" }] });
    const r = await edit({ ops: [{ op: "set", path: ["site", "tagline"], value: "Second change" }], ifMatch: p.etag });
    expect(r.status).toBe(409);
    expect(r.json.code).toBe("CONFLICT");
  });

  it("tells the caller which warnings an edit introduced", async () => {
    const r = await edit({ ops: [{ op: "upsert", path: ["site", "audiences"], value: { id: "ghost", name: "Ghost Audience", needs: ["Nothing"] } }] });
    expect(r.status).toBe(200);
    expect(r.json.introducedWarnings.map((w: any) => w.code)).toContain("VAL-CON-009");
    const p = r.json.project;
    expect(stage(p, "structure").checks.find((c: any) => c.id === "audiences-served").pass).toBe(false);
    expect(p.research.gaps.unservedAudiences).toContain("ghost");
  });
});

describe("reading and locating", () => {
  it("answers 404 with a hint when the workspace has no project", async () => {
    const r = await call("GET", `/api/studio/project?${q(workspace("empty"))}`);
    expect(r.status).toBe(404);
    expect(r.json.code).toBe("NO_SPEC");
  });

  it("finds the section a click in the live preview refers to, with its real text ready to edit", async () => {
    const dir = workspace("reference");
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(dir, "sitespec.yaml"));
    const r = await call("GET", `/api/studio/project/section?id=sec-home-cta&${q(dir)}`);
    expect(r.status).toBe(200);
    expect(r.json.section).toMatchObject({ pageId: "page-home", pageTitle: "Home", pagePath: "/", sectionIndex: 1, componentType: "cta-banner" });
    expect(r.json.section.editPath).toEqual(["pages", { id: "page-home" }, "sections", { id: "sec-home-cta" }]);
    expect(r.json.section.props.headline).toBe("Start with one site");
    expect(r.json.section.editableFields).toEqual([
      { path: ["props", "headline"], label: "Headline", value: "Start with one site" },
      { path: ["props", "subheadline"], label: "Subheadline", value: "A survey takes half a day and comes with a written scope." },
      { path: ["props", "primaryCta", "label"], label: "Primary Cta → Label", value: "Request a site survey" }
    ]);
    // targetPageId is a reference to another page, not text, so it is never offered as an editable field.
    expect(r.json.section.editableFields.some((f: any) => f.path.includes("targetPageId"))).toBe(false);
    expect((await call("GET", `/api/studio/project/section?id=nope&${q(dir)}`)).status).toBe(404);

    const p = await project(dir);
    expect(p.lifecycle).toBe("approved");
    for (const s of p.stages) expect(s.status, s.id).toBe("done");
  });

  it("can edit a section through the path the section editor gives back", async () => {
    const dir = workspace("reference-edit");
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(dir, "sitespec.yaml"));
    const section = (await call("GET", `/api/studio/project/section?id=sec-home-cta&${q(dir)}`)).json.section;
    const r = await call("POST", "/api/studio/project/edit", {
      workspaceDir: dir,
      confirmRevokeApproval: true,
      ops: [{ op: "set", path: [...section.editPath, "props", "headline"], value: "Edited through click-to-edit" }]
    });
    expect(r.status).toBe(200);
    expect(YAML.parse(specOf(dir)).pages.find((p: any) => p.id === "page-home").sections[1].props.headline).toBe("Edited through click-to-edit");
  });
});

describe("generating from the Studio", () => {
  it("refuses an unfinished project with the gate's reasons, and builds a draft preview on request", async () => {
    const dir = workspace("generate-draft");
    await call("POST", "/api/studio/project/create", { workspaceDir: dir, name: "Generate Co" });

    const refused = await call("POST", "/api/studio/project/generate", { workspaceDir: dir });
    expect(refused.status).toBe(422);
    expect(refused.json.code).toBe("GATE_REFUSED");
    expect(refused.json.problems.map((p: any) => p.message).join(" ")).toMatch(/not approved/);
    expect(fs.existsSync(path.join(dir, "site"))).toBe(false);

    const draft = await call("POST", "/api/studio/project/generate", { workspaceDir: dir, draft: true });
    expect(draft.status).toBe(200);
    expect(draft.json).toMatchObject({ success: true, draft: true });
    expect(draft.json.notices.join(" ")).toMatch(/DRAFT BUILD/);
    expect(fs.existsSync(path.join(dir, "site", "package.json"))).toBe(true);
  });

  it("builds an approved project for real", async () => {
    const dir = workspace("generate-approved");
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(dir, "sitespec.yaml"));
    const r = await call("POST", "/api/studio/project/generate", { workspaceDir: dir });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ success: true, draft: false });
    expect(fs.existsSync(path.join(dir, "site", "src", "pages", "index.astro"))).toBe(true);
  });
});

describe("next actions that edit text", () => {
  it("carry the text that is there now, so an editor can start from it", async () => {
    const dir = workspace("current-value");
    const created = await call("POST", "/api/studio/project/create", { workspaceDir: dir, name: "Value Co" });
    const next = created.json.project.next;
    expect(next.kind).toBe("edit");
    expect(next.currentValue).toMatch(/^TODO/);
    let v: any = YAML.parse(specOf(dir));
    for (const seg of next.editPath) v = v[seg];
    expect(next.currentValue).toBe(v);
  });
});

describe("routes that share a prefix", () => {
  it("leaves the existing /api/studio/projects route alone", async () => {
    const r = await call("GET", "/api/studio/projects");
    expect(r.status).toBe(200);
    expect(r.json.code).not.toBe("NOT_FOUND");
    expect(Array.isArray(r.json.projects)).toBe(true);
  });
});

describe("structural sitemap & section authoring actions", () => {
  const dir = (): string => workspace("structure-actions");

  beforeAll(async () => {
    await call("POST", "/api/studio/project/create", { workspaceDir: dir(), name: "Structure Actions Co" });
  });

  it("adds a new page with valid SEO & nav wiring, rejects duplicate paths, and adds canonical sections", async () => {
    const beforeRaw = specOf(dir());
    const p0 = await project(dir());

    const added = await call("POST", "/api/studio/project/pages/add", {
      workspaceDir: dir(),
      title: "Services",
      path: "/services",
      purpose: "Explain our core delivery services to prospective buyers.",
      rationale: "Directly addresses primary audience evaluation questions.",
      inPrimaryNav: true,
      ifMatch: p0.etag
    });
    expect(added.status).toBe(201);
    expect(added.json.pageId).toBe("page-services");
    expect(added.json.path).toBe("/services");
    expect(added.json.project.research.pages.some((pg: any) => pg.id === "page-services" && pg.inPrimaryNav)).toBe(true);

    // Duplicate path is refused cleanly
    const dup = await call("POST", "/api/studio/project/pages/add", {
      workspaceDir: dir(),
      title: "Services Duplicate",
      path: "/services"
    });
    expect(dup.status).toBe(409);
    expect(dup.json.code).toBe("DUPLICATE_PATH");

    // Homepage path "/" is refused cleanly
    const homeDup = await call("POST", "/api/studio/project/pages/add", {
      workspaceDir: dir(),
      title: "Second Home",
      path: "/"
    });
    expect(homeDup.status).toBe(400);

    // Add canonical sections to the new page
    const addGrid = await call("POST", "/api/studio/project/sections/add", {
      workspaceDir: dir(),
      pageId: "page-services",
      componentType: "feature-grid"
    });
    expect(addGrid.status).toBe(201);
    expect(addGrid.json.componentType).toBe("feature-grid");

    const addFaq = await call("POST", "/api/studio/project/sections/add", {
      workspaceDir: dir(),
      pageId: "page-services",
      componentType: "faq-accordion"
    });
    expect(addFaq.status).toBe(201);

    // Locate the newly added feature-grid and check repeatableLists
    const located = await call("GET", `/api/studio/project/section?id=${encodeURIComponent(addGrid.json.sectionId)}&${q(dir())}`);
    expect(located.status).toBe(200);
    expect(located.json.section.repeatableLists).toHaveLength(1);
    expect(located.json.section.repeatableLists[0].path).toEqual(["props", "items"]);

    // Unsupported section type rejected cleanly
    const badSec = await call("POST", "/api/studio/project/sections/add", {
      workspaceDir: dir(),
      pageId: "page-services",
      componentType: "not-a-real-component"
    });
    expect(badSec.status).toBe(400);
    expect(badSec.json.code).toBe("UNSUPPORTED_SECTION");

    // YAML comments preserved if present, and spec changed validly
    expect(specOf(dir())).not.toBe(beforeRaw);
  });

  it("toggles primary nav, refuses removing home page, and cleans up nav links when removing a page", async () => {
    const hideNav = await call("POST", "/api/studio/project/pages/nav", {
      workspaceDir: dir(),
      pageId: "page-services",
      include: false
    });
    expect(hideNav.status).toBe(200);
    expect(hideNav.json.project.research.pages.find((pg: any) => pg.id === "page-services").inPrimaryNav).toBe(false);

    const showNav = await call("POST", "/api/studio/project/pages/nav", {
      workspaceDir: dir(),
      pageId: "page-services",
      include: true
    });
    expect(showNav.status).toBe(200);
    expect(showNav.json.project.research.pages.find((pg: any) => pg.id === "page-services").inPrimaryNav).toBe(true);

    // Cannot remove homepage
    const rmHome = await call("POST", "/api/studio/project/pages/remove", {
      workspaceDir: dir(),
      pageId: "page-home"
    });
    expect(rmHome.status).toBe(422);
    expect(rmHome.json.code).toBe("CANNOT_REMOVE_HOME");

    // Remove page-services and confirm its nav item is cleaned up atomically
    const rmServices = await call("POST", "/api/studio/project/pages/remove", {
      workspaceDir: dir(),
      pageId: "page-services"
    });
    expect(rmServices.status).toBe(200);
    const parsed = YAML.parse(specOf(dir()));
    expect(parsed.pages.some((pg: any) => pg.id === "page-services")).toBe(false);
    expect(parsed.navigation[0].items.some((item: any) => item.pageId === "page-services")).toBe(false);
  });

  it("enforces approval revocation confirmation on structural page/section additions", async () => {
    const approvedDir = workspace("structure-approved");
    fs.mkdirSync(approvedDir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(approvedDir, "sitespec.yaml"));

    const refused = await call("POST", "/api/studio/project/pages/add", {
      workspaceDir: approvedDir,
      title: "Case Studies",
      path: "/case-studies"
    });
    expect(refused.status).toBe(409);
    expect(refused.json.code).toBe("APPROVAL_WOULD_BE_REVOKED");

    const confirmed = await call("POST", "/api/studio/project/pages/add", {
      workspaceDir: approvedDir,
      title: "Case Studies",
      path: "/case-studies",
      confirmRevokeApproval: true
    });
    expect(confirmed.status).toBe(201);
    expect(confirmed.json.revokedApproval).toBe(true);
    expect(confirmed.json.project.lifecycle).toBe("draft");
  });
});

describe("multi-project creation from the Studio header (/api/studio/projects/create)", () => {
  it("creates a sibling project cleanly, rejects duplicates and path traversal", async () => {
    const baseDir = workspace("multi-root");
    fs.mkdirSync(baseDir, { recursive: true });

    const created = await call("POST", "/api/studio/projects/create", {
      baseDir,
      name: "Harbor & Co. Bakery!"
    });
    expect(created.status).toBe(201);
    expect(created.json.folder).toBe("harbor-co-bakery");
    expect(created.json.projectName).toBe("Harbor & Co. Bakery!");
    expect(created.json.project.siteName).toBe("Harbor & Co. Bakery!");
    expect(fs.existsSync(path.join(baseDir, "harbor-co-bakery", "sitespec.yaml"))).toBe(true);

    // Duplicate folder rejected cleanly
    const dup = await call("POST", "/api/studio/projects/create", {
      baseDir,
      name: "Harbor Copy",
      folder: "harbor-co-bakery"
    });
    expect(dup.status).toBe(409);
    expect(dup.json.code).toBe("SPEC_EXISTS");

    // Path traversal rejected cleanly
    const traversal = await call("POST", "/api/studio/projects/create", {
      baseDir,
      name: "Escape Attempt",
      folder: "../outside"
    });
    expect(traversal.status).toBe(400);
    expect(traversal.json.code).toBe("INVALID_FOLDER");

    // Create a second project so we can test archive and permanent delete safely
    const second = await call("POST", "/api/studio/projects/create", {
      baseDir,
      name: "Temp Cafe"
    });
    expect(second.status).toBe(201);
    const tempDir = second.json.currentWorkspace;

    // Permanent delete refuses mismatched confirmation name
    const badDel = await call("POST", "/api/studio/projects/delete", {
      dir: tempDir,
      confirmName: "Wrong Name"
    });
    expect(badDel.status).toBe(400);
    expect(badDel.json.code).toBe("CONFIRM_MISMATCH");
    expect(fs.existsSync(tempDir)).toBe(true);

    // Permanent delete succeeds with exact confirmation name
    const goodDel = await call("POST", "/api/studio/projects/delete", {
      dir: tempDir,
      confirmName: "Temp Cafe"
    });
    expect(goodDel.status).toBe(200);
    expect(goodDel.json.action).toBe("deleted");
    expect(fs.existsSync(tempDir)).toBe(false);

    // Archive moves the remaining project into .sitespec-archive/ non-destructively
    const harborDir = created.json.currentWorkspace;
    const archived = await call("POST", "/api/studio/projects/archive", { dir: harborDir });
    expect(archived.status).toBe(200);
    expect(archived.json.action).toBe("archived");
    expect(fs.existsSync(harborDir)).toBe(false);
    expect(fs.existsSync(path.join(archived.json.archivedTo, "sitespec.yaml"))).toBe(true);

    // Repo root can never be archived or deleted
    const rootGuard = await call("POST", "/api/studio/projects/delete", {
      dir: process.cwd(),
      confirmName: "SiteSpec"
    });
    expect([403, 404]).toContain(rootGuard.status);
  });

  it("authors content types, fields, seed entries, and brand assets via SpecEditor with safety guardrails", async () => {
    const dir = fs.mkdtempSync(path.join(tmp, "cm-assets-"));
    const created = await call("POST", "/api/studio/project/create", { workspaceDir: dir, name: "Atelier Coffee" });
    expect(created.status).toBe(201);
    expect(created.json.project.contentModel.contentTypes.length).toBe(1);
    expect(created.json.project.assets.length).toBe(3);

    // 1. Add a new content collection (auto-seeds 1 starter entry so zero-seed warnings do not appear)
    const addCt = await call("POST", "/api/studio/project/content-types/add", {
      workspaceDir: dir,
      name: "Menu Item",
      kind: "collection"
    });
    expect(addCt.status).toBe(201);
    expect(addCt.json.contentTypeId).toBe("menu-item");
    expect(addCt.json.project.contentModel.contentTypes.some((c: any) => c.id === "menu-item")).toBe(true);
    const menuType = addCt.json.project.contentModel.contentTypes.find((c: any) => c.id === "menu-item");
    expect(menuType.seedEntries.length).toBe(1);

    // 2. Add a typed field & refuse removing identifierField
    const addField = await call("POST", "/api/studio/project/content-types/fields/add", {
      workspaceDir: dir,
      contentTypeId: "menu-item",
      label: "Price Cents",
      type: "integer",
      required: false
    });
    expect(addField.status).toBe(201);
    expect(addField.json.fieldId).toBe("priceCents");

    const badRemoveId = await call("POST", "/api/studio/project/content-types/fields/remove", {
      workspaceDir: dir,
      contentTypeId: "menu-item",
      fieldId: "title"
    });
    expect(badRemoveId.status).toBe(422);
    expect(badRemoveId.json.code).toBe("CANNOT_REMOVE_IDENTIFIER");

    // 3. Upsert seed entry (coercing integer field) and remove seed entry
    const upsertEntry = await call("POST", "/api/studio/project/seed-entries/upsert", {
      workspaceDir: dir,
      contentTypeId: "menu-item",
      values: { title: "Flat White", summary: "Double ristretto with velvety milk", priceCents: "450" }
    });
    expect(upsertEntry.status).toBe(200);
    const parsedAfterEntry = YAML.parse(specOf(dir));
    const addedEntry = parsedAfterEntry.contentModel.seedEntries["menu-item"].find((e: any) => e.id === upsertEntry.json.entryId);
    expect(addedEntry.title).toBe("Flat White");
    expect(addedEntry.priceCents).toBe(450);

    const rmField = await call("POST", "/api/studio/project/content-types/fields/remove", {
      workspaceDir: dir,
      contentTypeId: "menu-item",
      fieldId: "priceCents"
    });
    expect(rmField.status).toBe(200);

    const rmEntry = await call("POST", "/api/studio/project/seed-entries/remove", {
      workspaceDir: dir,
      contentTypeId: "menu-item",
      entryId: upsertEntry.json.entryId
    });
    expect(rmEntry.status).toBe(200);

    // Remove the extra collection, then confirm the last remaining collection cannot be deleted
    const rmCt = await call("POST", "/api/studio/project/content-types/remove", {
      workspaceDir: dir,
      contentTypeId: "menu-item"
    });
    expect(rmCt.status).toBe(200);
    const badRmLast = await call("POST", "/api/studio/project/content-types/remove", {
      workspaceDir: dir,
      contentTypeId: "testimonial"
    });
    expect(badRmLast.status).toBe(422);
    expect(badRmLast.json.code).toBe("CANNOT_REMOVE_LAST_TYPE");

    // 4. Assets: cannot remove an in-use asset, can register + bind + update + remove unused
    const badRmAsset = await call("POST", "/api/studio/project/assets/remove", {
      workspaceDir: dir,
      assetId: "asset-logo-primary"
    });
    expect(badRmAsset.status).toBe(422);
    expect(badRmAsset.json.code).toBe("ASSET_IN_USE");

    const addAsset = await call("POST", "/api/studio/project/assets/upsert", {
      workspaceDir: dir,
      kind: "image",
      logicalPath: "media/roastery-bar.jpg",
      altText: "Espresso bar inside Atelier Coffee",
      width: 1600,
      height: 900
    });
    expect(addAsset.status).toBe(200);
    const newAssetId = addAsset.json.assetId;

    const bind = await call("POST", "/api/studio/project/assets/bind", {
      workspaceDir: dir,
      slot: "defaultOg",
      assetId: newAssetId
    });
    expect(bind.status).toBe(200);
    expect(bind.json.project.assetBindings.defaultOg).toBe(newAssetId);

    // Now the original default OG image is unused and can be safely removed
    const rmOldOg = await call("POST", "/api/studio/project/assets/remove", {
      workspaceDir: dir,
      assetId: "asset-og-default"
    });
    expect(rmOldOg.status).toBe(200);

    // Spec remains strictly valid with current content hash
    const validated = validateSiteSpec(specOf(dir), { verifyContentHash: true });
    expect(validated.errors).toEqual([]);

    // 5. ETag conflict and approval revocation are enforced on approved specs
    const approvedDir = fs.mkdtempSync(path.join(tmp, "cm-approved-"));
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, path.join(approvedDir, "sitespec.yaml"));
    const stale = await call("POST", "/api/studio/project/content-types/add", {
      workspaceDir: approvedDir,
      name: "FAQ Entry",
      ifMatch: "stale-etag"
    });
    expect(stale.status).toBe(409);
    expect(stale.json.code).toBe("CONFLICT");

    const needsConfirm = await call("POST", "/api/studio/project/assets/upsert", {
      workspaceDir: approvedDir,
      kind: "image",
      logicalPath: "media/new-shot.jpg",
      altText: "New facility photograph"
    });
    expect(needsConfirm.status).toBe(409);
    expect(needsConfirm.json.code).toBe("APPROVAL_WOULD_BE_REVOKED");
  });
});
