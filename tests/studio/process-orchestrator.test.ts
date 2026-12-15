import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";
import fs from "node:fs";
import net from "node:net";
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

  it("passes the CMS port to Next and reports its fallback port when 3000 is occupied", async () => {
    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-cms-port-"));
    const cmsDir = path.join(workspace, "apps", "cms");
    const binDir = path.join(workspace, "node_modules", ".bin");
    fs.mkdirSync(cmsDir, { recursive: true });
    fs.mkdirSync(binDir, { recursive: true });
    const pnpmPath = path.join(binDir, "pnpm");
    fs.writeFileSync(
      pnpmPath,
      '#!/bin/sh\nprintf "%s\\n" "$@"\nprintf "%s\\n" "Port 3000 is in use, trying 3001 instead." >&2\nexec sleep 30\n',
      "utf8"
    );
    fs.chmodSync(pnpmPath, 0o755);
    const cmsOrchestrator = new ProcessOrchestrator(workspace);

    try {
      await cmsOrchestrator.start("cms");
      for (let i = 0; i < 250 && !cmsOrchestrator.getStatus().cms.recentLogs.some((line) => line.includes("Port 3000 is in use")); i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }

      const cms = cmsOrchestrator.getStatus().cms;
      expect(cms.recentLogs).toContain("--port");
      expect(cms.recentLogs).toContain("3000");
      expect(cms.port).toBe(3001);
      expect(cms.url).toBe("http://localhost:3001/admin");
    } finally {
      cmsOrchestrator.stopAllSync();
      fs.rmSync(workspace, { recursive: true, force: true });
    }
  }, 7000);

  it("does not report a server running before it signals that it is ready", async () => {
    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-server-starting-"));
    const binDir = path.join(workspace, "node_modules", ".bin");
    fs.mkdirSync(binDir, { recursive: true });
    fs.writeFileSync(path.join(workspace, "package.json"), '{"scripts":{"dev":"astro dev"}}\n', "utf8");
    const pnpmPath = path.join(binDir, "pnpm");
    fs.writeFileSync(pnpmPath, "#!/bin/sh\nexec sleep 30\n", "utf8");
    fs.chmodSync(pnpmPath, 0o755);
    const webOrchestrator = new ProcessOrchestrator(workspace);

    try {
      await webOrchestrator.start("web");
      await new Promise((resolve) => setTimeout(resolve, 900));
      expect(webOrchestrator.getStatus().web.state).toBe("starting");
    } finally {
      webOrchestrator.stopAllSync();
      await new Promise((resolve) => setTimeout(resolve, 100));
      fs.rmSync(workspace, { recursive: true, force: true });
    }
  });

  it("recognizes the CMS as running when its port responds even without a readiness log", async ({ skip }) => {
    const portAvailable = await new Promise<boolean>((resolve) => {
      const probe = net.createServer()
        .once("error", () => resolve(false))
        .once("listening", () => probe.close(() => resolve(true)))
        .listen(3000, "127.0.0.1");
    });
    if (!portAvailable) skip("Port 3000 is already in use.");

    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-cms-ready-"));
    const cmsDir = path.join(workspace, "apps", "cms");
    fs.mkdirSync(cmsDir, { recursive: true });
    fs.writeFileSync(path.join(workspace, "package.json"), '{"name":"sitespec-cms-test","private":true}\n', "utf8");
    fs.writeFileSync(path.join(workspace, "pnpm-workspace.yaml"), "packages:\n  - apps/*\n", "utf8");
    fs.writeFileSync(
      path.join(cmsDir, "package.json"),
      '{"name":"sitespec-cms-test-app","type":"module","scripts":{"dev":"node cms.js"}}\n',
      "utf8"
    );
    fs.writeFileSync(
      path.join(cmsDir, "cms.js"),
      'import { createServer } from "node:http";\n' +
        'const portFlag = process.argv.indexOf("--port");\n' +
        'const port = Number(process.argv[portFlag + 1]);\n' +
        'createServer((_request, response) => response.end("CMS ready")).listen(port, "127.0.0.1");\n',
      "utf8"
    );
    const cmsOrchestrator = new ProcessOrchestrator(workspace);

    try {
      await cmsOrchestrator.start("cms");
      let response: Response | undefined;
      for (let i = 0; i < 250 && !response; i++) {
        try {
          response = await fetch("http://127.0.0.1:3000");
        } catch {
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
      }

      expect(response?.status).toBe(200);
      for (let i = 0; i < 100 && cmsOrchestrator.getStatus().cms.state !== "running"; i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(cmsOrchestrator.getStatus().cms.state).toBe("running");
    } finally {
      cmsOrchestrator.stopAllSync();
      fs.rmSync(workspace, { recursive: true, force: true });
    }
  }, 10000);

  it("recognizes a web server as running when it binds to IPv6 localhost (::1)", async ({ skip }) => {
    const portAvailable = await new Promise<boolean>((resolve) => {
      const probe = net.createServer()
        .once("error", () => resolve(false))
        .once("listening", () => probe.close(() => resolve(true)))
        .listen(4321, "::1");
    });
    if (!portAvailable) skip("Port 4321 is already in use.");

    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-web-ipv6-"));
    fs.writeFileSync(
      path.join(workspace, "package.json"),
      '{"name":"sitespec-web-ipv6-test","type":"module","scripts":{"dev":"node web.js"}}\n',
      "utf8"
    );
    fs.writeFileSync(
      path.join(workspace, "web.js"),
      'import { createServer } from "node:http";\n' +
        'const portFlag = process.argv.indexOf("--port");\n' +
        'const port = Number(process.argv[portFlag + 1]);\n' +
        'createServer((_request, response) => response.end("Web ready")).listen(port, "::1");\n',
      "utf8"
    );
    const webOrchestrator = new ProcessOrchestrator(workspace);

    try {
      await webOrchestrator.start("web");
      for (let i = 0; i < 300 && webOrchestrator.getStatus().web.state !== "running"; i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(webOrchestrator.getStatus().web.state).toBe("running");
    } finally {
      webOrchestrator.stopAllSync();
      await new Promise((resolve) => setTimeout(resolve, 100));
      fs.rmSync(workspace, { recursive: true, force: true });
    }
  }, 10000);

  it("starts a Studio-generated web server from the site/ subdirectory", async ({ skip }) => {
    const checkHost = (host: string) =>
      new Promise<boolean>((resolve) => {
        const probe = net.createServer()
          .once("error", () => resolve(false))
          .once("listening", () => probe.close(() => resolve(true)))
          .listen(4321, host);
      });
    if (!(await checkHost("127.0.0.1")) || !(await checkHost("::1"))) {
      skip("Port 4321 is already in use.");
    }

    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-site-subdir-"));
    const siteDir = path.join(workspace, "site");
    fs.mkdirSync(siteDir, { recursive: true });
    fs.writeFileSync(
      path.join(siteDir, "package.json"),
      '{"name":"sitespec-site-subdir-test","type":"module","scripts":{"dev":"node web.js"}}\n',
      "utf8"
    );
    fs.writeFileSync(
      path.join(siteDir, "web.js"),
      'import { createServer } from "node:http";\n' +
        'const portFlag = process.argv.indexOf("--port");\n' +
        'const port = Number(process.argv[portFlag + 1]);\n' +
        'createServer((_request, response) => response.end("Site ready")).listen(port, "127.0.0.1");\n',
      "utf8"
    );
    const siteOrchestrator = new ProcessOrchestrator(workspace);

    try {
      expect(siteOrchestrator.getStatus().web.available).toBe(true);
      expect(siteOrchestrator.getStatus().cms.available).toBe(false);
      await siteOrchestrator.start("all");
      for (let i = 0; i < 300 && siteOrchestrator.getStatus().web.state !== "running"; i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(siteOrchestrator.getStatus().web.state).toBe("running");
      expect(siteOrchestrator.getStatus().cms.state).toBe("stopped");
    } finally {
      siteOrchestrator.stopAllSync();
      fs.rmSync(workspace, { recursive: true, force: true });
    }
  }, 10000);

  it("starts both Web (site/) and CMS (cms/) from an independent project directory", async ({ skip }) => {
    const checkPort = async (port: number) => {
      for (const host of ["127.0.0.1", "::1"]) {
        const ok = await new Promise<boolean>((resolve) => {
          const probe = net.createServer()
            .once("error", () => resolve(false))
            .once("listening", () => probe.close(() => resolve(true)))
            .listen(port, host);
        });
        if (!ok) return false;
      }
      return true;
    };
    if (!(await checkPort(4321)) || !(await checkPort(3000))) {
      skip("Ports 4321 or 3000 are already in use.");
    }

    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-dual-independent-"));
    const siteDir = path.join(workspace, "site");
    const cmsDir = path.join(workspace, "cms");
    fs.mkdirSync(siteDir, { recursive: true });
    fs.mkdirSync(cmsDir, { recursive: true });
    fs.writeFileSync(
      path.join(siteDir, "package.json"),
      '{"name":"sitespec-dual-web","type":"module","scripts":{"dev":"node web.js"}}\n',
      "utf8"
    );
    fs.writeFileSync(
      path.join(siteDir, "web.js"),
      'import { createServer } from "node:http";\n' +
        'const port = Number(process.argv[process.argv.indexOf("--port") + 1]);\n' +
        'createServer((_req, res) => res.end("Web")).listen(port, "127.0.0.1");\n',
      "utf8"
    );
    fs.writeFileSync(
      path.join(cmsDir, "package.json"),
      '{"name":"sitespec-dual-cms","type":"module","scripts":{"dev":"node cms.js"}}\n',
      "utf8"
    );
    fs.writeFileSync(
      path.join(cmsDir, "cms.js"),
      'import { createServer } from "node:http";\n' +
        'const port = Number(process.argv[process.argv.indexOf("--port") + 1]);\n' +
        'createServer((_req, res) => res.end("CMS")).listen(port, "127.0.0.1");\n',
      "utf8"
    );
    const dualOrchestrator = new ProcessOrchestrator(workspace);

    try {
      expect(dualOrchestrator.getStatus().web.available).toBe(true);
      expect(dualOrchestrator.getStatus().cms.available).toBe(true);
      await dualOrchestrator.start("all");
      for (let i = 0; i < 300; i++) {
        const st = dualOrchestrator.getStatus();
        if (st.web.state === "running" && st.cms.state === "running") break;
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(dualOrchestrator.getStatus().web.state).toBe("running");
      expect(dualOrchestrator.getStatus().cms.state).toBe("running");
    } finally {
      dualOrchestrator.stopAllSync();
      await new Promise((resolve) => setTimeout(resolve, 100));
      fs.rmSync(workspace, { recursive: true, force: true });
    }
  }, 10000);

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
