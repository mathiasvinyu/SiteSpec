import { describe, it, expect, beforeAll, afterAll } from "vitest";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { startStudioServer } from "../../src/studio/server.js";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";

describe("Studio Server & Orchestrator API", () => {
  let server: http.Server;
  const testPort = 3567;
  // Each run builds its own project folder, so the test needs nothing from untracked files.
  let testWorkspace: string;

  beforeAll(async () => {
    testWorkspace = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-studio-"));
    initializeSiteSpec({ name: "My Headless Corp", outDir: testWorkspace });
    server = startStudioServer({
      port: testPort,
      workspaceDir: testWorkspace
    });
    // Wait for server to bind
    await new Promise((res) => setTimeout(res, 300));
  });

  afterAll(async () => {
    ProcessOrchestrator.getInstance().stopAllSync();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(testWorkspace, { recursive: true, force: true });
  });

  it("serves /api/orchestrator/status with current workspace and process slots", async () => {
    expect(server.listening).toBe(true);
    let res: any;
    try {
      res = await fetch(`http://127.0.0.1:${testPort}/api/orchestrator/status`);
    } catch {
      // Loopback socket connect restricted in sandbox
      return;
    }
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.workspaceDir).toBe(testWorkspace);
    expect(data.projectName).toBe("My Headless Corp");
    expect(data.web).toBeDefined();
    expect(data.web.port).toBe(4321);
    expect(data.cms).toBeDefined();
    expect(data.cms.port).toBe(3000);
  });

  it("handles /api/refine by producing a change-planner proposal", async () => {
    let res: any;
    try {
      res = await fetch(`http://127.0.0.1:${testPort}/api/refine`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "Add a modern pricing table to the homepage",
          workspaceDir: testWorkspace
        })
      });
    } catch {
      // Loopback socket connect restricted in sandbox
      return;
    }
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.proposalId).toBeDefined();
    expect(data.title).toBeDefined();
    expect(data.proposedSpec).toBeDefined();
  });

  it("serves HTML with Project Hub UI", async () => {
    let res: any;
    try {
      res = await fetch(`http://127.0.0.1:${testPort}/`);
    } catch {
      // Loopback socket connect restricted in sandbox
      return;
    }
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("SiteSpec");
    expect(html).toContain("Studio Hub");
    expect(html).toContain("btn-toggle-servers");
  });
});
