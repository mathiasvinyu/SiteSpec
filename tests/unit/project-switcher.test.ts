import { describe, it, expect, beforeEach, afterEach } from "vitest";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { startStudioServer } from "../../src/studio/server.js";

describe("Studio Project Switcher Endpoints", () => {
  const testWorkspace1 = path.resolve(process.cwd(), "tmp/test-project-1");
  const testWorkspace2 = path.resolve(process.cwd(), "tmp/test-project-2");
  let server: http.Server;

  beforeEach(() => {
    fs.mkdirSync(testWorkspace1, { recursive: true });
    fs.writeFileSync(
      path.join(testWorkspace1, "sitespec.yaml"),
      `
site:
  id: site-alpha
  name: Alpha Corp
business:
  brandName: Alpha Corp
  industry: saas
`,
      "utf8"
    );

    fs.mkdirSync(testWorkspace2, { recursive: true });
    fs.writeFileSync(
      path.join(testWorkspace2, "sitespec.yaml"),
      `
site:
  id: site-beta
  name: Beta Logistics
business:
  brandName: Beta Logistics
  industry: professional-services
`,
      "utf8"
    );
  });

  afterEach(() => {
    if (server) {
      server.close();
    }
    if (fs.existsSync(testWorkspace1)) {
      fs.rmSync(testWorkspace1, { recursive: true, force: true });
    }
    if (fs.existsSync(testWorkspace2)) {
      fs.rmSync(testWorkspace2, { recursive: true, force: true });
    }
  });

  it("discovers available projects and handles project switching via API", async () => {
    server = startStudioServer({ port: 8979, workspaceDir: testWorkspace1 });
    if (!server.listening) await new Promise<void>((resolve) => server.once("listening", () => resolve()));
    expect(server.listening).toBe(true);

    // 1. GET /api/studio/projects
    const projRes = await fetch("http://127.0.0.1:8979/api/studio/projects");
    expect(projRes.status).toBe(200);
    const projData = await projRes.json();
    expect(projData.success).toBe(true);
    expect(Array.isArray(projData.projects)).toBe(true);

    const alpha = projData.projects.find((p: any) => p.name === "Alpha Corp");
    expect(alpha).toBeDefined();
    expect(alpha.isCurrent).toBe(true);

    // 2. POST /api/studio/switch-project to switch to testWorkspace2
    const switchRes = await fetch("http://127.0.0.1:8979/api/studio/switch-project", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dir: testWorkspace2 })
    });
    expect(switchRes.status).toBe(200);
    const switchData = await switchRes.json();
    expect(switchData.success).toBe(true);
    expect(switchData.currentWorkspace).toBe(testWorkspace2);
    expect(switchData.projectName).toBe("Beta Logistics");

    // 3. Verify status after switch
    const statusRes = await fetch("http://127.0.0.1:8979/api/orchestrator/status");
    expect(statusRes.status).toBe(200);
    const statusData = await statusRes.json();
    expect(statusData.workspaceDir).toBe(testWorkspace2);
    expect(statusData.projectName).toBe("Beta Logistics");

    // 4. HTML rendered contains project switcher controls and loads modular studio-shell.js
    const htmlRes = await fetch("http://127.0.0.1:8979/");
    const html = await htmlRes.text();
    expect(html).toContain("project-switcher-menu");
    expect(html).toContain("refreshProjects");
    expect(html).toContain("/studio/studio-shell.js");

    const shellJsRes = await fetch("http://127.0.0.1:8979/studio/studio-shell.js");
    expect(shellJsRes.status).toBe(200);
    const shellJs = await shellJsRes.text();
    expect(shellJs).toContain("switchProject");
    expect(shellJs).toContain("refreshProjects");
  });

  it("supports GET/POST /api/studio/settings and creates projects at a custom baseDir with saveAsDefault", async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-sites-root-"));
    const sitesRoot = path.join(tmpRoot, "SitesRoot");
    const customParent = path.join(tmpRoot, "ClientWork");
    const cfgFile = path.join(tmpRoot, "studio-config.json");
    const port = 8980;
    const srv = startStudioServer({ port, workspaceDir: tmpRoot, sitesDir: sitesRoot, configFile: cfgFile });
    await new Promise<void>((resolve) => (srv.listening ? resolve() : srv.once("listening", () => resolve())));

    try {
      const getSettings = await fetch(`http://127.0.0.1:${port}/api/studio/settings`);
      expect(getSettings.status).toBe(200);
      const settingsData = await getSettings.json();
      expect(settingsData.sitesDir).toBe(sitesRoot);
      expect(settingsData.newProjectBaseDir).toBe(sitesRoot);

      // Invalid relative path rejected
      const badSettings = await fetch(`http://127.0.0.1:${port}/api/studio/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sitesDir: "not-absolute" })
      });
      expect(badSettings.status).toBe(400);

      // Create project at custom parent folder and save as default
      const createdRes = await fetch(`http://127.0.0.1:${port}/api/studio/projects/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Oak Studio", baseDir: customParent, saveAsDefault: true })
      });
      expect(createdRes.status).toBe(201);
      const created = await createdRes.json();
      const expectedDir = path.join(customParent, "oak-studio");
      expect(created.currentWorkspace).toBe(expectedDir);
      expect(fs.existsSync(path.join(expectedDir, "sitespec.yaml"))).toBe(true);
      expect(created.settings.sitesDir).toBe(customParent);
      expect(created.projects.some((p: any) => p.dir === expectedDir)).toBe(true);

      // Verify persisted in configFile
      const persisted = JSON.parse(fs.readFileSync(cfgFile, "utf8"));
      expect(persisted.sitesDir).toBe(customParent);
      expect(persisted.recentProjects).toContain(expectedDir);
    } finally {
      await new Promise<void>((resolve) => srv.close(() => resolve()));
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
