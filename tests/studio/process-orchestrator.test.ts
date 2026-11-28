import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";
import fs from "node:fs";
import path from "node:path";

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
    const newDir = fs.existsSync(path.resolve(process.cwd(), "demo-sites/my-headless-corp"))
      ? path.resolve(process.cwd(), "demo-sites/my-headless-corp")
      : path.resolve(process.cwd(), "my-headless-corp");
    orchestrator.setWorkspaceDir(newDir);
    const status = orchestrator.getStatus();
    expect(status.workspaceDir).toBe(newDir);
    expect(status.projectName).toBe("My Headless Corp");
  });
});
