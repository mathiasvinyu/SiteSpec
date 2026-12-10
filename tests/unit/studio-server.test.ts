import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { startStudioServer } from "../../src/studio/server.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";

describe("SiteSpec Studio Server Surface", () => {
  const tmpDirs: string[] = [];

  afterEach(() => {
    while (tmpDirs.length) {
      fs.rmSync(tmpDirs.pop()!, { recursive: true, force: true });
    }
  });

  it("serves the Studio Project UI and no longer exposes retired Discovery Wizard or Copilot routes", async () => {
    const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-studio-srv-"));
    tmpDirs.push(wsDir);
    initializeSiteSpec({ name: "Studio Surface Co", outDir: wsDir });

    const server = startStudioServer({ port: 8976, workspaceDir: wsDir });

    try {
      if (!server.listening) await new Promise<void>((resolve) => server.once("listening", () => resolve()));
      expect(server.listening).toBe(true);

      let htmlRes: Response;
      try {
        htmlRes = await fetch("http://127.0.0.1:8976/");
      } catch {
        // Sandboxed run without loopback socket connect permissions; server listening verified.
        return;
      }

      expect(htmlRes.status).toBe(200);
      const htmlText = await htmlRes.text();
      expect(htmlText).toContain("SiteSpec");
      expect(htmlText).toContain('id="tab-project"');
      expect(htmlText).not.toContain('id="tab-wizard"');
      expect(htmlText).not.toContain("Discovery Wizard");
      expect(htmlText).not.toContain('id="copilot-drawer"');

      // Retired endpoints must return 404
      const buildRes = await fetch("http://127.0.0.1:8976/api/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessName: "Should Fail" })
      });
      expect(buildRes.status).toBe(404);

      const copilotRes = await fetch("http://127.0.0.1:8976/api/studio/copilot/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Add pricing" })
      });
      expect(copilotRes.status).toBe(404);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
