import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import { SpecEditor, diffToOps } from "../blueprint/spec-editor.js";
import { StudioEditError, unwrapEdit } from "./edit-errors.js";
import { handleProjectRoute } from "./project-routes.js";
import { buildProjectModel } from "./project-model.js";
import { initializeSiteSpec } from "../cli/init-command.js";
import { handleAssistantRoute, AssistantState } from "./assistant-routes.js";
import { PreviewManager } from "./preview-manager.js";
import type { LivePreviewOptions } from "../preview/live-preview.js";
import type { LlmProvider } from "../ai/llm-provider.js";
import { parseSiteSpec } from "../canonical/serializer.js";
import { ProcessOrchestrator } from "./process-orchestrator.js";
import { RefinementAssistantService } from "@sitespec/refinement-assistant";
import { StudioTokenModifier } from "./token-modifier.js";
import { NodeMutator } from "./node-mutator.js";
import { CMSDriftDetector } from "./cms-drift-detector.js";
import { StudioDeploymentCoordinator } from "./deployment-coordinator.js";

export interface StudioServerOptions {
  port?: number;
  /** Interface to listen on. Defaults to loopback, so the Studio is not reachable from the network. */
  host?: string;
  /** The model the research assistant talks to. Defaults to Anthropic with the person's own key; tests pass a fake. */
  llmProvider?: LlmProvider;
  /** Overrides for the live preview the Studio starts (tests turn the dev server off). */
  previewOptions?: Partial<LivePreviewOptions>;
  /** Extra browser origins allowed to make changing requests. None by default: the Studio's own page is same-origin. */
  allowedOrigins?: string[];
  outDir?: string;
  workspaceDir?: string;
}

export function startStudioServer(options: StudioServerOptions = {}): http.Server {
  const port = options.port || 3456;
  const bindHost = options.host ?? "127.0.0.1";
  const assistantState = new AssistantState({ provider: options.llmProvider });
  const previews = new PreviewManager(options.previewOptions);
  const loopbackOnly = ["127.0.0.1", "localhost", "::1"].includes(bindHost);
  
  // Detect workspace directory: explicit option, or current working dir if sitespec.yaml exists, or check demo-sites/my-headless-corp / my-headless-corp
  let activeWorkspaceDir = options.workspaceDir
    ? path.resolve(options.workspaceDir)
    : fs.existsSync(path.resolve(process.cwd(), "sitespec.yaml"))
      ? process.cwd()
      : fs.existsSync(path.resolve(process.cwd(), "demo-sites/my-headless-corp/sitespec.yaml"))
        ? path.resolve(process.cwd(), "demo-sites/my-headless-corp")
        : fs.existsSync(path.resolve(process.cwd(), "my-headless-corp/sitespec.yaml"))
          ? path.resolve(process.cwd(), "my-headless-corp")
          : process.cwd();

  const orchestrator = ProcessOrchestrator.getInstance(activeWorkspaceDir);

  // Helper to discover all projects containing sitespec.yaml in the workspace root and sibling project folders
  function discoverProjects(rootDir: string = process.cwd()) {
    const projects: Array<{ dir: string; name: string; brandName?: string; archetype?: string; primaryDomain?: string; isCurrent: boolean }> = [];
    const currentDir = orchestrator.getWorkspaceDir();

    const scanSet = new Set<string>([path.resolve(rootDir), path.resolve(currentDir)]);
    const addSubdirs = (base: string, includeDemosNested: boolean) => {
      try {
        const entries = fs.readdirSync(base, { withFileTypes: true });
        for (const ent of entries) {
          if (ent.isDirectory() && !ent.name.startsWith(".") && ent.name !== "node_modules" && ent.name !== "dist" && ent.name !== "tmp") {
            const subDir = path.resolve(base, ent.name);
            scanSet.add(subDir);
            if (includeDemosNested && (ent.name === "demo-sites" || ent.name === "demos")) {
              try {
                const subEntries = fs.readdirSync(subDir, { withFileTypes: true });
                for (const subEnt of subEntries) {
                  if (subEnt.isDirectory() && !subEnt.name.startsWith(".")) {
                    scanSet.add(path.resolve(subDir, subEnt.name));
                  }
                }
              } catch {
                // ignore unreadable subdirectories
              }
            }
          }
        }
      } catch {
        // directory read failure fallback
      }
    };

    addSubdirs(rootDir, true);
    // Also scan sibling directories of the current workspace so newly created projects appear immediately
    if (fs.existsSync(path.join(currentDir, "sitespec.yaml"))) {
      addSubdirs(path.dirname(currentDir), false);
    } else {
      addSubdirs(currentDir, false);
    }

    for (const d of scanSet) {
      const specPath = path.join(d, "sitespec.yaml");
      if (fs.existsSync(specPath)) {
        try {
          const raw = fs.readFileSync(specPath, "utf8");
          const parsed = YAML.parse(raw);
          const name = parsed?.site?.name || parsed?.business?.brandName || path.basename(d);
          const brandName = parsed?.business?.brandName || name;
          const rawIndustry = typeof parsed?.business?.industry === "string" ? parsed.business.industry.trim() : "";
          const archetype = rawIndustry && !/^TODO/i.test(rawIndustry) ? rawIndustry : "";
          const primaryDomain = parsed?.site?.primaryDomain || "";

          projects.push({
            dir: d,
            name,
            brandName,
            archetype,
            primaryDomain,
            isCurrent: path.resolve(d) === path.resolve(currentDir)
          });
        } catch {
          projects.push({
            dir: d,
            name: path.basename(d),
            isCurrent: path.resolve(d) === path.resolve(currentDir)
          });
        }
      }
    }

    return projects;
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);

    // The Studio edits files on disk, so it only answers requests that come from its own page.
    //  - A Host header that is not loopback is refused (DNS rebinding lets a hostile site reach a local server).
    //  - A changing request from another origin is refused (any web page can send a request to localhost).
    //  - No CORS headers are sent, so other sites cannot read responses either.
    if (loopbackOnly) {
      const hostname = String(req.headers.host || "").toLowerCase().replace(/:\d+$/, "").replace(/^\[|\]$/g, "");
      if (!["localhost", "127.0.0.1", "::1"].includes(hostname)) {
        res.writeHead(421, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "Unexpected Host header.", code: "BAD_HOST" }));
        return;
      }
    }
    const changing = !["GET", "HEAD", "OPTIONS"].includes(req.method || "GET");
    const origin = req.headers.origin;
    if (changing && origin && origin !== `http://${req.headers.host}` && !(options.allowedOrigins ?? []).includes(origin)) {
      res.writeHead(403, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Cross-origin requests that change files are refused.", code: "BAD_ORIGIN" }));
      return;
    }

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    // Helper to send JSON
    const sendJson = (status: number, data: any) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(data));
    };

    // Helper to read request body
    const readBody = (): Promise<string> => {
      return new Promise((resolve, reject) => {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", () => resolve(body));
        req.on("error", reject);
      });
    };

    if (url.pathname === "/studio/project-panel.js" && req.method === "GET") {
      try {
        const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "project-panel.client.js");
        res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store" });
        res.end(fs.readFileSync(file, "utf8"));
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
      return;
    }

    // The research assistant (bring your own key): notes in, verified finding proposals out.
    if (await handleAssistantRoute({ req, url, workspaceDir: orchestrator.getWorkspaceDir(), state: assistantState, readBody, sendJson })) return;

    // The staged project workflow: read the project, edit it, approve it.
    if (await handleProjectRoute({ req, url, previews, workspaceDir: orchestrator.getWorkspaceDir(), readBody, sendJson })) return;

    // Feature 034: Serve Preview Bridge Script
    if (url.pathname === "/sitespec-preview-bridge.js" && req.method === "GET") {
      try {
        const bridgePath = path.resolve(__dirname || process.cwd(), "preview-bridge.js");
        const altBridgePath = path.resolve(process.cwd(), "src/studio/preview-bridge.js");
        const actualPath = fs.existsSync(bridgePath) ? bridgePath : altBridgePath;
        if (fs.existsSync(actualPath)) {
          const content = fs.readFileSync(actualPath, "utf8");
          res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
          res.end(content);
          return;
        }
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // Feature 034: In-Context Spec Node Endpoints
    if (url.pathname === "/api/studio/spec-node/get" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const mutator = new NodeMutator(targetDir);
        const nodeState = mutator.getNode(body.pointer);
        return sendJson(200, { success: true, node: nodeState });
      } catch (err: any) {
        return sendJson(400, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/spec-node/update" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const mutator = new NodeMutator(targetDir);
        const result = mutator.updateNode(body.path, body.value, { confirmRevokeApproval: body.confirmRevokeApproval, ifMatch: body.ifMatch });
        return sendJson(200, result);
      } catch (err: any) {
        if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON());
        return sendJson(400, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/spec-node/reorder" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const mutator = new NodeMutator(targetDir);
        const result = mutator.reorderNodes(body.pageSlug, body.fromIndex, body.toIndex, { confirmRevokeApproval: body.confirmRevokeApproval, ifMatch: body.ifMatch });
        return sendJson(200, result);
      } catch (err: any) {
        if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON());
        return sendJson(400, { success: false, error: err.message });
      }
    }

    // Feature 035: Bidirectional CMS Sync & Drift Endpoints
    if (url.pathname === "/api/studio/cms/drift" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const detector = new CMSDriftDetector(targetDir);
        const report = detector.computeDrift();
        return sendJson(200, report);
      } catch (err: any) {
        return sendJson(500, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/cms/reconcile" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const detector = new CMSDriftDetector(targetDir);
        const actions = Array.isArray(body.actions) ? body.actions : [];
        const result = detector.reconcileSpec(actions, { confirmRevokeApproval: body.confirmRevokeApproval, ifMatch: body.ifMatch });
        return sendJson(200, result);
      } catch (err: any) {
        if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON());
        return sendJson(400, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/cms/sync" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        return sendJson(200, {
          success: true,
          acknowledged: true,
          event: body.event || "update",
          collection: body.collection,
          timestamp: Date.now()
        });
      } catch (err: any) {
        return sendJson(400, { success: false, error: err.message });
      }
    }

    // Feature 037: Deployment & Edge Pipeline Endpoints
    if (url.pathname === "/api/studio/deploy/preflight" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const coordinator = new StudioDeploymentCoordinator(targetDir);
        const report = coordinator.runPreflightAudit();
        return sendJson(200, { success: true, report });
      } catch (err: any) {
        return sendJson(500, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/deploy/trigger" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const coordinator = new StudioDeploymentCoordinator(targetDir);
        const result = await coordinator.triggerDeployment(body);
        return sendJson(result.success ? 200 : 422, result);
      } catch (err: any) {
        return sendJson(500, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/deploy/history" && req.method === "GET") {
      try {
        const queryDir = url.searchParams.get("dir") || orchestrator.getWorkspaceDir();
        const coordinator = new StudioDeploymentCoordinator(queryDir);
        const history = coordinator.getDeploymentHistory();
        return sendJson(200, { success: true, deployments: history });
      } catch (err: any) {
        return sendJson(500, { success: false, error: err.message });
      }
    }

    // 0. API: Project Switcher & Multi-Project Creation Endpoints
    if (url.pathname === "/api/studio/projects" && req.method === "GET") {
      try {
        const projects = discoverProjects();
        return sendJson(200, {
          success: true,
          currentWorkspace: orchestrator.getWorkspaceDir(),
          projects
        });
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    if (url.pathname === "/api/studio/projects/create" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const name = String(body.name ?? "").trim();
        if (name.length < 1 || name.length > 120) {
          return sendJson(400, { success: false, code: "BAD_REQUEST", error: "Give the new project a name (1 to 120 characters)." });
        }

        const rawFolder = String(body.folder ?? "").trim();
        if (rawFolder && /[\\/]|(\.\.)/.test(rawFolder)) {
          return sendJson(400, { success: false, code: "INVALID_FOLDER", error: "Folder name cannot contain slashes or '..'." });
        }
        const folderSource = rawFolder || name;
        const folderSlug = folderSource
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 48);
        if (!folderSlug) {
          return sendJson(400, { success: false, code: "INVALID_FOLDER", error: "Folder name must include at least one letter or number." });
        }

        const currentDir = orchestrator.getWorkspaceDir();
        const baseDir = body.baseDir
          ? path.resolve(String(body.baseDir))
          : fs.existsSync(path.join(currentDir, "sitespec.yaml"))
            ? path.dirname(currentDir)
            : currentDir;
        const targetDir = path.resolve(baseDir, folderSlug);
        const rel = path.relative(baseDir, targetDir);
        if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
          return sendJson(400, { success: false, code: "INVALID_FOLDER", error: "Invalid project folder path." });
        }

        const specFile = path.join(targetDir, "sitespec.yaml");
        if (fs.existsSync(specFile)) {
          return sendJson(409, {
            success: false,
            code: "SPEC_EXISTS",
            error: `A project already exists in folder "${folderSlug}". Choose a different folder name.`
          });
        }

        initializeSiteSpec({ name, outDir: targetDir });
        orchestrator.setWorkspaceDir(targetDir);
        const status = orchestrator.getStatus();
        const projects = discoverProjects();

        return sendJson(201, {
          success: true,
          currentWorkspace: targetDir,
          folder: folderSlug,
          projectName: name,
          status,
          projects,
          project: buildProjectModel(specFile)
        });
      } catch (err: any) {
        return sendJson(400, { success: false, error: err.message });
      }
    }

    // Helper guard: ensure archive/delete only ever touches a standalone project folder, never the repo root.
    const validateRemovableProjectDir = (rawDir: unknown): { targetDir: string; specFile: string; projectName: string } | { error: string; status: number; code: string } => {
      const targetDir = path.resolve(String(rawDir || orchestrator.getWorkspaceDir()));
      const specFile = path.join(targetDir, "sitespec.yaml");
      if (!fs.existsSync(targetDir) || !fs.existsSync(specFile)) {
        return { status: 404, code: "NO_SPEC", error: "Selected folder does not contain a sitespec.yaml project." };
      }
      if (targetDir === path.resolve(process.cwd()) || fs.existsSync(path.join(targetDir, ".git"))) {
        return { status: 403, code: "PROTECTED_WORKSPACE", error: "Cannot archive or delete the repository root folder." };
      }
      const pkgPath = path.join(targetDir, "package.json");
      if (fs.existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
          if (pkg?.name === "@sitespec/core") {
            return { status: 403, code: "PROTECTED_WORKSPACE", error: "Cannot archive or delete the SiteSpec core workspace." };
          }
        } catch {
          // ignore unreadable package.json
        }
      }
      let projectName = path.basename(targetDir);
      try {
        const parsed = YAML.parse(fs.readFileSync(specFile, "utf8"));
        projectName = String(parsed?.site?.name || parsed?.business?.brandName || projectName);
      } catch {
        // fallback to folder name
      }
      return { targetDir, specFile, projectName };
    };

    const switchAfterRemoval = (removedDir: string) => {
      const parentDir = path.dirname(removedDir);
      orchestrator.setWorkspaceDir(parentDir);
      const remaining = discoverProjects();
      const next = remaining.find((p) => path.resolve(p.dir) !== path.resolve(removedDir));
      if (next) {
        orchestrator.setWorkspaceDir(next.dir);
      }
      const status = orchestrator.getStatus();
      const projects = discoverProjects();
      return {
        currentWorkspace: orchestrator.getWorkspaceDir(),
        projectName: next ? next.name : status.projectName,
        status,
        projects
      };
    };

    if (url.pathname === "/api/studio/projects/archive" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const check = validateRemovableProjectDir(body.dir);
        if ("error" in check) return sendJson(check.status, { success: false, code: check.code, error: check.error });

        await previews.stop(check.specFile);
        const archiveRoot = path.join(path.dirname(check.targetDir), ".sitespec-archive");
        fs.mkdirSync(archiveRoot, { recursive: true });
        const archivedDir = path.join(archiveRoot, `${path.basename(check.targetDir)}-${Date.now()}`);
        fs.renameSync(check.targetDir, archivedDir);

        const nextState = switchAfterRemoval(check.targetDir);
        return sendJson(200, {
          success: true,
          action: "archived",
          archivedName: check.projectName,
          archivedTo: archivedDir,
          ...nextState
        });
      } catch (err: any) {
        return sendJson(500, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/projects/delete" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const check = validateRemovableProjectDir(body.dir);
        if ("error" in check) return sendJson(check.status, { success: false, code: check.code, error: check.error });

        const confirmName = String(body.confirmName ?? "").trim();
        if (confirmName.toLowerCase() !== check.projectName.trim().toLowerCase()) {
          return sendJson(400, {
            success: false,
            code: "CONFIRM_MISMATCH",
            error: `Type "${check.projectName}" exactly to confirm permanent deletion.`
          });
        }

        await previews.stop(check.specFile);
        fs.rmSync(check.targetDir, { recursive: true, force: true });

        const nextState = switchAfterRemoval(check.targetDir);
        return sendJson(200, {
          success: true,
          action: "deleted",
          deletedName: check.projectName,
          ...nextState
        });
      } catch (err: any) {
        return sendJson(500, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/switch-project" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const { dir } = JSON.parse(bodyStr);
        if (!dir || !fs.existsSync(dir)) {
          return sendJson(400, { error: `Invalid project directory: ${dir}` });
        }
        const resolved = path.resolve(dir);
        const specFile = path.join(resolved, "sitespec.yaml");
        if (!fs.existsSync(specFile)) {
          return sendJson(400, { error: `Target directory does not contain a sitespec.yaml: ${resolved}` });
        }

        // Stop current servers, switch active workspace
        orchestrator.setWorkspaceDir(resolved);
        const status = orchestrator.getStatus();
        const projects = discoverProjects();

        return sendJson(200, {
          success: true,
          message: `Switched project workspace to ${resolved}`,
          currentWorkspace: resolved,
          projectName: status.projectName,
          status,
          projects
        });
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // 1. API: Orchestrator Status
    if (url.pathname === "/api/orchestrator/status" && req.method === "GET") {
      try {
        const queryDir = url.searchParams.get("dir");
        if (queryDir) {
          orchestrator.setWorkspaceDir(queryDir);
        }
        return sendJson(200, orchestrator.getStatus());
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // 2. API: Orchestrator Start
    if (url.pathname === "/api/orchestrator/start" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        if (body.workspaceDir) {
          orchestrator.setWorkspaceDir(body.workspaceDir);
        }
        const target = body.target || "all";
        await orchestrator.start(target);
        return sendJson(200, { success: true, message: `Starting ${target} server(s)...`, status: orchestrator.getStatus() });
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // 3. API: Orchestrator Stop
    if (url.pathname === "/api/orchestrator/stop" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        if (body.workspaceDir) {
          orchestrator.setWorkspaceDir(body.workspaceDir);
        }
        const target = body.target || "all";
        await orchestrator.stop(target);
        return sendJson(200, { success: true, message: `Stopped ${target} server(s).`, status: orchestrator.getStatus() });
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // 4. API: AI Refine Prompt
    if (url.pathname === "/api/refine" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const { prompt, workspaceDir } = JSON.parse(bodyStr);
        const targetDir = workspaceDir ? path.resolve(workspaceDir) : orchestrator.getWorkspaceDir();
        const specPath = path.join(targetDir, "sitespec.yaml");

        if (!fs.existsSync(specPath)) {
          return sendJson(404, { error: `sitespec.yaml not found at ${specPath}` });
        }

        const specYaml = fs.readFileSync(specPath, "utf8");
        const currentSpec = parseSiteSpec(specYaml);
        const assistant = new RefinementAssistantService();
        const { proposal, impactReport } = await assistant.requestRefinement(
          prompt,
          currentSpec,
          "v1.0.0",
          "Studio User"
        );

        return sendJson(200, {
          success: true,
          proposalId: proposal.id,
          title: proposal.summary || "Specification Refinement",
          rationale: proposal.proposedOperations?.[0]?.rationale || "Proposed changes based on your prompt.",
          impactedRoutes: ["/"],
          impactedBlocks: proposal.proposedOperations?.map(o => o.target) || [],
          proposedSpec: currentSpec
        });
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // 5. API: Studio Design Tokens GET
    if (url.pathname === "/api/studio/tokens" && req.method === "GET") {
      try {
        const queryDir = url.searchParams.get("dir") || orchestrator.getWorkspaceDir();
        const modifier = new StudioTokenModifier(queryDir);
        return sendJson(200, { success: true, tokens: modifier.getTokens() });
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // 6. API: Studio Design Tokens POST
    if (url.pathname === "/api/studio/tokens" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir ? path.resolve(body.workspaceDir) : orchestrator.getWorkspaceDir();
        const modifier = new StudioTokenModifier(targetDir);
        const result = modifier.updateTokens(body.tokens || {}, { confirmRevokeApproval: body.confirmRevokeApproval, ifMatch: body.ifMatch });
        return sendJson(200, result);
      } catch (err: any) {
        if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON());
        return sendJson(500, { error: err.message });
      }
    }

    // 5. API: AI Refine Apply
    if (url.pathname === "/api/refine/apply" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const { proposedSpec, workspaceDir, confirmRevokeApproval, ifMatch } = JSON.parse(bodyStr);
        const targetDir = workspaceDir ? path.resolve(workspaceDir) : orchestrator.getWorkspaceDir();
        const specPath = path.join(targetDir, "sitespec.yaml");

        // Apply only what differs from the spec on disk, through the editor, instead of replacing the whole file
        // with whatever JSON the client sent. That keeps comments, validates the result and protects approvals.
        const editor = new SpecEditor(specPath);
        const { spec: current } = editor.read();
        const ops = diffToOps(current, proposedSpec);
        const result = unwrapEdit(editor.apply(ops, { confirmRevokeApproval, ifMatch }));

        return sendJson(200, {
          success: true,
          message: result.changed ? "Specification updated on disk." : "The specification already matches the proposal.",
          specPath,
          changed: result.changed,
          revokedApproval: result.revokedApproval,
          etag: result.etag
        });
      } catch (err: any) {
        if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON());
        return sendJson(500, { error: err.message });
      }
    }

    // 7. Serve HTML UI
    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      const currentStatus = orchestrator.getStatus();
      const hasWorkspace = fs.existsSync(path.join(orchestrator.getWorkspaceDir(), "sitespec.yaml"));
      const initialProjects = discoverProjects();
      res.end(getStudioHtml(currentStatus, hasWorkspace, initialProjects));
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  });

  server.listen(port, bindHost, () => {
    console.log(`\n✨ SiteSpec Studio running at http://localhost:${port}`);
    console.log(`👉 Open the URL in your browser to manage, preview, and build your site.\n`);
  });

  // Previews started from the Studio stop with it.
  server.on("close", () => void previews.stopAll());

  return server;
}

function getStudioHtml(initialStatus: any, hasWorkspace: boolean, initialProjects: any[] = []): string {
  const wsDir = initialStatus.workspaceDir;
  const prjName = initialStatus.projectName;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SiteSpec Studio & Project Hub</title>
  <style>
    :root {
      --primary: #3b82f6;
      --primary-hover: #2563eb;
      --bg: #0b0f19;
      --surface: #131b2e;
      --surface-light: #1e293b;
      --border: #22304d;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      height: 100%;
      margin: 0;
      padding: 0;
      overflow: hidden;
    }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', system-ui, sans-serif;
      background: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
    }
    header {
      padding: 0.75rem 1.5rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(19, 27, 46, 0.95);
      backdrop-filter: blur(12px);
      flex-shrink: 0;
      z-index: 50;
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    .logo {
      font-size: 1.25rem;
      font-weight: 800;
      letter-spacing: -0.025em;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .badge {
      background: rgba(59, 130, 246, 0.15);
      color: var(--primary);
      font-size: 0.75rem;
      padding: 0.25rem 0.6rem;
      border-radius: 9999px;
      border: 1px solid rgba(59, 130, 246, 0.3);
      font-weight: 600;
    }
    .workspace-indicator {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: var(--text-muted);
      background: rgba(255,255,255,0.04);
      padding: 0.3rem 0.65rem 0.3rem 0.85rem;
      border-radius: 8px;
      border: 1px solid var(--border);
      position: relative;
      cursor: pointer;
      user-select: none;
      transition: all 0.2s ease;
    }
    .workspace-indicator:hover {
      background: rgba(255,255,255,0.08);
      border-color: rgba(59, 130, 246, 0.4);
    }
    .workspace-indicator strong {
      color: #fff;
      font-weight: 600;
    }
    .project-switcher-menu {
      display: none;
      position: absolute;
      top: calc(100% + 8px);
      left: 0;
      width: 320px;
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 12px;
      box-shadow: 0 20px 45px rgba(0,0,0,0.6);
      padding: 0.75rem;
      z-index: 1000;
      flex-direction: column;
      gap: 0.5rem;
    }
    .project-switcher-menu.active {
      display: flex;
    }
    .project-switcher-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.25rem 0.5rem 0.5rem 0.5rem;
      border-bottom: 1px solid var(--border);
    }
    .project-switcher-title {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      font-weight: 700;
    }
    .project-list {
      max-height: 240px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .project-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.6rem 0.75rem;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: #fff;
      cursor: pointer;
      transition: all 0.15s ease;
      text-align: left;
    }
    .project-item:hover {
      background: var(--surface-light);
      border-color: rgba(59, 130, 246, 0.3);
    }
    .project-item.active {
      background: rgba(59, 130, 246, 0.15);
      border-color: var(--primary);
    }
    .project-item-name {
      font-size: 0.85rem;
      font-weight: 600;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .project-item-meta {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .project-switcher-footer {
      padding-top: 0.5rem;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: flex-end;
    }
    .server-controls {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      position: relative;
    }
    .dev-tools-wrap {
      position: relative;
    }
    .dev-tools-menu {
      display: none;
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 280px;
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 12px;
      box-shadow: 0 20px 45px rgba(0,0,0,0.6);
      padding: 0.85rem;
      z-index: 1000;
      flex-direction: column;
      gap: 0.65rem;
    }
    .dev-tools-menu.active {
      display: flex;
    }
    .dev-tools-section-title {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      font-weight: 700;
    }
    .dev-tools-pills {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }
    .new-project-error {
      display: none;
      border: 1px solid #7f1d1d;
      background: #2a1111;
      color: #fca5a5;
      border-radius: 8px;
      padding: 0.65rem 0.8rem;
      font-size: 0.85rem;
    }
    .new-project-error.active {
      display: block;
    }
    .status-pill {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.35rem 0.7rem;
      border-radius: 9999px;
      font-size: 0.8rem;
      font-weight: 600;
      background: var(--surface-light);
      border: 1px solid var(--border);
    }
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
    .status-running { color: var(--success); }
    .status-running .status-dot { background: var(--success); box-shadow: 0 0 8px var(--success); }
    .status-stopped { color: var(--danger); }
    .status-stopped .status-dot { background: var(--danger); }
    .status-starting { color: var(--warning); }
    .status-starting .status-dot { background: var(--warning); animation: pulse 1s infinite; }
    @keyframes pulse { 0% { opacity: 0.4; } 50% { opacity: 1; } 100% { opacity: 0.4; } }

    .btn {
      padding: 0.45rem 0.9rem;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      border: none;
      transition: all 0.15s ease;
      text-decoration: none;
    }
    .btn-primary { background: var(--primary); color: #fff; }
    .btn-primary:hover { background: var(--primary-hover); }
    .btn-danger { background: #dc2626; color: #fff; }
    .btn-danger:hover { background: #b91c1c; }
    .btn-secondary { background: var(--surface-light); color: var(--text); border: 1px solid var(--border); }
    .btn-secondary:hover { background: #28374f; }

    /* Navigation tabs */
    .tab-bar {
      display: flex;
      gap: 0.5rem;
      padding: 0.4rem 1.5rem;
      background: rgba(19, 27, 46, 0.6);
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }
    .tab-btn {
      padding: 0.4rem 0.85rem;
      border-radius: 6px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      background: transparent;
      color: var(--text-muted);
      border: none;
    }
    .tab-btn.active {
      color: #fff;
      background: var(--surface-light);
    }

    /* Main Viewport Container */
    main {
      flex: 1;
      height: 100%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .tab-content {
      display: none;
      flex: 1;
      height: 100%;
      min-height: 0;
      overflow: hidden;
    }
    .tab-content.active {
      display: flex;
      flex-direction: column;
    }

    /* Project Hub / Live Preview Tab */
    .hub-layout {
      flex: 1;
      height: 100%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .hub-toolbar {
      padding: 0.4rem 1.5rem;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
    }
    .preview-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .viewport-controls {
      display: flex;
      background: var(--surface-light);
      padding: 0.2rem;
      border-radius: 6px;
      border: 1px solid var(--border);
    }
    .viewport-btn {
      padding: 0.35rem 0.7rem;
      border-radius: 4px;
      font-size: 0.8rem;
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
    }
    .viewport-btn.active {
      background: var(--primary);
      color: #fff;
      font-weight: 600;
    }
    .preview-frame-container {
      flex: 1;
      height: 100%;
      min-height: 0;
      background: #060911;
      display: flex;
      justify-content: center;
      align-items: stretch;
      padding: 0;
      overflow: hidden;
      position: relative;
    }
    .preview-frame-wrapper {
      width: 100%;
      height: 100%;
      max-width: 1280px;
      background: #fff;
      border-radius: 0;
      box-shadow: none;
      border-left: 1px solid var(--border);
      border-right: 1px solid var(--border);
      border-top: none;
      border-bottom: none;
      overflow: hidden;
      transition: max-width 0.25s ease;
      display: flex;
      flex-direction: column;
      position: relative;
    }
    .preview-frame-wrapper iframe {
      width: 100%;
      height: 100%;
      flex: 1;
      border: none;
      background: #fff;
      display: block;
    }

    /* Inspector Drawer Styles */
    .inspector-drawer {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      width: 360px;
      background: #0f172a;
      border-left: 1px solid var(--border);
      box-shadow: -8px 0 24px rgba(0,0,0,0.5);
      z-index: 1000;
      display: none;
      flex-direction: column;
      transform: translateX(100%);
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .inspector-drawer.active {
      display: flex;
      transform: translateX(0);
    }
    .inspector-header {
      padding: 1rem 1.25rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #0b1120;
    }
    .inspector-header h4 {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 600;
      color: #f8fafc;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .inspector-body {
      flex: 1;
      overflow-y: auto;
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .inspector-breadcrumbs {
      font-size: 0.75rem;
      color: #94a3b8;
      display: flex;
      align-items: center;
      gap: 0.35rem;
      font-family: monospace;
      padding: 0.25rem 0.5rem;
      background: rgba(255,255,255,0.04);
      border-radius: 4px;
      word-break: break-all;
    }
    .inspector-field-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .inspector-field-group label {
      font-size: 0.8rem;
      font-weight: 500;
      color: #cbd5e1;
    }
    .inspector-field-group input,
    .inspector-field-group textarea,
    .inspector-field-group select {
      background: #1e293b;
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 0.5rem 0.75rem;
      color: #fff;
      font-size: 0.85rem;
      outline: none;
      transition: border-color 0.15s ease;
    }
    .inspector-field-group input:focus,
    .inspector-field-group textarea:focus,
    .inspector-field-group select:focus {
      border-color: #3b82f6;
    }
    .inspector-actions {
      padding: 1rem 1.25rem;
      border-top: 1px solid var(--border);
      display: flex;
      gap: 0.5rem;
      background: #0b1120;
    }
    .offline-placeholder {
      flex: 1;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      color: var(--text-muted);
      text-align: center;
      padding: 2rem;
      background: var(--surface);
    }

    /* Refine Drawer / Bar */
    .refine-bar {
      padding: 0.85rem 1.75rem;
      background: var(--surface);
      border-top: 1px solid var(--border);
      display: flex;
      gap: 1rem;
      align-items: center;
      flex-shrink: 0;
      z-index: 20;
    }
    .refine-input {
      flex: 1;
      height: 44px;
      background: var(--surface-light);
      border: 1px solid var(--border);
      color: #fff;
      padding: 0 1.25rem;
      border-radius: 8px;
      font-size: 0.95rem;
      font-family: inherit;
      transition: all 0.2s ease;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    }
    .refine-input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25);
      background: #22304d;
    }
    .refine-input::placeholder {
      color: var(--text-muted);
      opacity: 0.8;
    }
    .refine-bar .btn-primary {
      height: 44px;
      padding: 0 1.5rem;
      font-size: 0.92rem;
      border-radius: 8px;
      white-space: nowrap;
    }

    /* Proposal Modal */
    .modal-overlay {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.7);
      backdrop-filter: blur(4px);
      z-index: 100;
      justify-content: center;
      align-items: center;
    }
    .modal-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      width: 90%;
      max-width: 600px;
      max-height: 80vh;
      overflow: auto;
      padding: 1.5rem;
      box-shadow: 0 25px 50px rgba(0,0,0,0.5);
    }

    /* Logs drawer */
    .logs-drawer {
      display: none;
      height: 200px;
      background: #050811;
      border-top: 1px solid var(--border);
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.75rem;
      padding: 0.75rem;
      overflow-y: auto;
      color: #cbd5e1;
    }
    .logs-drawer.active { display: block; }

    /* SiteSpec Design System Toast & Dialog */
    .studio-toast-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 420px;
      pointer-events: none;
    }
    .studio-toast {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 18px;
      border-radius: 10px;
      background: #0f172a;
      border: 1px solid var(--border);
      box-shadow: 0 16px 36px rgba(0,0,0,0.45);
      color: #fff;
      font-size: 0.9rem;
      line-height: 1.4;
      animation: toastIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      transition: all 0.2s ease;
    }
    .studio-toast.toast-success { border-left: 4px solid #10b981; }
    .studio-toast.toast-error { border-left: 4px solid #ef4444; }
    .studio-toast.toast-warning { border-left: 4px solid #f59e0b; }
    .studio-toast.toast-info { border-left: 4px solid var(--primary); }
    .studio-toast-content { flex: 1; }
    .studio-toast-title { font-weight: 700; font-size: 0.85rem; margin-bottom: 2px; }
    .studio-toast-body { font-size: 0.82rem; color: #94a3b8; }
    .studio-toast-close {
      background: none;
      border: none;
      color: #64748b;
      cursor: pointer;
      font-size: 1.1rem;
      line-height: 1;
      padding: 2px;
    }
    .studio-toast-close:hover { color: #fff; }
    @keyframes toastIn {
      from { opacity: 0; transform: translateY(12px) scale(0.96); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* Studio Modal & Card Styling */
    .wizard-container {
      max-width: 860px;
      margin: 0 auto;
      padding: 2.5rem 1.5rem 4rem 1.5rem;
      width: 100%;
      overflow-y: auto;
    }
    .wizard-header {
      margin-bottom: 2rem;
      text-align: center;
    }
    .wizard-header h2 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #fff;
      margin-bottom: 0.5rem;
    }
    .wizard-header p {
      color: var(--text-muted);
      font-size: 0.95rem;
    }
    .wizard-steps-indicator {
      display: flex;
      justify-content: center;
      gap: 2rem;
      margin-bottom: 2.5rem;
    }
    .wizard-step-node {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-muted);
      cursor: pointer;
    }
    .wizard-step-node.active {
      color: #fff;
    }
    .wizard-step-node .step-badge {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--surface-light);
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
    }
    .wizard-step-node.active .step-badge {
      background: var(--primary);
      border-color: var(--primary);
      color: #fff;
      box-shadow: 0 0 12px rgba(59, 130, 246, 0.4);
    }
    .wizard-step-node.completed .step-badge {
      background: #10b981;
      border-color: #10b981;
      color: #fff;
    }
    .wizard-step-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      display: none;
      flex-direction: column;
      gap: 1.5rem;
    }
    .wizard-step-card.active {
      display: flex;
    }
    .wizard-form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .wizard-form-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text);
    }
    .wizard-form-group .hint {
      font-size: 0.78rem;
      color: var(--text-muted);
    }
    .wizard-input, .wizard-select, .wizard-textarea {
      background: var(--surface-light);
      border: 1px solid var(--border);
      color: #fff;
      padding: 0.65rem 1rem;
      border-radius: 6px;
      font-size: 0.9rem;
      font-family: inherit;
    }
    .wizard-input:focus, .wizard-select:focus, .wizard-textarea:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
    }
    .grid-options {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
    }
    .option-card {
      background: var(--surface-light);
      border: 2px solid var(--border);
      border-radius: 8px;
      padding: 1rem;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .option-card:hover {
      border-color: rgba(59, 130, 246, 0.5);
      background: #1f2d47;
    }
    .option-card.selected {
      border-color: var(--primary);
      background: #1e2e4e;
      box-shadow: 0 0 12px rgba(59, 130, 246, 0.25);
    }
    .option-card h4 {
      font-size: 0.9rem;
      font-weight: 600;
      color: #fff;
      margin: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .option-card p {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin: 0;
      line-height: 1.4;
    }
    .color-swatch-group {
      display: flex;
      gap: 0.4rem;
      margin-top: 0.4rem;
    }
    .color-swatch {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 1px solid rgba(255,255,255,0.2);
    }
    .checkbox-card {
      display: flex;
      align-items: flex-start;
      gap: 0.85rem;
      padding: 1rem;
      background: var(--surface-light);
      border: 1px solid var(--border);
      border-radius: 8px;
      cursor: pointer;
      transition: border-color 0.2s ease;
    }
    .checkbox-card:hover {
      border-color: rgba(59, 130, 246, 0.4);
    }
    .checkbox-card input[type="checkbox"] {
      margin-top: 0.2rem;
      width: 18px;
      height: 18px;
      cursor: pointer;
      accent-color: var(--primary);
    }
    .wizard-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
    }
    .wizard-progress-overlay {
      display: none;
      position: absolute;
      inset: 0;
      background: rgba(10, 15, 29, 0.85);
      backdrop-filter: blur(4px);
      z-index: 50;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      gap: 1rem;
      border-radius: 12px;
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid var(--border);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { 100% { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <header>
    <div class="header-left">
      <div class="logo">
        <span>⚡ SiteSpec</span>
        <span class="badge">Studio Hub</span>
      </div>
      <div class="workspace-indicator" onclick="toggleProjectMenu(event)" title="Click to switch active project">
        <span>Project:</span>
        <strong id="ws-name">${prjName}</strong>
        <span style="font-size: 0.7rem; color: var(--text-muted); margin-left: 2px;">▼</span>

        <div id="project-switcher-menu" class="project-switcher-menu" onclick="event.stopPropagation()">
          <div class="project-switcher-header">
            <span class="project-switcher-title">Switch Project</span>
            <button class="btn btn-secondary" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;" onclick="refreshProjects(event)">🔄</button>
          </div>
          <div id="project-list" class="project-list">
            <!-- populated dynamically -->
          </div>
          <div class="project-switcher-footer" style="justify-content: space-between; gap: 0.5rem;">
            <button id="btn-manage-project" class="btn btn-secondary" data-action="open-manage-project" style="font-size: 0.78rem; padding: 0.35rem 0.65rem;" onclick="openManageProjectModal(event)">Archive / Delete…</button>
            <button class="btn btn-primary" style="font-size: 0.78rem; padding: 0.35rem 0.75rem;" onclick="openNewProjectModal(event)">+ New Project</button>
          </div>
        </div>
      </div>

      <button id="btn-new-project" class="btn btn-primary" data-action="open-new-project" onclick="openNewProjectModal(event)">
        + New Project
      </button>
    </div>

    <div class="server-controls">
      <button id="btn-toggle-servers" class="btn btn-secondary" onclick="toggleServers()">
        ▶ Start Preview Servers
      </button>

      <div class="dev-tools-wrap">
        <button id="btn-dev-tools" class="btn btn-secondary" data-action="toggle-dev-tools" onclick="toggleDevToolsMenu(event)">
          ⚙ Dev Tools ▾
        </button>
        <div id="dev-tools-menu" class="dev-tools-menu" onclick="event.stopPropagation()">
          <div class="dev-tools-section-title">Local Preview Services</div>
          <div class="dev-tools-pills">
            <div id="pill-web" class="status-pill status-${initialStatus.web.state}">
              <span class="status-dot"></span>
              <span>Web: <span id="web-port">:4321</span></span>
            </div>
            <div id="pill-cms" class="status-pill status-${initialStatus.cms.state}">
              <span class="status-dot"></span>
              <span>CMS: <span id="cms-port">:3000</span></span>
            </div>
          </div>
          <div class="dev-tools-section-title">Advanced</div>
          <a id="btn-cms-admin" href="http://localhost:3000/admin" target="_blank" class="btn btn-secondary" style="justify-content: center;">
            ⚙ Open CMS Admin
          </a>
          <button class="btn btn-secondary" style="justify-content: center;" onclick="toggleLogs(); closeDevToolsMenu();">
            📋 Toggle Server Logs
          </button>
        </div>
      </div>
    </div>
  </header>

  <div class="tab-bar">
    <button class="tab-btn active" data-tab="project" onclick="switchTab('project')">🧭 Project</button>
    <button class="tab-btn" data-tab="preview" onclick="switchTab('preview')">👁 Live Hub & Preview</button>
    <button class="tab-btn" data-tab="cms-sync" onclick="switchTab('cms-sync')">🔄 CMS Sync & Drift</button>
    <button class="tab-btn" data-tab="deploy" onclick="switchTab('deploy')">📦 Release & Edge Config</button>
  </div>

  <main>
    <!-- TAB 1: Hub & Preview -->
    <div id="tab-project" class="tab-content active" style="position: relative; overflow-y: auto;"></div>

    <div id="tab-preview" class="tab-content">
      <div class="hub-layout">
        <div class="hub-toolbar">
          <div class="preview-actions">
            <div class="viewport-controls">
              <button class="viewport-btn active" onclick="setViewport(1280, this)">Desktop (1280px)</button>
              <button class="viewport-btn" onclick="setViewport(768, this)">Tablet (768px)</button>
              <button class="viewport-btn" onclick="setViewport(375, this)">Mobile (375px)</button>
            </div>
            <button class="btn btn-secondary" onclick="reloadPreview()">🔄 Refresh</button>
            <button class="btn btn-secondary" onclick="toggleTokensDrawer()">🎨 Design System</button>
          </div>
          <div>
            <a href="http://localhost:4321/" target="_blank" class="btn btn-secondary">↗ Open in Browser</a>
          </div>
        </div>

        <div class="preview-frame-container">
          <div id="preview-wrapper" class="preview-frame-wrapper">
            <iframe id="preview-iframe" src="about:blank"></iframe>
            <div id="preview-offline" class="offline-placeholder">
              <h3>Web server is stopped</h3>
              <p>Click "Start Servers" above to boot Astro and Payload CMS simultaneously.</p>
              <button class="btn btn-primary" onclick="toggleServers()">▶ Start Servers</button>
            </div>
          </div>

          <!-- Feature 034: In-Context Inspector Drawer -->
          <div id="inspector-drawer" class="inspector-drawer">
            <div class="inspector-header">
              <h4 id="inspector-title">🔍 Component Inspector</h4>
              <button class="btn btn-secondary" style="padding: 2px 8px; font-size: 0.8rem;" onclick="closeInspector()">✕</button>
            </div>
            <div class="inspector-body">
              <div id="inspector-breadcrumbs" class="inspector-breadcrumbs">pages.home</div>
              <div id="inspector-fields-container" style="display: flex; flex-direction: column; gap: 1rem;">
                <p style="color: #94a3b8; font-size: 0.85rem;">Click any section in the preview to inspect and edit its properties.</p>
              </div>
            </div>
            <div class="inspector-actions">
              <button id="inspector-btn-up" class="btn btn-secondary" style="flex: 1;" onclick="moveCurrentNode('up')">↑ Move Up</button>
              <button id="inspector-btn-down" class="btn btn-secondary" style="flex: 1;" onclick="moveCurrentNode('down')">↓ Move Down</button>
            </div>
          </div>
        </div>

        <!-- Refine Prompt Bar -->
        <div class="refine-bar">
          <input type="text" id="refine-input" class="refine-input" placeholder="Describe a structured refinement proposal for your specification..." onkeydown="if(event.key==='Enter') submitRefine()">
          <button class="btn btn-primary" onclick="submitRefine()">Propose Refinement</button>
        </div>
      </div>
    </div>

    <!-- TAB 2: CMS Sync & Drift -->
    <div id="tab-cms-sync" class="tab-content" style="position: relative; overflow-y: auto; padding: 2rem;">
      <div style="max-width: 1000px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 1rem;">
          <div>
            <h2 style="margin: 0; font-size: 1.5rem; color: #f8fafc; display: flex; align-items: center; gap: 0.5rem;">
              🔄 Headless CMS Sync & Drift Detection
            </h2>
            <p style="margin: 0.25rem 0 0 0; color: #94a3b8; font-size: 0.875rem;">
              Maps structured content collections (<code>contentModel.contentTypes</code>, such as testimonials or articles) between <code>sitespec.yaml</code> and your headless CMS (Payload / WordPress ACF). Strategic Brief, Research, Design tokens, and static page sections live in <code>sitespec.yaml</code>.
            </p>
          </div>
          <div style="display: flex; gap: 0.75rem; align-items: center;">
            <span id="cms-drift-pill" class="status-pill status-stopped">Checking...</span>
            <button class="btn btn-primary" onclick="runCmsDriftCheck()">🔍 Check CMS Drift</button>
          </div>
        </div>

        <div id="cms-sync-container" style="display: flex; flex-direction: column; gap: 1rem;">
          <p style="color: #94a3b8;">Click "Check CMS Drift" to analyze schema parity.</p>
        </div>
      </div>
    </div>

    <!-- TAB 3: Release Bundle & Edge Config -->
    <div id="tab-deploy" class="tab-content" style="position: relative; overflow-y: auto; padding: 2rem;">
      <div style="max-width: 1000px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 1rem;">
          <div>
            <h2 style="margin: 0; font-size: 1.5rem; color: #f8fafc; display: flex; align-items: center; gap: 0.5rem;">
              📦 Release Bundle & Edge Config
            </h2>
            <p style="margin: 0.25rem 0 0 0; color: #94a3b8; font-size: 0.875rem;">
              Verify WCAG AA contrast, SEO, schema validity, and approval sign-off, then build the Astro project and edge provider configs locally.
            </p>
          </div>
          <div style="display: flex; gap: 0.75rem; align-items: center;">
            <button class="btn btn-secondary" onclick="runPreflightAudit()">🔍 Run Pre-Flight Audit</button>
            <button id="btn-deploy-action" class="btn btn-primary" onclick="triggerProductionDeploy()" disabled>📦 Prepare Release Bundle</button>
          </div>
        </div>

        <!-- Preflight Audit Checklist Card -->
        <div class="glass-panel" style="padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <h3 style="margin: 0; font-size: 1.1rem; color: #fff;">🛡 Pre-Flight Quality & Accessibility Gate</h3>
            <span id="audit-summary-pill" class="status-pill status-stopped">Audit Required</span>
          </div>
          <div id="audit-checklist-container" style="display: flex; flex-direction: column; gap: 0.5rem;">
            <p style="color: #94a3b8; font-size: 0.85rem;">Click "Run Pre-Flight Audit" to verify WCAG AA contrast, SEO metadata, and schema validity before deploying.</p>
          </div>
        </div>

        <!-- Deployment Config & Terminal -->
        <div class="glass-panel" style="padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem;">
          <h3 style="margin: 0; font-size: 1.1rem; color: #fff;">🌐 Edge Target Configuration</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="inspector-field-group">
              <label>Target Edge Provider</label>
              <select id="deploy-provider-select">
                <option value="cloudflare">Cloudflare Pages (wrangler.toml)</option>
                <option value="vercel">Vercel Edge (vercel.json)</option>
                <option value="netlify">Netlify Edge (netlify.toml)</option>
                <option value="export-bundle">Standalone Static Bundle (dist/)</option>
              </select>
            </div>
            <div class="inspector-field-group">
              <label>Custom Domain (Optional)</label>
              <input type="text" id="deploy-domain-input" placeholder="e.g. mycorp.pages.dev">
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <label style="font-size: 0.8rem; font-weight: 500; color: #cbd5e1;">Deployment Console</label>
            <pre id="deploy-terminal-logs" style="background: #060911; border: 1px solid var(--border); border-radius: 6px; padding: 0.75rem; color: #4ade80; font-family: monospace; font-size: 0.8rem; min-height: 100px; max-height: 180px; overflow-y: auto; margin: 0;">Ready for deployment.</pre>
          </div>
        </div>

        <!-- Recent Releases History -->
        <div class="glass-panel" style="padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem;">
          <h3 style="margin: 0; font-size: 1.1rem; color: #fff;">📜 Recent Release History</h3>
          <div id="deploy-history-container" style="display: flex; flex-direction: column; gap: 0.5rem;">
            <p style="color: #94a3b8; font-size: 0.85rem;">No recorded releases yet.</p>
          </div>
        </div>
      </div>
    </div>

  </main>

  <!-- Design Tokens Drawer -->
  <div id="tokens-drawer" class="glass-panel" style="display: none; position: fixed; top: 70px; right: 20px; width: 340px; background: #0f172a; border: 1px solid var(--border); border-radius: 12px; z-index: 100; box-shadow: 0 20px 40px rgba(0,0,0,0.5); padding: 1.5rem; flex-direction: column; gap: 1rem;">
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 0.75rem;">
      <h3 style="font-size: 1rem; font-weight: 700; color: #fff; margin: 0;">🎨 Design Tokens</h3>
      <button style="background: none; border: none; color: var(--text-muted); font-size: 1.25rem; cursor: pointer;" onclick="toggleTokensDrawer()">✕</button>
    </div>
    <div style="display: flex; flex-direction: column; gap: 1rem; font-size: 0.85rem;">
      <div>
        <label style="display: block; color: var(--text-muted); margin-bottom: 0.35rem;">Primary Brand Color</label>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <input type="color" id="tok-color-primary" style="border: none; width: 36px; height: 36px; border-radius: 6px; cursor: pointer; background: transparent;">
          <input type="text" id="tok-color-primary-val" class="refine-input" style="height: 36px; font-size: 0.85rem;" onchange="syncColorInput('tok-color-primary', this.value)">
        </div>
      </div>
      <div>
        <label style="display: block; color: var(--text-muted); margin-bottom: 0.35rem;">Secondary Accent Color</label>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <input type="color" id="tok-color-secondary" style="border: none; width: 36px; height: 36px; border-radius: 6px; cursor: pointer; background: transparent;">
          <input type="text" id="tok-color-secondary-val" class="refine-input" style="height: 36px; font-size: 0.85rem;" onchange="syncColorInput('tok-color-secondary', this.value)">
        </div>
      </div>
      <div>
        <label style="display: block; color: var(--text-muted); margin-bottom: 0.35rem;">Border Radius</label>
        <select id="tok-radius" class="refine-input" style="height: 36px; font-size: 0.85rem; width: 100%;">
          <option value="4px">Subtle (4px)</option>
          <option value="8px">Standard (8px)</option>
          <option value="12px">Rounded (12px)</option>
          <option value="16px">Pill / Elevated (16px)</option>
        </select>
      </div>
      <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;" onclick="saveTokens()">💾 Apply & Save to Spec</button>
    </div>
  </div>

  <!-- Logs Drawer -->
  <div id="logs-drawer" class="logs-drawer">
    <div id="logs-content">Waiting for process logs...</div>
  </div>

  <!-- New Project Modal -->
  <div id="new-project-modal" class="modal-overlay" onclick="if(event.target===this) closeNewProjectModal()">
    <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="new-project-modal-title">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
        <h3 id="new-project-modal-title" style="margin: 0; font-size: 1.2rem; color: #fff;">Start a new project</h3>
        <button class="btn btn-secondary" style="padding: 0.25rem 0.6rem;" onclick="closeNewProjectModal()" aria-label="Close">✕</button>
      </div>
      <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 1rem; line-height: 1.5;">
        Creates a clean, research-first project folder with its own <code>sitespec.yaml</code> so you can shape your Brief, Research, Structure, Design, and Build step by step.
      </p>
      <div id="new-project-error" class="new-project-error" role="alert"></div>
      <div style="display: flex; flex-direction: column; gap: 0.85rem; margin: 1rem 0 1.25rem 0;">
        <div class="inspector-field-group">
          <label for="new-project-name">Project or client name</label>
          <input type="text" id="new-project-name" placeholder="e.g. Harbor Bakery" oninput="syncNewProjectFolder()" onkeydown="if(event.key==='Enter') submitNewProject()">
        </div>
        <div class="inspector-field-group">
          <label for="new-project-folder">Folder name (auto-filled)</label>
          <input type="text" id="new-project-folder" placeholder="harbor-bakery" oninput="newProjectFolderTouched=true" onkeydown="if(event.key==='Enter') submitNewProject()">
        </div>
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 0.65rem;">
        <button class="btn btn-secondary" onclick="closeNewProjectModal()">Cancel</button>
        <button id="btn-confirm-new-project" class="btn btn-primary" onclick="submitNewProject()">Create Project</button>
      </div>
    </div>
  </div>

  <!-- Manage / Archive / Delete Project Modal -->
  <div id="manage-project-modal" class="modal-overlay" onclick="if(event.target===this) closeManageProjectModal()">
    <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="manage-project-modal-title">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
        <h3 id="manage-project-modal-title" style="margin: 0; font-size: 1.15rem; color: #fff;">Manage current project</h3>
        <button class="btn btn-secondary" style="padding: 0.25rem 0.6rem;" onclick="closeManageProjectModal()" aria-label="Close">✕</button>
      </div>
      <div id="manage-project-error" class="new-project-error" role="alert" style="margin-bottom: 0.75rem;"></div>

      <div style="border: 1px solid var(--border); border-radius: 10px; padding: 0.9rem; margin-bottom: 1rem; background: rgba(59,130,246,0.06);">
        <div style="font-weight: 700; color: #fff; margin-bottom: 0.35rem;">Archive project (Recommended)</div>
        <p style="color: var(--text-muted); font-size: 0.84rem; line-height: 1.45; margin-bottom: 0.75rem;">
          Hides <strong id="manage-project-name-archive"></strong> from Studio by moving its folder to <code>.sitespec-archive/</code>. You can recover it later if needed.
        </p>
        <button id="btn-archive-project" class="btn btn-secondary" onclick="archiveCurrentProject()">Archive Project</button>
      </div>

      <div style="border: 1px solid #7f1d1d; border-radius: 10px; padding: 0.9rem; background: rgba(127,29,29,0.18);">
        <div style="font-weight: 700; color: #fca5a5; margin-bottom: 0.35rem;">Permanently delete project</div>
        <p style="color: #fecaca; font-size: 0.84rem; line-height: 1.45; margin-bottom: 0.7rem;">
          Deletes the project folder and its <code>sitespec.yaml</code> from disk. This cannot be undone. Type <strong id="manage-project-name-delete"></strong> to confirm:
        </p>
        <div class="inspector-field-group" style="margin-bottom: 0.75rem;">
          <input type="text" id="delete-project-confirm" placeholder="Type the project name to confirm" oninput="updateDeleteProjectButton()">
        </div>
        <button id="btn-delete-project" class="btn btn-danger" onclick="deleteCurrentProject()" disabled>Delete Permanently</button>
      </div>
    </div>
  </div>

  <!-- Proposal Modal -->
  <div id="proposal-modal" class="modal-overlay">
    <div class="modal-box">
      <h3 id="prop-title" style="margin-bottom: 0.5rem;">Specification Proposal</h3>
      <p id="prop-rationale" style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;"></p>
      <div style="background: var(--surface-light); padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
        <div style="font-weight: 600; font-size: 0.85rem; margin-bottom: 0.5rem;">Impacted Entities:</div>
        <div id="prop-entities" style="font-size: 0.85rem; color: #93c5fd;"></div>
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button id="btn-apply-prop" class="btn btn-primary" onclick="applyProposal()">Approve & Apply</button>
      </div>
    </div>
  </div>

  <!-- Global Studio Toast Container -->
  <div id="studio-toast-root" class="studio-toast-container"></div>

  <script>
    let currentStatus = ${JSON.stringify(initialStatus)};
    let activeProposedSpec = null;
    let availableProjects = ${JSON.stringify(initialProjects)};

    // Project Switcher Functions
    function toggleProjectMenu(event) {
      if (event) event.stopPropagation();
      const menu = document.getElementById('project-switcher-menu');
      menu.classList.toggle('active');
      if (menu.classList.contains('active')) {
        renderProjectList();
      }
    }

    document.addEventListener('click', (e) => {
      const menu = document.getElementById('project-switcher-menu');
      if (menu && menu.classList.contains('active')) {
        menu.classList.remove('active');
      }
      const devMenu = document.getElementById('dev-tools-menu');
      if (devMenu && devMenu.classList.contains('active')) {
        devMenu.classList.remove('active');
      }
    });

    function toggleDevToolsMenu(event) {
      if (event) event.stopPropagation();
      const menu = document.getElementById('dev-tools-menu');
      if (menu) menu.classList.toggle('active');
      const projMenu = document.getElementById('project-switcher-menu');
      if (projMenu) projMenu.classList.remove('active');
    }

    function closeDevToolsMenu() {
      const menu = document.getElementById('dev-tools-menu');
      if (menu) menu.classList.remove('active');
    }

    let newProjectFolderTouched = false;
    function slugifyFolder(raw) {
      return String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
    }

    function syncNewProjectFolder() {
      if (newProjectFolderTouched) return;
      const nameInput = document.getElementById('new-project-name');
      const folderInput = document.getElementById('new-project-folder');
      if (nameInput && folderInput) folderInput.value = slugifyFolder(nameInput.value);
    }

    function openNewProjectModal(event) {
      if (event) event.stopPropagation();
      const menu = document.getElementById('project-switcher-menu');
      if (menu) menu.classList.remove('active');
      closeDevToolsMenu();
      newProjectFolderTouched = false;
      const nameInput = document.getElementById('new-project-name');
      const folderInput = document.getElementById('new-project-folder');
      const errBox = document.getElementById('new-project-error');
      if (nameInput) nameInput.value = '';
      if (folderInput) folderInput.value = '';
      if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
      const modal = document.getElementById('new-project-modal');
      if (modal) modal.style.display = 'flex';
      if (nameInput) setTimeout(() => nameInput.focus(), 20);
    }

    function closeNewProjectModal() {
      const modal = document.getElementById('new-project-modal');
      if (modal) modal.style.display = 'none';
    }

    async function submitNewProject() {
      const nameInput = document.getElementById('new-project-name');
      const folderInput = document.getElementById('new-project-folder');
      const errBox = document.getElementById('new-project-error');
      const btn = document.getElementById('btn-confirm-new-project');
      const name = (nameInput ? nameInput.value : '').trim();
      const folder = (folderInput ? folderInput.value : '').trim();

      if (!name) {
        if (errBox) { errBox.textContent = 'Give the new project a name.'; errBox.classList.add('active'); }
        return;
      }

      if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
      if (btn) btn.disabled = true;

      try {
        const res = await fetch('/api/studio/projects/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, folder: folder || undefined })
        });
        const data = await res.json();
        if (res.status === 201 && data.success) {
          currentStatus = data.status;
          const wsEl = document.getElementById('ws-name');
          if (wsEl) wsEl.textContent = data.projectName;
          availableProjects = data.projects || [];
          renderProjectList();
          updateUI();
          closeNewProjectModal();
          switchTab('project');
          if (window.SiteSpecProject && window.SiteSpecProject.resetAndRefresh) {
            window.SiteSpecProject.resetAndRefresh();
          } else if (window.SiteSpecProject) {
            window.SiteSpecProject.refresh();
          }
          showStudioToast('Created project "' + data.projectName + '"', 'success', 'New Project');
        } else {
          if (errBox) { errBox.textContent = data.error || 'Could not create project.'; errBox.classList.add('active'); }
        }
      } catch (err) {
        if (errBox) { errBox.textContent = err.message || 'Network error while creating project.'; errBox.classList.add('active'); }
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    let manageTargetName = '';
    function openManageProjectModal(event) {
      if (event) event.stopPropagation();
      const menu = document.getElementById('project-switcher-menu');
      if (menu) menu.classList.remove('active');
      closeDevToolsMenu();
      const wsNameEl = document.getElementById('ws-name');
      manageTargetName = (wsNameEl ? wsNameEl.textContent : '') || (currentStatus && currentStatus.projectName) || '';
      const aEl = document.getElementById('manage-project-name-archive');
      const dEl = document.getElementById('manage-project-name-delete');
      if (aEl) aEl.textContent = manageTargetName;
      if (dEl) dEl.textContent = manageTargetName;
      const errBox = document.getElementById('manage-project-error');
      if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
      const confirmInput = document.getElementById('delete-project-confirm');
      if (confirmInput) confirmInput.value = '';
      updateDeleteProjectButton();
      const modal = document.getElementById('manage-project-modal');
      if (modal) modal.style.display = 'flex';
    }

    function closeManageProjectModal() {
      const modal = document.getElementById('manage-project-modal');
      if (modal) modal.style.display = 'none';
    }

    function updateDeleteProjectButton() {
      const input = document.getElementById('delete-project-confirm');
      const btn = document.getElementById('btn-delete-project');
      if (!btn || !input) return;
      btn.disabled = !manageTargetName || input.value.trim().toLowerCase() !== manageTargetName.trim().toLowerCase();
    }

    async function archiveCurrentProject() {
      const errBox = document.getElementById('manage-project-error');
      const btn = document.getElementById('btn-archive-project');
      if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
      if (btn) btn.disabled = true;
      try {
        const res = await fetch('/api/studio/projects/archive', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dir: currentStatus.workspaceDir })
        });
        const data = await res.json();
        if (res.status === 200 && data.success) {
          currentStatus = data.status;
          const wsEl = document.getElementById('ws-name');
          if (wsEl) wsEl.textContent = data.projectName || 'No Project';
          availableProjects = data.projects || [];
          renderProjectList();
          updateUI();
          closeManageProjectModal();
          if (window.SiteSpecProject && window.SiteSpecProject.resetAndRefresh) window.SiteSpecProject.resetAndRefresh();
          showStudioToast('Archived "' + data.archivedName + '" to .sitespec-archive/', 'success', 'Project Archived');
        } else if (errBox) {
          errBox.textContent = data.error || 'Could not archive project.';
          errBox.classList.add('active');
        }
      } catch (err) {
        if (errBox) { errBox.textContent = err.message || 'Network error.'; errBox.classList.add('active'); }
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function deleteCurrentProject() {
      const errBox = document.getElementById('manage-project-error');
      const input = document.getElementById('delete-project-confirm');
      const btn = document.getElementById('btn-delete-project');
      if (errBox) { errBox.textContent = ''; errBox.classList.remove('active'); }
      if (btn) btn.disabled = true;
      try {
        const res = await fetch('/api/studio/projects/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dir: currentStatus.workspaceDir, confirmName: input ? input.value : '' })
        });
        const data = await res.json();
        if (res.status === 200 && data.success) {
          currentStatus = data.status;
          const wsEl = document.getElementById('ws-name');
          if (wsEl) wsEl.textContent = data.projectName || 'No Project';
          availableProjects = data.projects || [];
          renderProjectList();
          updateUI();
          closeManageProjectModal();
          if (window.SiteSpecProject && window.SiteSpecProject.resetAndRefresh) window.SiteSpecProject.resetAndRefresh();
          showStudioToast('Deleted "' + data.deletedName + '" permanently.', 'warning', 'Project Deleted');
        } else if (errBox) {
          errBox.textContent = data.error || 'Could not delete project.';
          errBox.classList.add('active');
        }
      } catch (err) {
        if (errBox) { errBox.textContent = err.message || 'Network error.'; errBox.classList.add('active'); }
      } finally {
        updateDeleteProjectButton();
      }
    }

    function renderProjectList() {
      const container = document.getElementById('project-list');
      if (!container) return;
      if (!availableProjects || availableProjects.length === 0) {
        container.innerHTML = '<div style="color: var(--text-muted); font-size: 0.8rem; padding: 0.5rem; text-align: center;">No projects discovered</div>';
        return;
      }

      container.innerHTML = availableProjects.map(p => {
        const isActive = p.isCurrent || p.dir === currentStatus.workspaceDir;
        const archetypeBadge = p.archetype ? '<span style="font-size: 0.68rem; padding: 0.15rem 0.4rem; border-radius: 4px; background: rgba(255,255,255,0.08); color: #93c5fd;">' + p.archetype + '</span>' : '';
        return '<div class="project-item ' + (isActive ? 'active' : '') + '" onclick="switchProject(\\'' + p.dir.replace(/\\\\/g, '\\\\\\\\') + '\\')">' +
          '<div>' +
            '<div class="project-item-name">' + (p.name || 'Unnamed Project') + (isActive ? ' <span style="color: #10b981; font-size: 0.8rem;">✓</span>' : '') + '</div>' +
            '<div class="project-item-meta">' + p.dir.split('/').slice(-2).join('/') + '</div>' +
          '</div>' +
          '<div>' + archetypeBadge + '</div>' +
        '</div>';
      }).join('');
    }

    async function refreshProjects(event) {
      if (event) event.stopPropagation();
      try {
        const res = await fetch('/api/studio/projects');
        const data = await res.json();
        if (data.success && data.projects) {
          availableProjects = data.projects;
          renderProjectList();
          showStudioToast('Project list refreshed', 'info', 'Projects');
        }
      } catch (e) {
        showStudioToast('Failed to scan projects: ' + e.message, 'error', 'Error');
      }
    }

    async function switchProject(dir) {
      const menu = document.getElementById('project-switcher-menu');
      if (menu) menu.classList.remove('active');

      if (dir === currentStatus.workspaceDir) {
        return;
      }

      showStudioToast('Switching active project workspace...', 'info', 'Project Switcher');

      try {
        const res = await fetch('/api/studio/switch-project', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dir })
        });
        const data = await res.json();
        if (data.success) {
          currentStatus = data.status;
          document.getElementById('ws-name').textContent = data.projectName;
          availableProjects = data.projects;
          renderProjectList();
          updateUI();
          reloadPreview();
          if (window.SiteSpecProject && window.SiteSpecProject.resetAndRefresh) {
            window.SiteSpecProject.resetAndRefresh();
          } else if (window.SiteSpecProject) {
            window.SiteSpecProject.refresh();
          }
          showStudioToast('Active project switched to: ' + data.projectName, 'success', 'Workspace Switched');
        } else {
          showStudioToast('Failed to switch project: ' + (data.error || 'Unknown error'), 'error', 'Error');
        }
      } catch (err) {
        showStudioToast('Project switch error: ' + err.message, 'error', 'Error');
      }
    }

    function openProjectTab(event) {
      if (event) event.stopPropagation();
      const menu = document.getElementById('project-switcher-menu');
      if (menu) menu.classList.remove('active');
      switchTab('project');
    }

    // Design System Toast Notification API for Studio
    function showStudioToast(message, type = 'info', title = '') {
      const root = document.getElementById('studio-toast-root');
      if (!root) return;
      const toast = document.createElement('div');
      toast.className = 'studio-toast toast-' + type;

      const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
      };
      const icon = icons[type] || 'ℹ';
      const titleMarkup = title ? '<div class="studio-toast-title">' + title + '</div>' : '';

      toast.innerHTML =
        '<div style="font-weight: 700; font-size: 1.1rem; line-height: 1;">' + icon + '</div>' +
        '<div class="studio-toast-content">' +
          titleMarkup +
          '<div class="studio-toast-body">' + message + '</div>' +
        '</div>' +
        '<button class="studio-toast-close" aria-label="Close">✕</button>';

      const dismiss = () => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px) scale(0.96)';
        setTimeout(() => toast.remove(), 200);
      };

      toast.querySelector('.studio-toast-close').onclick = dismiss;
      root.appendChild(toast);
      setTimeout(dismiss, 4500);
    }

    // Intercept native browser alert() with design system toasts
    window.alert = function (message) {
      showStudioToast(String(message), 'info', 'Studio Notification');
    };

    function switchTab(name) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === name));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === 'tab-' + name));
      if (name === 'cms-sync') runCmsDriftCheck();
      else if (name === 'deploy') loadDeployHistory();
      else if (name === 'project' && window.SiteSpecProject) window.SiteSpecProject.refresh();
    }

    // Feature 037: Deployment & Pre-Flight Logic
    async function runPreflightAudit() {
      const container = document.getElementById('audit-checklist-container');
      const pill = document.getElementById('audit-summary-pill');
      const deployBtn = document.getElementById('btn-deploy-action');
      if (!container) return;

      container.innerHTML = '<p style="color: #94a3b8; font-size: 0.85rem;">Running accessibility & quality audit...</p>';
      pill.className = 'status-pill status-starting';
      pill.textContent = 'Auditing...';

      try {
        const res = await fetch('/api/studio/deploy/preflight', { method: 'POST' });
        const data = await res.json();

        if (data.success && data.report) {
          const rep = data.report;
          container.innerHTML = '';

          rep.checks.forEach(check => {
            const item = document.createElement('div');
            item.style.display = 'flex';
            item.style.justifyContent = 'space-between';
            item.style.alignItems = 'center';
            item.style.padding = '0.6rem 0.8rem';
            item.style.background = '#1e293b';
            item.style.borderRadius = '4px';
            item.style.borderLeft = check.passed ? '4px solid #10b981' : '4px solid #ef4444';

            const info = document.createElement('div');
            info.innerHTML = '<strong style="color: #fff; font-size: 0.85rem;">' + (check.passed ? '✓ ' : '✗ ') + check.name + '</strong>' +
              '<div style="color: #cbd5e1; font-size: 0.8rem; margin-top: 0.2rem;">' + check.details + '</div>';
            item.appendChild(info);

            const badge = document.createElement('span');
            badge.className = 'status-pill ' + (check.passed ? 'status-running' : 'status-error');
            badge.textContent = check.passed ? 'PASSED' : 'BLOCKED';
            item.appendChild(badge);

            container.appendChild(item);
          });

          if (rep.canDeploy) {
            pill.className = 'status-pill status-running';
            pill.textContent = '✓ Ready to Package';
            if (deployBtn) {
              deployBtn.disabled = false;
              deployBtn.style.opacity = '1';
            }
          } else {
            pill.className = 'status-pill status-error';
            pill.textContent = '✗ ' + rep.failedChecks + ' Release Blockers';
            if (deployBtn) {
              deployBtn.disabled = true;
              deployBtn.style.opacity = '0.5';
            }
          }
        }
      } catch (err) {
        showStudioToast('Audit error: ' + err.message, 'error', 'Error');
      }
    }

    async function triggerProductionDeploy() {
      const provider = document.getElementById('deploy-provider-select').value;
      const domain = document.getElementById('deploy-domain-input').value.trim();
      const terminal = document.getElementById('deploy-terminal-logs');
      const deployBtn = document.getElementById('btn-deploy-action');

      if (deployBtn) deployBtn.disabled = true;
      terminal.textContent = '📦 Preparing release bundle for ' + provider + '...\\n';

      try {
        const res = await fetch('/api/studio/deploy/trigger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider, customDomain: domain })
        });
        const data = await res.json();

        if (data.success && data.deployment) {
          const dep = data.deployment;
          terminal.textContent = (dep.buildLogs || []).join('\\n');
          showStudioToast('Bundle prepared locally (' + (dep.filesGenerated || 0) + ' files). Run the publish command to deploy.', 'success', 'Bundle Prepared');
          loadDeployHistory();
        } else {
          const logs = data.deployment && data.deployment.buildLogs ? data.deployment.buildLogs.join('\\n') : (data.error || 'Unknown error');
          terminal.textContent = logs;
          showStudioToast(data.error || 'Release preparation blocked', 'error', 'Blocked');
        }
      } catch (err) {
        terminal.textContent += '\\n❌ Error: ' + err.message;
        showStudioToast(err.message, 'error', 'Error');
      } finally {
        if (deployBtn) deployBtn.disabled = false;
      }
    }

    async function loadDeployHistory() {
      const container = document.getElementById('deploy-history-container');
      if (!container) return;

      try {
        const res = await fetch('/api/studio/deploy/history');
        const data = await res.json();
        if (data.success && Array.isArray(data.deployments) && data.deployments.length > 0) {
          container.innerHTML = '';
          data.deployments.forEach(dep => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.justifyContent = 'space-between';
            row.style.alignItems = 'center';
            row.style.padding = '0.6rem 0.8rem';
            row.style.background = '#1e293b';
            row.style.borderRadius = '4px';

            const left = document.createElement('div');
            const titleLine = document.createElement('div');
            const strong = document.createElement('strong');
            strong.style.color = '#fff';
            strong.style.fontSize = '0.85rem';
            strong.textContent = String(dep.provider || '').toUpperCase();
            titleLine.appendChild(strong);

            const commitSpan = document.createElement('span');
            commitSpan.style.color = '#94a3b8';
            commitSpan.style.fontSize = '0.75rem';
            commitSpan.style.marginLeft = '0.5rem';
            commitSpan.textContent = '(' + (dep.gitCommit || 'local') + (dep.filesGenerated ? ', ' + dep.filesGenerated + ' files' : '') + ')';
            titleLine.appendChild(commitSpan);
            left.appendChild(titleLine);

            const detail = document.createElement('div');
            detail.style.color = '#cbd5e1';
            detail.style.fontSize = '0.8rem';
            detail.style.marginTop = '0.2rem';
            detail.style.fontFamily = 'monospace';
            detail.textContent = dep.deployCommand || dep.outputDir || '';
            left.appendChild(detail);
            row.appendChild(left);

            const badge = document.createElement('span');
            badge.className = 'status-pill status-' + (dep.status === 'prepared' || dep.status === 'live' ? 'running' : 'error');
            badge.textContent = String(dep.status || 'unknown').toUpperCase();
            row.appendChild(badge);

            container.appendChild(row);
          });
        }
      } catch (e) {
        // ignore load error
      }
    }

    /** Shared helper for Studio spec-mutating endpoints: confirms before revoking an existing approval. */
    async function postStudioEdit(endpoint, payload) {
      const send = async (confirmRevokeApproval) => {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(confirmRevokeApproval ? { ...payload, confirmRevokeApproval: true } : payload)
        });
        return { status: res.status, data: await res.json() };
      };
      const first = await send(false);
      if (first.status === 409 && first.data && first.data.code === 'APPROVAL_WOULD_BE_REVOKED') {
        if (window.confirm('This specification is approved. Editing it withdraws the approval, because the sign-off covered different content. Continue?')) {
          return send(true);
        }
        return { status: 409, data: { success: false, cancelled: true } };
      }
      return first;
    }

    // Feature 035: CMS Drift Checking & Reconciliation Logic
    async function runCmsDriftCheck() {
      const container = document.getElementById('cms-sync-container');
      const pill = document.getElementById('cms-drift-pill');
      if (!container) return;

      container.innerHTML = '<p style="color: #94a3b8;">Scanning CMS schema definitions and comparing with sitespec.yaml...</p>';
      pill.className = 'status-pill status-starting';
      pill.textContent = 'Scanning...';

      try {
        const res = await fetch('/api/studio/cms/drift', { method: 'POST' });
        const report = await res.json();

        if (!report.success) {
          pill.className = 'status-pill status-error';
          pill.textContent = 'Error';
          container.innerHTML = '<p style="color: #ef4444;">' + (report.error || 'Failed to inspect CMS schema') + '</p>';
          return;
        }

        if (report.overallStatus === 'in_sync') {
          pill.className = 'status-pill status-running';
          pill.textContent = 'In Sync (0 drift)';
        } else {
          pill.className = 'status-pill status-error';
          pill.textContent = report.totalDriftedFields + ' Drifted Fields';
        }

        renderCmsDriftReport(report);
      } catch (err) {
        pill.className = 'status-pill status-error';
        pill.textContent = 'Offline';
        container.innerHTML = '<p style="color: #ef4444;">Error connecting to CMS: ' + err.message + '</p>';
      }
    }

    function renderCmsDriftReport(report) {
      const container = document.getElementById('cms-sync-container');
      container.innerHTML = '';

      if (!report.collections || report.collections.length === 0) {
        container.innerHTML = '<div class="glass-panel" style="padding: 1.5rem; text-align: center; color: #94a3b8;">No collections found in CMS schema.</div>';
        return;
      }

      report.collections.forEach(col => {
        const card = document.createElement('div');
        card.className = 'glass-panel';
        card.style.padding = '1.25rem';
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.gap = '0.75rem';

        const header = document.createElement('div');
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';

        const title = document.createElement('h3');
        title.style.margin = '0';
        title.style.fontSize = '1.1rem';
        title.style.color = '#fff';
        title.textContent = col.collectionName + ' (' + col.collectionSlug + ')';
        header.appendChild(title);

        const statusBadge = document.createElement('span');
        statusBadge.className = 'status-pill ' + (col.inSync ? 'status-running' : 'status-error');
        statusBadge.textContent = col.inSync ? '✓ In Sync' : '⚠️ Drift Detected (' + col.driftedFields.length + ')';
        header.appendChild(statusBadge);
        card.appendChild(header);

        if (!col.inSync) {
          const list = document.createElement('div');
          list.style.display = 'flex';
          list.style.flexDirection = 'column';
          list.style.gap = '0.5rem';

          col.driftedFields.forEach(field => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.justifyContent = 'space-between';
            row.style.alignItems = 'center';
            row.style.padding = '0.75rem 1rem';
            row.style.background = '#1e293b';
            row.style.borderRadius = '6px';
            row.style.borderLeft = field.breaking ? '4px solid #ef4444' : '4px solid #f59e0b';

            const info = document.createElement('div');
            info.innerHTML = '<strong style="color: #fff;">' + field.fieldName + '</strong> ' +
              '<span style="color: #94a3b8; font-size: 0.8rem; margin-left: 0.5rem;">(' + field.driftType + ')</span>' +
              '<div style="color: #cbd5e1; font-size: 0.8rem; margin-top: 0.2rem;">' + (field.details || '') + '</div>';
            row.appendChild(info);

            const acceptBtn = document.createElement('button');
            acceptBtn.className = 'btn btn-secondary';
            acceptBtn.style.padding = '4px 10px';
            acceptBtn.style.fontSize = '0.8rem';
            acceptBtn.textContent = 'Accept into Spec';
            acceptBtn.onclick = () => reconcileSingleField(col.collectionSlug, field);
            row.appendChild(acceptBtn);

            list.appendChild(row);
          });

          card.appendChild(list);
        }

        container.appendChild(card);
      });
    }

    async function reconcileSingleField(collectionSlug, field) {
      try {
        const { data } = await postStudioEdit('/api/studio/cms/reconcile', {
          actions: [{
            collectionSlug,
            fieldName: field.fieldName,
            action: 'accept_cms',
            fieldDefinition: field.fieldDefinition
          }]
        });
        if (data.cancelled) return;
        if (data.success) {
          showStudioToast('Field ' + field.fieldName + ' reconciled into sitespec.yaml', 'success', 'Spec Reconciled');
          runCmsDriftCheck();
        } else {
          showStudioToast(data.error || 'Reconciliation failed', 'error', 'Error');
        }
      } catch (err) {
        showStudioToast(err.message, 'error', 'Error');
      }
    }

    function setViewport(width, btn) {
      document.querySelectorAll('.viewport-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('preview-wrapper').style.maxWidth = width + 'px';
    }

    let activeSelectedNodeState = null;

    // Feature 034: In-Context Canvas Inspector Logic
    window.addEventListener('message', async function(event) {
      const msg = event.data;
      if (!msg || msg.source !== 'sitespec:canvas') return;

      if (msg.type === 'sitespec:canvas:select') {
        const payload = msg.payload;
        openInspectorForNode(payload);
      } else if (msg.type === 'sitespec:canvas:deselect') {
        closeInspector();
      }
    });

    async function openInspectorForNode(payload) {
      const drawer = document.getElementById('inspector-drawer');
      const titleEl = document.getElementById('inspector-title');
      const breadcrumbsEl = document.getElementById('inspector-breadcrumbs');
      const fieldsContainer = document.getElementById('inspector-fields-container');
      const btnUp = document.getElementById('inspector-btn-up');
      const btnDown = document.getElementById('inspector-btn-down');

      if (!drawer) return;
      drawer.classList.add('active');

      breadcrumbsEl.textContent = payload.breadcrumbs ? payload.breadcrumbs.map(b => b.label).join(' > ') : (payload.node?.path?.join('.') || '');
      titleEl.textContent = '🔍 ' + (payload.node?.type || 'Section') + (payload.node?.id ? ' (' + payload.node.id + ')' : '');

      fieldsContainer.innerHTML = '<p style="color: #94a3b8; font-size: 0.85rem;">Loading node properties...</p>';

      try {
        const res = await fetch('/api/studio/spec-node/get', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pointer: payload.node })
        });
        const data = await res.json();
        if (data.success && data.node) {
          activeSelectedNodeState = data.node;
          renderInspectorFields(data.node);

          btnUp.disabled = !data.node.canMoveUp;
          btnDown.disabled = !data.node.canMoveDown;
          btnUp.style.opacity = data.node.canMoveUp ? '1' : '0.4';
          btnDown.style.opacity = data.node.canMoveDown ? '1' : '0.4';
        } else {
          fieldsContainer.innerHTML = '<p style="color: #ef4444; font-size: 0.85rem;">Error: ' + (data.error || 'Failed to load node') + '</p>';
        }
      } catch (err) {
        fieldsContainer.innerHTML = '<p style="color: #ef4444; font-size: 0.85rem;">Error: ' + err.message + '</p>';
      }
    }

    function renderInspectorFields(nodeState) {
      const container = document.getElementById('inspector-fields-container');
      container.innerHTML = '';

      if (!nodeState.fields || nodeState.fields.length === 0) {
        container.innerHTML = '<p style="color: #94a3b8; font-size: 0.85rem;">No editable content properties found for this component.</p>';
        return;
      }

      nodeState.fields.forEach(field => {
        const group = document.createElement('div');
        group.className = 'inspector-field-group';

        const label = document.createElement('label');
        label.textContent = field.label;
        group.appendChild(label);

        let input;
        if (field.type === 'select') {
          input = document.createElement('select');
          (field.options || []).forEach(opt => {
            const option = document.createElement('option');
            option.value = opt.value;
            option.textContent = opt.label;
            if (opt.value === field.value) option.selected = true;
            input.appendChild(option);
          });
          input.onchange = () => saveFieldChange(field.key, input.value, field.isVariant);
        } else if (field.type === 'textarea') {
          input = document.createElement('textarea');
          input.rows = 3;
          input.value = field.value || '';
          input.onblur = () => saveFieldChange(field.key, input.value);
        } else {
          input = document.createElement('input');
          input.type = field.type === 'number' ? 'number' : 'text';
          input.value = field.value !== undefined ? field.value : '';
          input.onblur = () => saveFieldChange(field.key, input.value);
          input.onkeydown = (e) => {
            if (e.key === 'Enter') {
              input.blur();
            }
          };
        }

        group.appendChild(input);
        container.appendChild(group);
      });
    }

    async function saveFieldChange(fieldKey, value, isVariant = false) {
      if (!activeSelectedNodeState) return;

      const fullPath = [...activeSelectedNodeState.pointer.path];
      const keyParts = fieldKey.split('.');
      keyParts.forEach(k => fullPath.push(isNaN(Number(k)) ? k : Number(k)));

      try {
        const { data } = await postStudioEdit('/api/studio/spec-node/update', { path: fullPath, value });
        if (data.cancelled) return;
        if (data.success) {
          showStudioToast('Saved ' + fieldKey + ' to sitespec.yaml', 'success', 'Spec Updated');
          // Dispatch live reload message to iframe
          const iframe = document.getElementById('preview-iframe');
          if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage({
              source: 'sitespec:studio',
              type: 'sitespec:studio:reload',
              payload: { soft: true },
              timestamp: Date.now()
            }, '*');
          }
        } else {
          showStudioToast(data.error || 'Failed to update specification', 'error', 'Error');
        }
      } catch (err) {
        showStudioToast(err.message, 'error', 'Error');
      }
    }

    async function moveCurrentNode(direction) {
      if (!activeSelectedNodeState) return;

      const pointer = activeSelectedNodeState.pointer;
      const currentIndex = pointer.path[pointer.path.length - 1];
      if (typeof currentIndex !== 'number') return;

      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      const pageSlug = pointer.pageSlug || 'home';

      try {
        const { data } = await postStudioEdit('/api/studio/spec-node/reorder', { pageSlug, fromIndex: currentIndex, toIndex: targetIndex });
        if (data.cancelled) return;
        if (data.success) {
          showStudioToast('Section reordered in sitespec.yaml', 'success', 'Reordered');
          // Update local pointer
          pointer.path[pointer.path.length - 1] = targetIndex;
          openInspectorForNode({ node: pointer });
          // Reload canvas
          const iframe = document.getElementById('preview-iframe');
          if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage({
              source: 'sitespec:studio',
              type: 'sitespec:studio:reload',
              payload: { soft: true },
              timestamp: Date.now()
            }, '*');
          }
        } else {
          showStudioToast(data.error || 'Failed to reorder sections', 'error', 'Error');
        }
      } catch (err) {
        showStudioToast(err.message, 'error', 'Error');
      }
    }

    function closeInspector() {
      const drawer = document.getElementById('inspector-drawer');
      if (drawer) drawer.classList.remove('active');
      activeSelectedNodeState = null;
    }

    function reloadPreview() {
      const iframe = document.getElementById('preview-iframe');
      if (currentStatus.web.state === 'running') {
        iframe.src = 'http://localhost:' + currentStatus.web.port + '/';
      }
    }

    function toggleLogs() {
      document.getElementById('logs-drawer').classList.toggle('active');
    }

    async function fetchStatus() {
      try {
        const res = await fetch('/api/orchestrator/status');
        currentStatus = await res.json();
        updateUI();
      } catch (e) {
        console.error(e);
      }
    }

    function updateUI() {
      const pillWeb = document.getElementById('pill-web');
      const pillCms = document.getElementById('pill-cms');
      const btnToggle = document.getElementById('btn-toggle-servers');
      const offline = document.getElementById('preview-offline');
      const iframe = document.getElementById('preview-iframe');

      pillWeb.className = 'status-pill status-' + currentStatus.web.state;
      pillCms.className = 'status-pill status-' + currentStatus.cms.state;

      const isAnyRunning = currentStatus.web.state === 'running' || currentStatus.cms.state === 'running';
      const isStarting = currentStatus.web.state === 'starting' || currentStatus.cms.state === 'starting';

      if (isStarting) {
        btnToggle.textContent = '⏳ Starting...';
        btnToggle.className = 'btn btn-secondary';
      } else if (isAnyRunning) {
        btnToggle.textContent = '⏹ Stop Servers';
        btnToggle.className = 'btn btn-danger';
      } else {
        btnToggle.textContent = '▶ Start Servers';
        btnToggle.className = 'btn btn-primary';
      }

      if (currentStatus.web.state === 'running') {
        offline.style.display = 'none';
        iframe.style.display = 'block';
        if (iframe.src === 'about:blank' || iframe.src === '') {
          iframe.src = 'http://localhost:' + currentStatus.web.port + '/';
        }
      } else {
        offline.style.display = 'flex';
        iframe.style.display = 'none';
      }

      // Update logs
      const allLogs = [...(currentStatus.web.recentLogs || []), ...(currentStatus.cms.recentLogs || [])];
      if (allLogs.length > 0) {
        document.getElementById('logs-content').innerHTML = allLogs.map(l => '<div>' + l + '</div>').join('');
      }
    }

    async function toggleServers() {
      const isRunning = currentStatus.web.state === 'running' || currentStatus.cms.state === 'running';
      const endpoint = isRunning ? '/api/orchestrator/stop' : '/api/orchestrator/start';
      try {
        await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: 'all' })
        });
        showStudioToast(isRunning ? 'Stopping development servers...' : 'Booting development servers...', 'info', 'Process Orchestrator');
        setTimeout(fetchStatus, 300);
      } catch (e) {
        showStudioToast('Server operation failed: ' + e.message, 'error', 'Error');
      }
    }

    async function submitRefine() {
      const input = document.getElementById('refine-input');
      const prompt = input.value.trim();
      if (!prompt) return;

      input.disabled = true;
      try {
        const res = await fetch('/api/refine', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });
        const data = await res.json();
        if (data.success) {
          activeProposedSpec = data.proposedSpec;
          document.getElementById('prop-title').textContent = data.title;
          document.getElementById('prop-rationale').textContent = data.rationale || 'Proposed changes based on your input.';
          document.getElementById('prop-entities').textContent = 'Routes affected: ' + (data.impactedRoutes.join(', ') || 'Home (/)');
          document.getElementById('proposal-modal').style.display = 'flex';
        } else {
          showStudioToast('Refinement error: ' + (data.error || 'Failed to generate proposal'), 'error', 'AI Assistant');
        }
      } catch (e) {
        showStudioToast('Refinement request failed: ' + e.message, 'error', 'Error');
      } finally {
        input.disabled = false;
      }
    }

    function closeModal() {
      document.getElementById('proposal-modal').style.display = 'none';
      activeProposedSpec = null;
    }

    async function toggleTokensDrawer() {
      const drawer = document.getElementById('tokens-drawer');
      const isVisible = drawer.style.display === 'flex';
      drawer.style.display = isVisible ? 'none' : 'flex';
      if (!isVisible) {
        try {
          const res = await fetch('/api/studio/tokens');
          const data = await res.json();
          if (data.success && data.tokens) {
            document.getElementById('tok-color-primary').value = data.tokens.actionPrimary || '#4f46e5';
            document.getElementById('tok-color-primary-val').value = data.tokens.actionPrimary || '#4f46e5';
            document.getElementById('tok-color-secondary').value = data.tokens.actionSecondary || '#0284c7';
            document.getElementById('tok-color-secondary-val').value = data.tokens.actionSecondary || '#0284c7';
            document.getElementById('tok-radius').value = data.tokens.radiusLg || '12px';
          }
        } catch (e) {
          console.error('Failed to load tokens', e);
        }
      }
    }

    function syncColorInput(id, val) {
      const el = document.getElementById(id);
      if (el) el.value = val;
    }

    async function saveTokens() {
      const primary = document.getElementById('tok-color-primary').value;
      const secondary = document.getElementById('tok-color-secondary').value;
      const radius = document.getElementById('tok-radius').value;

      try {
        const { data } = await postStudioEdit('/api/studio/tokens', {
          tokens: {
            actionPrimary: primary,
            actionSecondary: secondary,
            radiusLg: radius
          }
        });
        if (data.cancelled) return;
        if (data.success) {
          showStudioToast('Design tokens applied and saved to sitespec.yaml', 'success', 'Design System');
          reloadPreview();
        } else {
          showStudioToast('Failed to save tokens: ' + (data.error || 'Unknown error'), 'error', 'Error');
        }
      } catch (e) {
        showStudioToast('Failed to save tokens: ' + e.message, 'error', 'Error');
      }
    }

    async function applyProposal() {
      if (!activeProposedSpec) return;
      try {
        const res = await fetch('/api/refine/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ proposedSpec: activeProposedSpec })
        });
        const data = await res.json();
        if (data.success) {
          showStudioToast('Specification updated! The dev server will automatically reload.', 'success', 'Spec Applied');
          closeModal();
          document.getElementById('refine-input').value = '';
          reloadPreview();
        } else {
          showStudioToast('Failed to apply spec: ' + data.error, 'error', 'Error');
        }
      } catch (e) {
        showStudioToast('Failed to apply: ' + e.message, 'error', 'Error');
      }
    }

    // Polling status every 2 seconds
    setInterval(fetchStatus, 2000);
    updateUI();
  </script>
  <script src="/studio/project-panel.js"></script>
</body>
</html>`;
}
