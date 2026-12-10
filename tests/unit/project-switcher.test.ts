import { describe, it, expect, beforeEach, afterEach } from "vitest";
import http from "node:http";
import fs from "node:fs";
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
});
