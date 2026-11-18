import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { generateSiteSpecFromDiscovery, StudioWizardData } from "./discovery-engine.js";
import { generateAstroSite } from "@sitespec/astro-generator";
import { formatSiteSpec, parseSiteSpec } from "../canonical/serializer.js";
import { ProcessOrchestrator } from "./process-orchestrator.js";
import { RefinementAssistantService } from "@sitespec/refinement-assistant";
import { StudioTokenModifier } from "./token-modifier.js";

export interface StudioServerOptions {
  port?: number;
  outDir?: string;
  workspaceDir?: string;
}

export function startStudioServer(options: StudioServerOptions = {}): http.Server {
  const port = options.port || 3456;
  const outDir = options.outDir || path.resolve(process.cwd(), "studio-site");
  
  // Detect workspace directory: explicit option, or current working dir if sitespec.yaml exists, or check my-headless-corp
  let activeWorkspaceDir = options.workspaceDir
    ? path.resolve(options.workspaceDir)
    : fs.existsSync(path.resolve(process.cwd(), "sitespec.yaml"))
      ? process.cwd()
      : fs.existsSync(path.resolve(process.cwd(), "my-headless-corp/sitespec.yaml"))
        ? path.resolve(process.cwd(), "my-headless-corp")
        : process.cwd();

  const orchestrator = ProcessOrchestrator.getInstance(activeWorkspaceDir);

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);

    // CORS headers
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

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
        const result = modifier.updateTokens(body.tokens || {});
        return sendJson(200, result);
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // 5. API: AI Refine Apply
    if (url.pathname === "/api/refine/apply" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const { proposedSpec, workspaceDir } = JSON.parse(bodyStr);
        const targetDir = workspaceDir ? path.resolve(workspaceDir) : orchestrator.getWorkspaceDir();
        const specPath = path.join(targetDir, "sitespec.yaml");

        // Write updated spec
        const updatedYaml = formatSiteSpec(proposedSpec, "yaml");
        fs.writeFileSync(specPath, updatedYaml, "utf8");

        return sendJson(200, {
          success: true,
          message: "Specification updated on disk.",
          specPath
        });
      } catch (err: any) {
        return sendJson(500, { error: err.message });
      }
    }

    // 6. API: Build / Generate from Wizard
    if (url.pathname === "/api/build" && req.method === "POST") {
      try {
        const bodyStr = await readBody();
        const wizardData: StudioWizardData = JSON.parse(bodyStr);
        const spec = generateSiteSpecFromDiscovery(wizardData);

        if (!fs.existsSync(outDir)) {
          fs.mkdirSync(outDir, { recursive: true });
        }
        const yamlContent = formatSiteSpec(spec, "yaml");
        fs.writeFileSync(path.join(outDir, "sitespec.yaml"), yamlContent, "utf8");

        const compileResult = await generateAstroSite(spec, {
          outDir,
          mode: "sync"
        });

        return sendJson(200, {
          success: true,
          outDir,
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
      res.end(getStudioHtml(currentStatus, hasWorkspace));
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  });

  server.listen(port, () => {
    console.log(`\n✨ SiteSpec Studio running at http://localhost:${port}`);
    console.log(`👉 Open the URL in your browser to manage, preview, and build your site.\n`);
  });

  return server;
}

function getStudioHtml(initialStatus: any, hasWorkspace: boolean): string {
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
      background: rgba(255,255,255,0.03);
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      border: 1px solid var(--border);
    }
    .workspace-indicator strong {
      color: #fff;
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
    }
    .preview-frame-wrapper iframe {
      width: 100%;
      height: 100%;
      flex: 1;
      border: none;
      background: #fff;
      display: block;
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
  </style>
</head>
<body>
  <header>
    <div class="header-left">
      <div class="logo">
        <span>⚡ SiteSpec</span>
        <span class="badge">Studio Hub</span>
      </div>
      <div class="workspace-indicator">
        <span>Workspace:</span>
        <strong id="ws-name">${prjName}</strong>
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
    <button class="tab-btn active" onclick="switchTab('preview')">👁 Live Hub & Preview</button>
    <button class="tab-btn" onclick="switchTab('wizard')">✨ Discovery Wizard</button>
  </div>

  <main>
    <!-- TAB 1: Hub & Preview -->
    <div id="tab-preview" class="tab-content active">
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
        </div>

        <!-- Refine Prompt Bar -->
        <div class="refine-bar">
          <input type="text" id="refine-input" class="refine-input" placeholder="Prompt AI to refine your site (e.g. 'Add a 3-tier pricing table and an FAQ section')..." onkeydown="if(event.key==='Enter') submitRefine()">
          <button class="btn btn-primary" onclick="submitRefine()">✨ Refine with AI</button>
        </div>
      </div>
    </div>

    <!-- TAB 2: Wizard Mode (legacy creation) -->
    <div id="tab-wizard" class="tab-content">
      <div style="padding: 2rem; max-width: 800px; margin: 0 auto;">
        <h2>SiteSpec Discovery Wizard</h2>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Create a fresh specification and spin up a new web project.</p>
        <button class="btn btn-primary" onclick="location.reload()">Reload Generator</button>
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

  <script>
    let currentStatus = ${JSON.stringify(initialStatus)};
    let activeProposedSpec = null;

    function switchTab(name) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      if (name === 'preview') {
        document.querySelector('.tab-btn:nth-child(1)').classList.add('active');
        document.getElementById('tab-preview').classList.add('active');
      } else {
        document.querySelector('.tab-btn:nth-child(2)').classList.add('active');
        document.getElementById('tab-wizard').classList.add('active');
      }
    }

    function setViewport(width, btn) {
      document.querySelectorAll('.viewport-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('preview-wrapper').style.maxWidth = width + 'px';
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
        setTimeout(fetchStatus, 300);
      } catch (e) {
        alert('Server operation failed: ' + e.message);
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
          alert('Refinement error: ' + (data.error || 'Failed to generate proposal'));
        }
      } catch (e) {
        alert('Refinement request failed: ' + e.message);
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
        const res = await fetch('/api/studio/tokens', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tokens: {
              actionPrimary: primary,
              actionSecondary: secondary,
              radiusLg: radius
            }
          })
        });
        const data = await res.json();
        if (data.success) {
          reloadPreview();
        } else {
          alert('Failed to save tokens: ' + (data.error || 'Unknown error'));
        }
      } catch (e) {
        alert('Failed to save tokens: ' + e.message);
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
          alert('Specification updated! The dev server will automatically reload.');
          closeModal();
          document.getElementById('refine-input').value = '';
          reloadPreview();
        } else {
          alert('Failed to apply spec: ' + data.error);
        }
      } catch (e) {
        alert('Failed to apply: ' + e.message);
      }
    }

    // Polling status every 2 seconds
    setInterval(fetchStatus, 2000);
    updateUI();
  </script>
</body>
</html>`;
}
