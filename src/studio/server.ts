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
import { renderStudioShellHtml, resolveStudioAssetPath } from "./studio-shell.js";
import {
  ConfigPathError,
  StudioConfigStore,
  defaultSitesDir,
  expandHomePath,
  formatDisplayPath
} from "./user-config.js";
import { FolderPickerUnavailableError, pickNativeFolder } from "./folder-picker.js";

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
  /** Override the default parent folder where new projects are created (LocalWP-style Sites Root). */
  sitesDir?: string;
  /** Injectable config file path (defaults to ~/.sitespec/config.json; tests use a temp file). */
  configFile?: string;
  /** Injectable native folder picker (defaults to macOS/Windows/Linux OS dialog; tests pass a fake). */
  pickFolder?: (initialDir?: string, prompt?: string) => Promise<string | null>;
}

export function startStudioServer(options: StudioServerOptions = {}): http.Server {
  const port = options.port || 3456;
  const bindHost = options.host ?? "127.0.0.1";
  const assistantState = new AssistantState({ provider: options.llmProvider });
  const previews = new PreviewManager(options.previewOptions);
  const loopbackOnly = ["127.0.0.1", "localhost", "::1"].includes(bindHost);
  const configStore = new StudioConfigStore({ configPath: options.configFile });

  const hasExplicitWorkspace = Boolean(options.workspaceDir);
  const explicitSitesDir = (() => {
    const raw = options.sitesDir || process.env.SITESPEC_SITES_DIR;
    if (!raw) return undefined;
    try {
      return expandHomePath(raw);
    } catch {
      return path.resolve(raw);
    }
  })();
  let sessionSitesDirOverride: string | undefined = undefined;

  const getActiveSitesDir = (): string => {
    return sessionSitesDirOverride || explicitSitesDir || configStore.getSitesDir();
  };

  const isSiteSpecCoreRepo = (dir: string): boolean => {
    const pkgPath = path.join(path.resolve(dir), "package.json");
    if (!fs.existsSync(pkgPath)) return false;
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      return pkg?.name === "@sitespec/core";
    } catch {
      return false;
    }
  };

  // Detect workspace directory:
  // - If caller passed an explicit workspaceDir, honor it.
  // - Otherwise, never default to the @sitespec/core tool repository itself so users cannot
  //   accidentally create or edit a project inside the SiteSpec repo root; start from the Sites folder instead.
  let activeWorkspaceDir = options.workspaceDir
    ? path.resolve(options.workspaceDir)
    : isSiteSpecCoreRepo(process.cwd())
      ? getActiveSitesDir()
      : process.cwd();

  const orchestrator = ProcessOrchestrator.getInstance(activeWorkspaceDir);

  const getDefaultNewProjectBaseDir = (): string => {
    if (sessionSitesDirOverride || explicitSitesDir) return getActiveSitesDir();
    if (hasExplicitWorkspace) {
      const currentDir = orchestrator.getWorkspaceDir();
      return fs.existsSync(path.join(currentDir, "sitespec.yaml"))
        ? path.dirname(currentDir)
        : currentDir;
    }
    return getActiveSitesDir();
  };

  const buildSettingsPayload = () => {
    const sitesDir = getActiveSitesDir();
    const newProjectBaseDir = getDefaultNewProjectBaseDir();
    const fallbackDefault = defaultSitesDir();
    return {
      sitesDir,
      displaySitesDir: formatDisplayPath(sitesDir),
      defaultSitesDir: fallbackDefault,
      displayDefaultSitesDir: formatDisplayPath(fallbackDefault),
      newProjectBaseDir,
      displayNewProjectBaseDir: formatDisplayPath(newProjectBaseDir),
      configPath: configStore.configPath,
      recentProjects: configStore.getRecentProjects()
    };
  };

  // Helper to discover all projects containing sitespec.yaml in the Sites Root, recent custom locations, and current workspace
  function discoverProjects(rootDir: string = process.cwd()) {
    const projects: Array<{
      dir: string;
      displayDir: string;
      name: string;
      brandName?: string;
      archetype?: string;
      primaryDomain?: string;
      lifecycle?: "draft" | "approved";
      isCurrent: boolean;
    }> = [];
    const currentDir = orchestrator.getWorkspaceDir();
    const recentList = configStore.getRecentProjects().map((d) => path.resolve(d));
    const recentRank = new Map<string, number>();
    recentList.forEach((d, idx) => recentRank.set(d, idx));

    const scanSet = new Set<string>([path.resolve(currentDir), ...recentList]);
    if (!isSiteSpecCoreRepo(rootDir)) {
      scanSet.add(path.resolve(rootDir));
    }
    const addSubdirs = (base: string) => {
      try {
        const entries = fs.readdirSync(base, { withFileTypes: true });
        for (const ent of entries) {
          if (ent.isDirectory() && !ent.name.startsWith(".") && ent.name !== "node_modules" && ent.name !== "dist" && ent.name !== "tmp") {
            scanSet.add(path.resolve(base, ent.name));
          }
        }
      } catch {
        // directory read failure fallback
      }
    };

    // Scan LocalWP-style Sites Root and any custom-location recent projects
    const sitesRoot = getActiveSitesDir();
    addSubdirs(sitesRoot);

    if (!isSiteSpecCoreRepo(rootDir)) {
      addSubdirs(rootDir);
    }
    // Also scan sibling directories of the current workspace so newly created projects appear immediately
    if (fs.existsSync(path.join(currentDir, "sitespec.yaml"))) {
      const parent = path.dirname(currentDir);
      if (!isSiteSpecCoreRepo(parent)) addSubdirs(parent);
    } else if (!isSiteSpecCoreRepo(currentDir)) {
      addSubdirs(currentDir);
    }

    const explicitResolved = options.workspaceDir ? path.resolve(options.workspaceDir) : null;
    for (const d of scanSet) {
      const resolved = path.resolve(d);
      if (isSiteSpecCoreRepo(resolved) && resolved !== explicitResolved) continue;
      const specPath = path.join(resolved, "sitespec.yaml");
      if (fs.existsSync(specPath)) {
        const displayDir = formatDisplayPath(resolved);
        try {
          const raw = fs.readFileSync(specPath, "utf8");
          const parsed = YAML.parse(raw);
          const name = parsed?.site?.name || parsed?.business?.brandName || path.basename(d);
          const brandName = parsed?.business?.brandName || name;
          const rawIndustry = typeof parsed?.business?.industry === "string" ? parsed.business.industry.trim() : "";
          const archetype = rawIndustry && !/^TODO/i.test(rawIndustry) ? rawIndustry : "";
          const primaryDomain = parsed?.site?.primaryDomain || "";
          const lifecycle: "draft" | "approved" = parsed?.metadata?.status === "approved" ? "approved" : "draft";

          projects.push({
            dir: resolved,
            displayDir,
            name,
            brandName,
            archetype,
            primaryDomain,
            lifecycle,
            isCurrent: resolved === path.resolve(currentDir)
          });
        } catch {
          projects.push({
            dir: resolved,
            displayDir,
            name: path.basename(d),
            lifecycle: "draft",
            isCurrent: resolved === path.resolve(currentDir)
          });
        }
      }
    }

    projects.sort((a, b) => {
      if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1;
      const ra = recentRank.has(a.dir) ? recentRank.get(a.dir)! : Number.MAX_SAFE_INTEGER;
      const rb = recentRank.has(b.dir) ? recentRank.get(b.dir)! : Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name);
    });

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

    const STUDIO_STATIC_ASSETS: Record<string, { file: string; contentType: string }> = {
      "/studio/project-panel.js": { file: "project-panel.client.js", contentType: "application/javascript; charset=utf-8" },
      "/studio/studio-shell.js": { file: "studio-shell.client.js", contentType: "application/javascript; charset=utf-8" },
      "/studio/studio-shell.css": { file: "studio-shell.css", contentType: "text/css; charset=utf-8" }
    };
    const staticAsset = req.method === "GET" ? STUDIO_STATIC_ASSETS[url.pathname] : undefined;
    if (staticAsset) {
      try {
        const file = resolveStudioAssetPath(staticAsset.file);
        res.writeHead(200, { "Content-Type": staticAsset.contentType, "Cache-Control": "no-store" });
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

    // 0. API: Studio Settings (LocalWP-style customizable Sites Root)
    if (url.pathname === "/api/studio/settings" && req.method === "GET") {
      try {
        return sendJson(200, { success: true, ...buildSettingsPayload() });
      } catch (err: any) {
        return sendJson(500, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/settings" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        if (body.reset === true) {
          sessionSitesDirOverride = configStore.resetSitesDir();
        } else {
          const saved = configStore.setSitesDir(String(body.sitesDir ?? ""));
          sessionSitesDirOverride = saved;
        }
        const projects = discoverProjects();
        return sendJson(200, {
          success: true,
          ...buildSettingsPayload(),
          projects
        });
      } catch (err: any) {
        if (err instanceof ConfigPathError) {
          return sendJson(400, { success: false, code: err.code, error: err.message });
        }
        return sendJson(400, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/settings/pick-folder" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const rawInit = typeof body.initialDir === "string" && body.initialDir.trim() ? body.initialDir.trim() : getActiveSitesDir();
        let resolvedInit = getActiveSitesDir();
        try {
          resolvedInit = expandHomePath(rawInit);
        } catch {
          resolvedInit = getActiveSitesDir();
        }
        const prompt = typeof body.prompt === "string" && body.prompt.trim() ? body.prompt.trim().slice(0, 120) : "Choose Sites folder";
        const picker = options.pickFolder ?? pickNativeFolder;
        const picked = await picker(resolvedInit, prompt);
        if (!picked) {
          return sendJson(200, { success: true, cancelled: true });
        }
        const abs = path.resolve(picked);
        return sendJson(200, {
          success: true,
          cancelled: false,
          path: abs,
          displayPath: formatDisplayPath(abs)
        });
      } catch (err: any) {
        if (err instanceof FolderPickerUnavailableError) {
          return sendJson(501, { success: false, code: "PICKER_UNAVAILABLE", error: err.message });
        }
        return sendJson(500, { success: false, error: err.message || "Could not open folder chooser." });
      }
    }

    // 0b. API: Project Switcher & Multi-Project Creation Endpoints
    if (url.pathname === "/api/studio/projects" && req.method === "GET") {
      try {
        const projects = discoverProjects();
        return sendJson(200, {
          success: true,
          currentWorkspace: orchestrator.getWorkspaceDir(),
          projects,
          settings: buildSettingsPayload()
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

        let baseDir: string;
        if (typeof body.baseDir === "string" && body.baseDir.trim()) {
          try {
            baseDir = expandHomePath(body.baseDir);
          } catch (err: any) {
            return sendJson(400, { success: false, code: err.code || "INVALID_SITES_DIR", error: err.message });
          }
        } else {
          baseDir = getDefaultNewProjectBaseDir();
        }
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
        if (body.saveAsDefault === true) {
          sessionSitesDirOverride = configStore.setSitesDir(baseDir);
        }
        try {
          configStore.addRecentProject(targetDir);
        } catch {
          // Non-fatal if user config directory is read-only
        }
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
          settings: buildSettingsPayload(),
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
      try {
        configStore.removeRecentProject(removedDir);
      } catch {
        // Non-fatal if user config directory is read-only
      }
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
        const queryDir = url.searchParams.get("dir") || url.searchParams.get("workspaceDir");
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
      const rawStatus = orchestrator.getStatus();
      const hasLoadedSpec = fs.existsSync(path.join(rawStatus.workspaceDir, "sitespec.yaml"));
      const currentStatus = {
        ...rawStatus,
        projectName: hasLoadedSpec ? rawStatus.projectName : "No Project",
        createInSubfolder: !hasExplicitWorkspace
      };
      const initialProjects = discoverProjects();
      res.end(renderStudioShellHtml(currentStatus, initialProjects));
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

