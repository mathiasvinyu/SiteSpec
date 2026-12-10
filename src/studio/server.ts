import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import { generateSiteSpecFromDiscovery, StudioWizardData } from "./discovery-engine.js";
import { evaluateGenerationGate } from "../cli/generation-gate.js";
import { SpecEditor, diffToOps } from "../blueprint/spec-editor.js";
import { StudioEditError, unwrapEdit } from "./edit-errors.js";
import { handleProjectRoute } from "./project-routes.js";
import { handleAssistantRoute, AssistantState } from "./assistant-routes.js";
import { PreviewManager } from "./preview-manager.js";
import type { LivePreviewOptions } from "../preview/live-preview.js";
import type { LlmProvider } from "../ai/llm-provider.js";
import { inspectWizardTarget, recordWizardWrite, backUpSpec } from "./safe-write.js";
import { generateAstroSite } from "@sitespec/astro-generator";
import { formatSiteSpec, parseSiteSpec } from "../canonical/serializer.js";
import { ProcessOrchestrator } from "./process-orchestrator.js";
import { RefinementAssistantService } from "@sitespec/refinement-assistant";
import { StudioTokenModifier } from "./token-modifier.js";
import { NodeMutator } from "./node-mutator.js";
import { CMSDriftDetector } from "./cms-drift-detector.js";
import { StudioCopilotEngine } from "./copilot-engine.js";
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
  const outDir = options.outDir || path.resolve(process.cwd(), "studio-site");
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

  // Helper to discover all projects containing sitespec.yaml in the workspace root
  function discoverProjects(rootDir: string = process.cwd()) {
    const projects: Array<{ dir: string; name: string; brandName?: string; archetype?: string; primaryDomain?: string; isCurrent: boolean }> = [];
    const currentDir = orchestrator.getWorkspaceDir();

    const scanDirs = [rootDir];
    try {
      const entries = fs.readdirSync(rootDir, { withFileTypes: true });
      for (const ent of entries) {
        if (ent.isDirectory() && !ent.name.startsWith(".") && ent.name !== "node_modules" && ent.name !== "dist" && ent.name !== "tmp") {
          const subDir = path.join(rootDir, ent.name);
          scanDirs.push(subDir);
          if (ent.name === "demo-sites" || ent.name === "demos") {
            try {
              const subEntries = fs.readdirSync(subDir, { withFileTypes: true });
              for (const subEnt of subEntries) {
                if (subEnt.isDirectory() && !subEnt.name.startsWith(".")) {
                  scanDirs.push(path.join(subDir, subEnt.name));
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

    // Ensure the current workspace dir is checked even if external
    if (!scanDirs.includes(currentDir)) {
      scanDirs.push(currentDir);
    }

    for (const d of scanDirs) {
      const specPath = path.join(d, "sitespec.yaml");
      if (fs.existsSync(specPath)) {
        try {
          const raw = fs.readFileSync(specPath, "utf8");
          const parsed = YAML.parse(raw);
          const name = parsed?.site?.name || parsed?.business?.brandName || path.basename(d);
          const brandName = parsed?.business?.brandName || name;
          const archetype = parsed?.business?.industry || "saas";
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

    // Feature 036: AI Specification Co-Pilot Endpoints
    if (url.pathname === "/api/studio/copilot/chat" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const engine = new StudioCopilotEngine(targetDir);
        const message = engine.processMessage(body);
        return sendJson(200, { success: true, message });
      } catch (err: any) {
        return sendJson(500, { success: false, error: err.message });
      }
    }

    if (url.pathname === "/api/studio/copilot/apply" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const body = bodyStr ? JSON.parse(bodyStr) : {};
        const targetDir = body.workspaceDir || orchestrator.getWorkspaceDir();
        const engine = new StudioCopilotEngine(targetDir);
        const result = engine.applyProposal(body, { confirmRevokeApproval: body.confirmRevokeApproval, ifMatch: body.ifMatch });
        return sendJson(200, result);
      } catch (err: any) {
        if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON());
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

    // 0. API: Project Switcher Endpoints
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

    // 6. API: Build / Generate from Wizard
    if (url.pathname === "/api/build" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const wizardData: StudioWizardData & { confirmOverwrite?: boolean } = JSON.parse(bodyStr);
        const spec = generateSiteSpecFromDiscovery(wizardData);
        const yamlContent = formatSiteSpec(spec, "yaml");

        // Never replace a spec that has been edited since the wizard wrote it, unless asked to (and then keep a copy).
        const target = inspectWizardTarget(outDir);
        let backup: string | undefined;
        if (target.state === "modified") {
          if (!wizardData.confirmOverwrite) {
            return sendJson(409, {
              error: "A specification that was edited after the wizard wrote it already exists here. Building would replace it.",
              code: "SPEC_MODIFIED",
              specPath: target.specPath
            });
          }
          backup = backUpSpec(target.specPath);
        }

        // The wizard output must at least be a valid draft before anything is generated from it.
        const gate = evaluateGenerationGate(yamlContent, { draft: true });
        if (!gate.ok) {
          return sendJson(422, { error: "The wizard produced a specification that does not validate.", code: "SPEC_INVALID", problems: gate.blockers });
        }

        if (!fs.existsSync(outDir)) {
          fs.mkdirSync(outDir, { recursive: true });
        }
        fs.writeFileSync(target.specPath, yamlContent, "utf8");
        recordWizardWrite(outDir, yamlContent);

        const compileResult = await generateAstroSite(spec, {
          outDir,
          mode: "sync"
        });

        return sendJson(200, {
          success: true,
          draft: true,
          outDir,
          backup,
          filesGenerated: compileResult.filesWritten.length,
          spec
        });
      } catch (err: any) {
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
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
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
      font-family: 'Plus Jakarta Sans', sans-serif;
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
      gap: 1rem;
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

    /* Discovery Wizard Styling */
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
          <div class="project-switcher-footer">
            <button class="btn btn-primary" style="font-size: 0.78rem; padding: 0.35rem 0.75rem;" onclick="openNewProjectWizard(event)">✨ + New Project</button>
          </div>
        </div>
      </div>
    </div>

    <div class="server-controls">
      <div id="pill-web" class="status-pill status-${initialStatus.web.state}">
        <span class="status-dot"></span>
        <span>Web: <span id="web-port">:4321</span></span>
      </div>
      <div id="pill-cms" class="status-pill status-${initialStatus.cms.state}">
        <span class="status-dot"></span>
        <span>CMS: <span id="cms-port">:3000</span></span>
      </div>

      <button id="btn-toggle-servers" class="btn btn-primary" onclick="toggleServers()">
        ▶ Start Servers
      </button>

      <a id="btn-cms-admin" href="http://localhost:3000/admin" target="_blank" class="btn btn-secondary">
        ⚙ Open CMS Admin
      </a>

      <button class="btn btn-secondary" onclick="toggleLogs()">
        📋 Logs
      </button>
    </div>
  </header>

  <div class="tab-bar">
    <button class="tab-btn active" data-tab="project" onclick="switchTab('project')">🧭 Project</button>
    <button class="tab-btn" data-tab="preview" onclick="switchTab('preview')">👁 Live Hub & Preview</button>
    <button class="tab-btn" data-tab="cms-sync" onclick="switchTab('cms-sync')">🔄 CMS Sync & Drift</button>
    <button class="tab-btn" data-tab="deploy" onclick="switchTab('deploy')">📦 Release & Edge Config</button>
    <button class="tab-btn" data-tab="wizard" onclick="switchTab('wizard')">✨ Discovery Wizard</button>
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
          <input type="text" id="refine-input" class="refine-input" placeholder="Insert a spec template (e.g. 'Add pricing table', 'Add FAQ', 'Apply dark palette')..." onkeydown="if(event.key==='Enter') triggerCopilotPrompt()">
          <button class="btn btn-primary" onclick="triggerCopilotPrompt()">🧩 Insert Template</button>
          <button class="btn btn-secondary" onclick="toggleCopilotDrawer()">📋 Templates</button>
        </div>

        <!-- Feature 036: Spec Template Assistant Drawer -->
        <div id="copilot-drawer" class="inspector-drawer" style="width: 440px;">
          <div class="inspector-header">
            <h4>🧩 Spec Template Assistant</h4>
            <button class="btn btn-secondary" style="padding: 2px 8px; font-size: 0.8rem;" onclick="toggleCopilotDrawer()">✕</button>
          </div>
          <div id="copilot-messages" class="inspector-body" style="padding: 1rem; gap: 1rem;">
            <div style="background: rgba(255,255,255,0.04); border-radius: 8px; padding: 1rem; font-size: 0.85rem; color: #cbd5e1;">
              🧩 <strong>Built-in Spec Templates</strong><br>
              Add common SiteSpec v1 sections or apply a WCAG AA palette through the validated spec editor with a reviewable diff. For AI-assisted research synthesis, use the <strong>Project → Research</strong> tab.
            </div>
          </div>
          <div style="padding: 0.75rem 1rem; border-top: 1px solid var(--border); background: #0b1120; display: flex; flex-direction: column; gap: 0.5rem;">
            <div id="copilot-chips" style="display: flex; gap: 0.4rem; overflow-x: auto; padding-bottom: 0.25rem;">
              <button class="btn btn-secondary" style="font-size: 0.75rem; white-space: nowrap; padding: 2px 8px;" onclick="sendCopilotChip('Add 3-Tier Pricing Table')">+ Pricing Table</button>
              <button class="btn btn-secondary" style="font-size: 0.75rem; white-space: nowrap; padding: 2px 8px;" onclick="sendCopilotChip('Add FAQ Section')">+ FAQ Section</button>
              <button class="btn btn-secondary" style="font-size: 0.75rem; white-space: nowrap; padding: 2px 8px;" onclick="sendCopilotChip('Apply Dark Palette')">🎨 Dark Theme</button>
            </div>
            <div style="display: flex; gap: 0.5rem;">
              <input type="text" id="copilot-chat-input" class="refine-input" style="flex: 1;" placeholder="Ask copilot..." onkeydown="if(event.key==='Enter') sendCopilotChat()">
              <button class="btn btn-primary" onclick="sendCopilotChat()">Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: Discovery Wizard Mode -->
    <div id="tab-cms-sync" class="tab-content" style="position: relative; overflow-y: auto; padding: 2rem;">
      <div style="max-width: 1000px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 1rem;">
          <div>
            <h2 style="margin: 0; font-size: 1.5rem; color: #f8fafc; display: flex; align-items: center; gap: 0.5rem;">
              🔄 Headless CMS Sync & Drift Detection
            </h2>
            <p style="margin: 0.25rem 0 0 0; color: #94a3b8; font-size: 0.875rem;">
              Compare live CMS schemas against sitespec.yaml and reconcile drifted fields in one click.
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

    <!-- TAB 4: Discovery Wizard Mode -->
    <div id="tab-wizard" class="tab-content" style="position: relative; overflow-y: auto;">
      <div class="wizard-container">
        <div class="wizard-header">
          <h2>✨ SiteSpec Discovery Wizard</h2>
          <p>Answer a few questions to synthesize an enterprise specification and generate a full Astro + Payload CMS web application.</p>
        </div>

        <!-- Steps Progress -->
        <div class="wizard-steps-indicator">
          <div class="wizard-step-node active" id="step-indicator-1" onclick="goToWizardStep(1)">
            <span class="step-badge">1</span>
            <span>Brand & Archetype</span>
          </div>
          <div class="wizard-step-node" id="step-indicator-2" onclick="goToWizardStep(2)">
            <span class="step-badge">2</span>
            <span>Design & Palette</span>
          </div>
          <div class="wizard-step-node" id="step-indicator-3" onclick="goToWizardStep(3)">
            <span class="step-badge">3</span>
            <span>Capabilities & Launch</span>
          </div>
        </div>

        <!-- Wizard Card Step 1: Brand & Archetype -->
        <div id="wizard-step-1" class="wizard-step-card active">
          <h3 style="font-size: 1.15rem; color: #fff; margin: 0 0 0.5rem 0;">1. Identity & Business Model</h3>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="wizard-form-group">
              <label for="wiz-brand-name">Brand / Organization Name *</label>
              <input type="text" id="wiz-brand-name" class="wizard-input" placeholder="e.g. Apex Health Technologies" required>
              <span class="hint">Your official legal or operational business identity.</span>
            </div>
            <div class="wizard-form-group">
              <label for="wiz-tagline">Tagline</label>
              <input type="text" id="wiz-tagline" class="wizard-input" placeholder="e.g. Precision Diagnostics at Scale">
              <span class="hint">Short elevator motto or summary.</span>
            </div>
          </div>

          <div class="wizard-form-group">
            <label>Industry Archetype *</label>
            <span class="hint" style="margin-bottom: 0.5rem;">Select the architectural blueprint tailored for your business vertical:</span>
            <div class="grid-options" id="archetype-options">
              <div class="option-card selected" onclick="selectArchetype('saas', this)">
                <h4>☁️ SaaS Platform <span style="font-size: 0.75rem; color: #60a5fa;">Popular</span></h4>
                <p>Telemetry, multi-tier pricing, product quickstarts, and interactive developer docs.</p>
              </div>
              <div class="option-card" onclick="selectArchetype('professional-services', this)">
                <h4>🏛️ Professional Services</h4>
                <p>Advisory, case studies, partner bios, trust accreditations, and client intake flows.</p>
              </div>
              <div class="option-card" onclick="selectArchetype('enterprise', this)">
                <h4>🏢 Enterprise B2B</h4>
                <p>Complex solutions, compliance badges, whitepapers, and multi-region contact.</p>
              </div>
              <div class="option-card" onclick="selectArchetype('local-business', this)">
                <h4>📍 Local Business</h4>
                <p>Service areas, hours, quick phone booking, reviews, and interactive directions.</p>
              </div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="wizard-form-group">
              <label for="wiz-email">Contact Email</label>
              <input type="email" id="wiz-email" class="wizard-input" placeholder="contact@example.com">
            </div>
            <div class="wizard-form-group">
              <label for="wiz-phone">Contact Phone</label>
              <input type="text" id="wiz-phone" class="wizard-input" placeholder="+1 (555) 019-2834">
            </div>
          </div>

          <div class="wizard-actions">
            <div></div>
            <button class="btn btn-primary" onclick="goToWizardStep(2)">Next: Aesthetic & Style →</button>
          </div>
        </div>

        <!-- Wizard Card Step 2: Design & Palette -->
        <div id="wizard-step-2" class="wizard-step-card">
          <h3 style="font-size: 1.15rem; color: #fff; margin: 0 0 0.5rem 0;">2. Aesthetic Theme & Typography</h3>

          <div class="wizard-form-group">
            <label>Color Theme & Mood *</label>
            <span class="hint" style="margin-bottom: 0.5rem;">Select a balanced design system palette compliant with WCAG AA contrast:</span>
            <div class="grid-options" id="color-options">
              <div class="option-card selected" onclick="selectColorTheme('navy-corporate', this)">
                <h4>Navy Corporate</h4>
                <p>Authoritative deep navy and azure accent with warm gold highlights.</p>
                <div class="color-swatch-group">
                  <div class="color-swatch" style="background: #1e3a8a;"></div>
                  <div class="color-swatch" style="background: #0284c7;"></div>
                  <div class="color-swatch" style="background: #f59e0b;"></div>
                </div>
              </div>
              <div class="option-card" onclick="selectColorTheme('emerald-modern', this)">
                <h4>Emerald Modern</h4>
                <p>Sophisticated deep forest green, teal, and energetic mint accent.</p>
                <div class="color-swatch-group">
                  <div class="color-swatch" style="background: #065f46;"></div>
                  <div class="color-swatch" style="background: #0d9488;"></div>
                  <div class="color-swatch" style="background: #10b981;"></div>
                </div>
              </div>
              <div class="option-card" onclick="selectColorTheme('purple-digital', this)">
                <h4>Purple Digital</h4>
                <p>Innovative royal purple, violet gradient, and bright pink highlight.</p>
                <div class="color-swatch-group">
                  <div class="color-swatch" style="background: #581c87;"></div>
                  <div class="color-swatch" style="background: #7c3aed;"></div>
                  <div class="color-swatch" style="background: #ec4899;"></div>
                </div>
              </div>
              <div class="option-card" onclick="selectColorTheme('slate-minimal', this)">
                <h4>Slate Minimal</h4>
                <p>Clean editorial charcoal and slate with a focused cobalt blue link color.</p>
                <div class="color-swatch-group">
                  <div class="color-swatch" style="background: #334155;"></div>
                  <div class="color-swatch" style="background: #475569;"></div>
                  <div class="color-swatch" style="background: #2563eb;"></div>
                </div>
              </div>
              <div class="option-card" onclick="selectColorTheme('amber-warm', this)">
                <h4>Amber Warm</h4>
                <p>Inviting terracotta, warm bronze, and golden amber tones.</p>
                <div class="color-swatch-group">
                  <div class="color-swatch" style="background: #78350f;"></div>
                  <div class="color-swatch" style="background: #b45309;"></div>
                  <div class="color-swatch" style="background: #d97706;"></div>
                </div>
              </div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="wizard-form-group">
              <label for="wiz-font">Primary Typography</label>
              <select id="wiz-font" class="wizard-select">
                <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Geometric)</option>
                <option value="Inter">Inter (Clean High-Legibility)</option>
                <option value="Cabinet Grotesk">Cabinet Grotesk (Editorial Bold)</option>
                <option value="General Sans">General Sans (Neutral Swiss)</option>
              </select>
            </div>
            <div class="wizard-form-group">
              <label for="wiz-headline">Custom Hero Headline (Optional)</label>
              <input type="text" id="wiz-headline" class="wizard-input" placeholder="e.g. Next-Generation Distributed Telemetry">
            </div>
          </div>

          <div class="wizard-actions">
            <button class="btn btn-secondary" onclick="goToWizardStep(1)">← Back</button>
            <button class="btn btn-primary" onclick="goToWizardStep(3)">Next: Interactive Features →</button>
          </div>
        </div>

        <!-- Wizard Card Step 3: Interactive Features & Generation -->
        <div id="wizard-step-3" class="wizard-step-card">
          <h3 style="font-size: 1.15rem; color: #fff; margin: 0 0 0.5rem 0;">3. Capabilities, Modules & Launch</h3>
          <p style="color: var(--text-muted); font-size: 0.85rem; margin: 0;">Configure interactive web application features to include in your synthesized specification:</p>

          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            <label class="checkbox-card">
              <input type="checkbox" id="wiz-feat-estimator" checked>
              <div>
                <strong style="color: #fff; font-size: 0.9rem; display: block;">Interactive Estimator Wizard</strong>
                <span style="color: var(--text-muted); font-size: 0.8rem;">Multi-step qualification and project cost calculator with custom webhook dispatch.</span>
              </div>
            </label>

            <label class="checkbox-card">
              <input type="checkbox" id="wiz-feat-search" checked>
              <div>
                <strong style="color: #fff; font-size: 0.9rem; display: block;">Client-Side Instant Search</strong>
                <span style="color: var(--text-muted); font-size: 0.8rem;">Real-time faceted filter and fuzzy search over capabilities, services, or documentation.</span>
              </div>
            </label>

            <label class="checkbox-card">
              <input type="checkbox" id="wiz-feat-portal">
              <div>
                <strong style="color: #fff; font-size: 0.9rem; display: block;">Client Portal & Authentication Wireframe</strong>
                <span style="color: var(--text-muted); font-size: 0.8rem;">Protected route framework with dashboard, activity timelines, and session state.</span>
              </div>
            </label>

            <label class="checkbox-card">
              <input type="checkbox" id="wiz-feat-cms" checked>
              <div>
                <strong style="color: #fff; font-size: 0.9rem; display: block;">Payload CMS Content Hydration</strong>
                <span style="color: var(--text-muted); font-size: 0.8rem;">Seed CMS database with matching blocks and live preview handshake bindings.</span>
              </div>
            </label>
          </div>

          <div class="wizard-actions">
            <button class="btn btn-secondary" onclick="goToWizardStep(2)">← Back</button>
            <button class="btn btn-primary" style="background: #10b981; border: none; font-size: 0.95rem; padding: 0.65rem 1.5rem;" onclick="submitDiscoveryWizard()">🚀 Synthesize & Launch Site</button>
          </div>
        </div>

        <!-- Overlay Spinner during build -->
        <div id="wizard-progress-overlay" class="wizard-progress-overlay">
          <div class="spinner"></div>
          <h4 id="wizard-progress-title" style="color: #fff; margin: 0; font-size: 1.1rem;">Synthesizing SiteSpec Blueprint...</h4>
          <p id="wizard-progress-msg" style="color: var(--text-muted); font-size: 0.85rem; margin: 0;">Generating deterministic Astro components & Payload collections...</p>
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
    });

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
          updateUI();
          reloadPreview();
          showStudioToast('Active project switched to: ' + data.projectName, 'success', 'Workspace Switched');
        } else {
          showStudioToast('Failed to switch project: ' + (data.error || 'Unknown error'), 'error', 'Error');
        }
      } catch (err) {
        showStudioToast('Project switch error: ' + err.message, 'error', 'Error');
      }
    }

    function openNewProjectWizard(event) {
      if (event) event.stopPropagation();
      const menu = document.getElementById('project-switcher-menu');
      if (menu) menu.classList.remove('active');
      switchTab('wizard');
      goToWizardStep(1);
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

    function toggleCopilotDrawer() {
      const drawer = document.getElementById('copilot-drawer');
      if (drawer) drawer.classList.toggle('active');
    }

    function triggerCopilotPrompt() {
      const input = document.getElementById('refine-input');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      const drawer = document.getElementById('copilot-drawer');
      if (drawer && !drawer.classList.contains('active')) {
        drawer.classList.add('active');
      }
      sendCopilotMessage(text);
    }

    function sendCopilotChip(chipText) {
      sendCopilotMessage(chipText);
    }

    function sendCopilotChat() {
      const input = document.getElementById('copilot-chat-input');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      sendCopilotMessage(text);
    }

    async function sendCopilotMessage(userText) {
      const messagesContainer = document.getElementById('copilot-messages');
      const chipsContainer = document.getElementById('copilot-chips');

      // Append user bubble
      const userBubble = document.createElement('div');
      userBubble.style.alignSelf = 'flex-end';
      userBubble.style.background = '#2563eb';
      userBubble.style.color = '#fff';
      userBubble.style.padding = '0.6rem 0.9rem';
      userBubble.style.borderRadius = '12px 12px 2px 12px';
      userBubble.style.maxWidth = '85%';
      userBubble.style.fontSize = '0.85rem';
      userBubble.textContent = userText;
      messagesContainer.appendChild(userBubble);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;

      // Loading bubble
      const loadingBubble = document.createElement('div');
      loadingBubble.style.alignSelf = 'flex-start';
      loadingBubble.style.background = '#1e293b';
      loadingBubble.style.color = '#94a3b8';
      loadingBubble.style.padding = '0.6rem 0.9rem';
      loadingBubble.style.borderRadius = '12px 12px 12px 2px';
      loadingBubble.style.fontSize = '0.85rem';
      loadingBubble.textContent = 'Thinking and analyzing specification...';
      messagesContainer.appendChild(loadingBubble);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;

      try {
        const res = await fetch('/api/studio/copilot/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userText })
        });
        const data = await res.json();
        messagesContainer.removeChild(loadingBubble);

        if (data.success && data.message) {
          const msg = data.message;
          const botBubble = document.createElement('div');
          botBubble.style.alignSelf = 'flex-start';
          botBubble.style.background = '#1e293b';
          botBubble.style.color = '#f8fafc';
          botBubble.style.padding = '0.75rem 1rem';
          botBubble.style.borderRadius = '12px 12px 12px 2px';
          botBubble.style.maxWidth = '90%';
          botBubble.style.display = 'flex';
          botBubble.style.flexDirection = 'column';
          botBubble.style.gap = '0.5rem';
          botBubble.style.fontSize = '0.85rem';

          const textEl = document.createElement('div');
          textEl.textContent = msg.text;
          botBubble.appendChild(textEl);

          // Render Proposal Diff if present
          if (msg.proposal) {
            const prop = msg.proposal;
            const diffCard = document.createElement('div');
            diffCard.style.background = '#0b1120';
            diffCard.style.border = '1px solid var(--border)';
            diffCard.style.borderRadius = '6px';
            diffCard.style.padding = '0.6rem';
            diffCard.style.display = 'flex';
            diffCard.style.flexDirection = 'column';
            diffCard.style.gap = '0.4rem';

            const diffTitle = document.createElement('strong');
            diffTitle.style.color = '#38bdf8';
            diffTitle.textContent = '📋 ' + prop.title;
            diffCard.appendChild(diffTitle);

            const pre = document.createElement('pre');
            pre.style.margin = '0';
            pre.style.padding = '0.5rem';
            pre.style.background = '#060911';
            pre.style.borderRadius = '4px';
            pre.style.fontSize = '0.75rem';
            pre.style.fontFamily = 'monospace';
            pre.style.overflowX = 'auto';
            pre.style.maxHeight = '140px';

            (prop.diffLines || []).forEach(line => {
              const lineSpan = document.createElement('div');
              lineSpan.textContent = line.content;
              if (line.type === 'add') lineSpan.style.color = '#4ade80';
              else if (line.type === 'remove') lineSpan.style.color = '#f87171';
              else lineSpan.style.color = '#94a3b8';
              pre.appendChild(lineSpan);
            });
            diffCard.appendChild(pre);

            const applyBtn = document.createElement('button');
            applyBtn.className = 'btn btn-primary';
            applyBtn.style.padding = '4px 10px';
            applyBtn.style.fontSize = '0.8rem';
            applyBtn.textContent = '✓ Apply Changes to Spec';
            applyBtn.onclick = () => applyCopilotProposal(prop, applyBtn);
            diffCard.appendChild(applyBtn);

            botBubble.appendChild(diffCard);
          }

          messagesContainer.appendChild(botBubble);
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          // Update Quick Action Chips
          if (chipsContainer && msg.quickActions) {
            chipsContainer.innerHTML = '';
            msg.quickActions.forEach(qa => {
              const chip = document.createElement('button');
              chip.className = 'btn btn-secondary';
              chip.style.fontSize = '0.75rem';
              chip.style.whiteSpace = 'nowrap';
              chip.style.padding = '2px 8px';
              chip.textContent = qa;
              chip.onclick = () => sendCopilotChip(qa);
              chipsContainer.appendChild(chip);
            });
          }
        } else {
          showStudioToast(data.error || 'Copilot failed to respond', 'error', 'Error');
        }
      } catch (err) {
        if (loadingBubble.parentNode) messagesContainer.removeChild(loadingBubble);
        showStudioToast(err.message, 'error', 'Error');
      }
    }

    async function applyCopilotProposal(proposal, btn) {
      if (btn) btn.disabled = true;
      try {
        const { data } = await postStudioEdit('/api/studio/copilot/apply', { proposalId: proposal.proposalId, proposal });
        if (data.cancelled) {
          if (btn) btn.disabled = false;
          return;
        }
        if (data.success) {
          showStudioToast('Successfully applied "' + proposal.title + '" to sitespec.yaml', 'success', 'Spec Updated');
          if (btn) {
            btn.textContent = '✓ Applied';
            btn.className = 'btn btn-secondary';
          }
          // Signal preview canvas live reload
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
          showStudioToast(data.error || 'Failed to apply proposal', 'error', 'Error');
          if (btn) btn.disabled = false;
        }
      } catch (err) {
        showStudioToast(err.message, 'error', 'Error');
        if (btn) btn.disabled = false;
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

    /* Wizard Logic */
    let selectedArchetype = 'saas';
    let selectedColorTheme = 'navy-corporate';

    function selectArchetype(archetype, el) {
      selectedArchetype = archetype;
      document.querySelectorAll('#archetype-options .option-card').forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
    }

    function selectColorTheme(theme, el) {
      selectedColorTheme = theme;
      document.querySelectorAll('#color-options .option-card').forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
    }

    function goToWizardStep(stepNum) {
      if (stepNum > 1) {
        const brand = document.getElementById('wiz-brand-name').value.trim();
        if (!brand) {
          showStudioToast('Please enter your Brand / Organization Name to continue.', 'warning', 'Required Field');
          document.getElementById('wiz-brand-name').focus();
          return;
        }
      }

      for (let i = 1; i <= 3; i++) {
        const card = document.getElementById('wizard-step-' + i);
        const node = document.getElementById('step-indicator-' + i);
        if (i === stepNum) {
          card.classList.add('active');
          node.classList.add('active');
        } else {
          card.classList.remove('active');
          node.classList.remove('active');
          if (i < stepNum) {
            node.classList.add('completed');
          } else {
            node.classList.remove('completed');
          }
        }
      }
    }

    async function submitDiscoveryWizard() {
      const brandName = document.getElementById('wiz-brand-name').value.trim();
      if (!brandName) {
        showStudioToast('Brand Name is required.', 'warning', 'Required Field');
        goToWizardStep(1);
        return;
      }

      const tagline = document.getElementById('wiz-tagline').value.trim();
      const email = document.getElementById('wiz-email').value.trim();
      const phone = document.getElementById('wiz-phone').value.trim();
      const font = document.getElementById('wiz-font').value;
      const headline = document.getElementById('wiz-headline').value.trim();

      const enableEstimatorWizard = document.getElementById('wiz-feat-estimator').checked;
      const enableInstantSearch = document.getElementById('wiz-feat-search').checked;
      const enableClientPortal = document.getElementById('wiz-feat-portal').checked;
      const enableCmsHydration = document.getElementById('wiz-feat-cms').checked;

      const payload = {
        businessName: brandName,
        tagline: tagline || brandName,
        archetype: selectedArchetype,
        contactEmail: email,
        contactPhone: phone,
        fontMood: font,
        headline: headline || undefined,
        colorTheme: selectedColorTheme,
        enableEstimatorWizard,
        enableInstantSearch,
        enableClientPortal,
        enableCmsHydration
      };

      const overlay = document.getElementById('wizard-progress-overlay');
      overlay.style.display = 'flex';

      try {
        const res = await fetch('/api/build', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          document.getElementById('wizard-progress-msg').textContent = 'Project synthesized! Switching to preview...';
          setTimeout(() => {
            overlay.style.display = 'none';
            switchTab('preview');
            reloadPreview();
            showStudioToast('Project successfully synthesized from Discovery Wizard!', 'success', 'Build Complete');
          }, 1200);
        } else {
          overlay.style.display = 'none';
          showStudioToast('Generation failed: ' + (data.error || 'Unknown error'), 'error', 'Error');
        }
      } catch (err) {
        overlay.style.display = 'none';
        showStudioToast('Request failed: ' + err.message, 'error', 'Error');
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
