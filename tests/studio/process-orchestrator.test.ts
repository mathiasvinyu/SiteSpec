import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { initializeSiteSpec } from "../../src/cli/init-command.js";

describe("ProcessOrchestrator Lifecycle", () => {
  let orchestrator: ProcessOrchestrator;
  const dummyWorkspace = path.resolve(process.cwd(), "fixtures");

  beforeEach(() => {
    orchestrator = new ProcessOrchestrator(dummyWorkspace);
  });

  afterEach(() => {
    orchestrator.stopAllSync();
  });

  it("initializes with stopped slots for web and cms", () => {
    const status = orchestrator.getStatus();
    expect(status.workspaceDir).toBe(dummyWorkspace);
    expect(status.web.state).toBe("stopped");
    expect(status.web.port).toBe(4321);
    expect(status.cms.state).toBe("stopped");
    expect(status.cms.port).toBe(3000);
  });

  it("handles non-existent app subdirectories safely with error state", async () => {
    await orchestrator.start("web");
    const status = orchestrator.getStatus();
    expect(status.web.state).toBe("error");
    expect(status.web.error).toMatch(/(?:App|Web application) directory not found/);
  });

  it("switches workspaces cleanly", () => {
    // A real project folder: it contains a sitespec.yaml, which is where the project name comes from.
    const newDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-workspace-"));
    try {
      initializeSiteSpec({ name: "My Headless Corp", outDir: newDir });
      orchestrator.setWorkspaceDir(newDir);
      const status = orchestrator.getStatus();
      expect(status.workspaceDir).toBe(newDir);
      expect(status.projectName).toBe("My Headless Corp");
    } finally {
      fs.rmSync(newDir, { recursive: true, force: true });
    }
  });
});
