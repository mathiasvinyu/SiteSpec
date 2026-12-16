import fs from "node:fs";
import path from "node:path";
import type http from "node:http";
import YAML from "yaml";
import { etagOf, SpecEditor, type EditOp, type PathSegment } from "../blueprint/spec-editor.js";
import { buildStarterSiteSpecYaml, initializeSiteSpec } from "../cli/init-command.js";
import { evaluateGenerationGate } from "../cli/generation-gate.js";
import { PayloadCMSAdapter } from "@sitespec/payload-adapter";
import { parseSiteSpec } from "../canonical/serializer.js";
import { runGenerateCommand } from "../cli/generate-command.js";
import { ProcessOrchestrator } from "./process-orchestrator.js";
import type { PreviewManager } from "./preview-manager.js";
import { StudioEditError, unwrapEdit } from "./edit-errors.js";
import {
  ClientContentRequiredError,
  upsertClientPageContent
} from "./client-content.js";
import { synthesizeSiteFromClientContent } from "../ai/site-synthesizer.js";
import {
  ActionInputError,
  addContentField,
  addContentType,
  addPage,
  addSectionToPage,
  approveProject,
  NotReadyError,
  removeAsset,
  removeContentField,
  removeContentType,
  removePage,
  reorderPages,
  removeSeedEntry,
  setAssetBinding,
  setPagePrimaryNav,
  upsertAsset,
  upsertSeedEntry
} from "./project-actions.js";
import { buildProjectModel, locateSection } from "./project-model.js";

export interface ProjectRouteContext {
  previews: PreviewManager;
  req: http.IncomingMessage;
  url: URL;
  workspaceDir: string;
  readBody: () => Promise<string>;
  sendJson: (status: number, data: unknown) => void;
}

/** Fields only the approve action may write, so a sign-off cannot be forged through the general edit route. */
const PROTECTED: Array<[string, string]> = [
  ["metadata", "status"],
  ["metadata", "approval"],
  ["metadata", "contentHash"]
];
const BANNED_SEGMENTS = new Set(["__proto__", "constructor", "prototype"]);

function checkPath(p: unknown): PathSegment[] {
  if (!Array.isArray(p) || p.length === 0) throw new BadRequest("Every operation needs a non-empty path.");
  for (const seg of p) {
    const ok = typeof seg === "string" || (typeof seg === "number" && Number.isInteger(seg) && seg >= 0) || (typeof seg === "object" && seg !== null && typeof (seg as { id?: unknown }).id === "string");
    if (!ok) throw new BadRequest("A path may only contain names, list positions and { id } lookups.");
    if (typeof seg === "string" && BANNED_SEGMENTS.has(seg)) throw new BadRequest(`The path segment "${seg}" is not allowed.`);
  }
  const head = p.slice(0, 2).map(String);
  if (PROTECTED.some(([a, b]) => head[0] === a && head[1] === b)) {
    throw new BadRequest("Status, approval and the content hash cannot be edited directly. Use the approve action.", "PROTECTED_PATH");
  }
  return p as PathSegment[];
}

function checkOps(ops: unknown): EditOp[] {
  if (!Array.isArray(ops) || ops.length === 0 || ops.length > 200) throw new BadRequest("Send between 1 and 200 operations.");
  return ops.map((raw) => {
    const op = raw as Record<string, unknown>;
    const path = checkPath(op.path);
    switch (op.op) {
      case "set":
        return { op: "set", path, value: op.value };
      case "delete":
        return { op: "delete", path };
      case "remove":
        if (typeof op.id !== "string") throw new BadRequest("remove needs the id of the item.");
        return { op: "remove", path, id: op.id };
      case "move":
        if (typeof op.from !== "number" || !Number.isInteger(op.from) || op.from < 0 || typeof op.to !== "number" || !Number.isInteger(op.to) || op.to < 0) {
          throw new BadRequest("move needs non-negative integer from and to indexes.");
        }
        return { op: "move", path, from: op.from, to: op.to };
      case "upsert": {
        const value = op.value as { id?: unknown } | undefined;
        if (!value || typeof value !== "object" || typeof value.id !== "string") throw new BadRequest("upsert needs an item with an id.");
        return { op: "upsert", path, value: value as { id: string } & Record<string, unknown> };
      }
      default:
        throw new BadRequest(`Unknown operation "${String(op.op)}".`);
    }
  });
}

class BadRequest extends Error {
  constructor(
    message: string,
    public readonly code = "BAD_REQUEST"
  ) {
    super(message);
  }
}

const parse = (body: string): Record<string, any> => {
  if (!body) return {};
  try {
    return JSON.parse(body);
  } catch {
    throw new BadRequest("The request body is not valid JSON.");
  }
};

/** Handles /api/studio/project/*. Returns true if the request was one of these routes. */
export async function handleProjectRoute(ctx: ProjectRouteContext): Promise<boolean> {
  const { req, url, sendJson } = ctx;
  // Exactly this route or something beneath it. A bare prefix would also swallow the existing /api/studio/projects.
  const base = "/api/studio/project";
  if (url.pathname !== base && !url.pathname.startsWith(`${base}/`)) return false;

  try {
    const body = req.method === "POST" ? parse(await ctx.readBody()) : {};
    const workspace = path.resolve(String(body.workspaceDir || url.searchParams.get("workspaceDir") || ctx.workspaceDir));
    const specFile = path.join(workspace, "sitespec.yaml");

    if (url.pathname === "/api/studio/project/create" && req.method === "POST") {
      const pkgPath = path.join(workspace, "package.json");
      if (fs.existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
          if (pkg?.name === "@sitespec/core") {
            return sendJson(403, { success: false, code: "PROTECTED_WORKSPACE", error: "Projects cannot be created inside the SiteSpec core repository. Create a project in your Sites folder instead." }), true;
          }
        } catch {
          // ignore unreadable package.json
        }
      }
      if (fs.existsSync(specFile)) {
        return sendJson(409, { success: false, code: "SPEC_EXISTS", error: "This folder already has a specification. Open it instead of creating a new one." }), true;
      }
      const name = String(body.name ?? "").trim();
      if (name.length < 1 || name.length > 120) return sendJson(400, { success: false, code: "BAD_REQUEST", error: "Give the project a name." }), true;
      initializeSiteSpec({ name, outDir: workspace });
      return sendJson(201, { success: true, project: buildProjectModel(specFile) }), true;
    }

    if (!fs.existsSync(specFile)) {
      return sendJson(404, { success: false, code: "NO_SPEC", error: "There is no sitespec.yaml in this workspace yet.", hint: "Create a project to start from the research-first template." }), true;
    }

    if (url.pathname === "/api/studio/project" && req.method === "GET") {
      return sendJson(200, { success: true, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/section" && req.method === "GET") {
      const id = url.searchParams.get("id") ?? "";
      const found = id ? locateSection(specFile, id) : undefined;
      if (!found) return sendJson(404, { success: false, code: "NO_SECTION", error: `No section with id "${id}" in this specification.` }), true;
      return sendJson(200, { success: true, section: found }), true;
    }

    if (url.pathname === "/api/studio/project/reset" && req.method === "POST") {
      if (body.confirmReset !== true) {
        return sendJson(400, { success: false, code: "CONFIRMATION_REQUIRED", error: "Confirm the reset before overwriting sitespec.yaml." }), true;
      }
      const raw = fs.readFileSync(specFile, "utf8");
      if (typeof body.ifMatch === "string" && body.ifMatch !== etagOf(raw)) {
        return sendJson(409, { success: false, code: "CONFLICT", error: "The specification changed somewhere else. Reload and try again." }), true;
      }
      const parsed = (YAML.parse(raw) ?? {}) as Record<string, any>;
      const isApproved = parsed?.metadata?.status === "approved";
      if (isApproved && body.confirmRevokeApproval !== true) {
        return sendJson(409, { success: false, code: "APPROVAL_WOULD_BE_REVOKED", error: "This project is approved. Resetting it withdraws approval and restores the blank 7-stage starter." }), true;
      }
      const existingName = String(parsed?.site?.name ?? "").trim();
      const requestedName = typeof body.name === "string" ? body.name.trim() : "";
      const projectName = requestedName || existingName || path.basename(workspace) || "My Site";
      const freshYaml = buildStarterSiteSpecYaml(projectName);
      const tmpFile = `${specFile}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmpFile, freshYaml, "utf8");
      fs.renameSync(tmpFile, specFile);
      const notesPath = path.join(workspace, ".sitespec", "notes");
      if (fs.existsSync(notesPath)) {
        fs.rmSync(notesPath, { recursive: true, force: true });
      }
      // Stop any running dev servers and remove generated site/ and cms/ directories for a true blank slate
      try {
        const orch = ProcessOrchestrator.getInstance(workspace);
        if (orch.getWorkspaceDir() === path.resolve(workspace)) {
          orch.stopAllSync();
        }
      } catch {
        // Ignore if orchestrator not running
      }
      for (const genDir of [path.join(workspace, "site"), path.join(workspace, "cms")]) {
        if (fs.existsSync(genDir)) {
          fs.rmSync(genDir, { recursive: true, force: true });
        }
      }
      return sendJson(200, { success: true, reset: true, projectName, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/edit" && req.method === "POST") {
      const ops = checkOps(body.ops);
      const result = unwrapEdit(new SpecEditor(specFile).apply(ops, { confirmRevokeApproval: body.confirmRevokeApproval === true, ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined }));
      return sendJson(200, { success: true, changed: result.changed, revokedApproval: result.revokedApproval, introducedWarnings: result.introducedWarnings, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/pages/add" && req.method === "POST") {
      const result = addPage(specFile, {
        title: body.title,
        path: body.path,
        purpose: body.purpose,
        rationale: body.rationale,
        inPrimaryNav: body.inPrimaryNav !== false,
        audienceIds: Array.isArray(body.audienceIds) ? body.audienceIds.map(String) : undefined,
        goalIds: Array.isArray(body.goalIds) ? body.goalIds.map(String) : undefined,
        evidenceIds: Array.isArray(body.evidenceIds) ? body.evidenceIds.map(String) : undefined,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(201, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/pages/remove" && req.method === "POST") {
      const result = removePage(specFile, {
        pageId: body.pageId,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/pages/reorder" && req.method === "POST") {
      const result = reorderPages(
        specFile,
        { from: Number(body.from), to: Number(body.to) },
        { ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined, confirmRevokeApproval: body.confirmRevokeApproval === true }
      );
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/pages/nav" && req.method === "POST") {
      const result = setPagePrimaryNav(specFile, {
        pageId: body.pageId,
        include: body.include === true,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/sections/add" && req.method === "POST") {
      const result = addSectionToPage(specFile, {
        pageId: body.pageId,
        componentType: body.componentType,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(201, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/content-types/add" && req.method === "POST") {
      const result = addContentType(specFile, {
        name: body.name,
        pluralName: body.pluralName,
        kind: body.kind,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(201, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/content-types/remove" && req.method === "POST") {
      const result = removeContentType(specFile, {
        contentTypeId: body.contentTypeId,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/content-types/fields/add" && req.method === "POST") {
      const result = addContentField(specFile, {
        contentTypeId: body.contentTypeId,
        label: body.label,
        id: body.id,
        type: body.type,
        required: body.required === true,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(201, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/content-types/fields/remove" && req.method === "POST") {
      const result = removeContentField(specFile, {
        contentTypeId: body.contentTypeId,
        fieldId: body.fieldId,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/seed-entries/upsert" && req.method === "POST") {
      const result = upsertSeedEntry(specFile, {
        contentTypeId: body.contentTypeId,
        entryId: body.entryId,
        values: body.values,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/seed-entries/remove" && req.method === "POST") {
      const result = removeSeedEntry(specFile, {
        contentTypeId: body.contentTypeId,
        entryId: body.entryId,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/assets/upsert" && req.method === "POST") {
      const result = upsertAsset(specFile, {
        id: body.id,
        kind: body.kind,
        logicalPath: body.logicalPath,
        altText: body.altText,
        width: body.width !== undefined && body.width !== "" ? Number(body.width) : undefined,
        height: body.height !== undefined && body.height !== "" ? Number(body.height) : undefined,
        bindTo: body.bindTo || undefined,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/assets/remove" && req.method === "POST") {
      const result = removeAsset(specFile, {
        assetId: body.assetId,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/assets/bind" && req.method === "POST") {
      const result = setAssetBinding(specFile, {
        slot: body.slot,
        assetId: body.assetId,
        confirmRevokeApproval: body.confirmRevokeApproval === true,
        ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined
      });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/approve" && req.method === "POST") {
      const result = approveProject(specFile, { approvedBy: body.approvedBy, ifMatch: typeof body.ifMatch === "string" ? body.ifMatch : undefined });
      return sendJson(200, { success: true, ...result, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/generate" && req.method === "POST") {
      const draft = body.draft === true;
      // The same rules as the CLI. A refusal lists exactly what is open, so the screen can show it.
      const gate = evaluateGenerationGate(fs.readFileSync(specFile, "utf8"), { draft });
      if (!gate.ok) return sendJson(422, { success: false, code: "GATE_REFUSED", error: "The specification did not pass the generation gate.", problems: gate.blockers.map((b) => ({ message: b })) }), true;
      const outDir = path.join(workspace, "site");
      const built = await runGenerateCommand({ specFile, outDir, draft });
      const cmsDir = path.join(workspace, "cms");
      try {
        const spec = parseSiteSpec(fs.readFileSync(specFile, "utf8")) as any;
        await new PayloadCMSAdapter().generate(spec, { outDir: cmsDir });
        const cmsEnvPath = path.join(cmsDir, ".env");
        if (!fs.existsSync(cmsEnvPath)) {
          fs.writeFileSync(
            cmsEnvPath,
            `DATABASE_URI=file:./payload.db\nPAYLOAD_SECRET=sitespec-dev-secret-${Date.now()}\nFRONTEND_URL=http://localhost:4321\n`,
            "utf8"
          );
        }
      } catch {
        // Non-blocking: web generation still succeeded
      }
      return sendJson(200, { success: built.success, draft: built.draft, outDir, cmsDir, notices: gate.notices }), true;
    }

    if (url.pathname === "/api/studio/project/client-content" && req.method === "GET") {
      const model = buildProjectModel(specFile);
      return sendJson(200, { success: true, clientContent: model.clientContent }), true;
    }

    if (url.pathname === "/api/studio/project/client-content" && req.method === "POST") {
      const pageId = typeof body.pageId === "string" ? body.pageId.trim() : "";
      if (!pageId) throw new BadRequest("pageId is required.");
      const rawContent = typeof body.rawContent === "string" ? body.rawContent : "";
      const notes = typeof body.notes === "string" ? body.notes : undefined;
      upsertClientPageContent(specFile, pageId, rawContent, notes);
      return sendJson(200, { success: true, project: buildProjectModel(specFile) }), true;
    }

    if (url.pathname === "/api/studio/project/synthesize-site" && req.method === "POST") {
      const apply = body.apply !== false;
      const alsoGenerate = body.generate === true;
      const synthesis = await synthesizeSiteFromClientContent({ specFile, apply });
      let generated: { success: boolean; draft: boolean; outDir: string } | undefined;
      if (apply && alsoGenerate) {
        const outDir = path.join(workspace, "site");
        const built = await runGenerateCommand({ specFile, outDir, draft: true });
        generated = { success: built.success, draft: built.draft, outDir };
      }
      return sendJson(200, { success: true, synthesis, project: buildProjectModel(specFile), generated }), true;
    }

    if (url.pathname === "/api/studio/project/preview" && (req.method === "POST" || req.method === "GET")) {
      if (req.method === "GET") return sendJson(200, { success: true, preview: ctx.previews.status(specFile) ?? null }), true;
      if (body.action === "stop") return sendJson(200, { success: true, stopped: await ctx.previews.stop(specFile) }), true;
      if (body.action !== "start") throw new BadRequest('action must be "start" or "stop".');
      return sendJson(200, { success: true, preview: await ctx.previews.start(specFile) }), true;
    }

    return sendJson(404, { success: false, code: "NOT_FOUND", error: "Unknown project route." }), true;
  } catch (err) {
    if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON()), true;
    if (err instanceof ActionInputError) return sendJson(err.status, { success: false, code: err.code, error: err.message }), true;
    if (err instanceof ClientContentRequiredError) return sendJson(422, { success: false, code: err.code, error: err.message, report: err.report }), true;
    if (err instanceof NotReadyError) return sendJson(422, { success: false, code: "NOT_READY", error: err.message, problems: err.problems }), true;
    if (err instanceof BadRequest) return sendJson(400, { success: false, code: err.code, error: err.message }), true;
    return sendJson(500, { success: false, error: (err as Error).message }), true;
  }
}
