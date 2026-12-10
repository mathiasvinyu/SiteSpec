/**
 * Verifies that the built standalone CLI (`dist/cli/sitespec.js`) works from an external
 * directory outside the repository with no tsx and no reliance on `src/` paths relative to cwd.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const DIST_CLI = path.join(REPO_ROOT, "dist/cli/sitespec.js");
const CREATE_CLI = path.join(REPO_ROOT, "packages/create-sitespec/bin/create-sitespec.js");
const CREATE_DIST = path.join(REPO_ROOT, "packages/create-sitespec/dist/cli.js");
const HAS_DIST = fs.existsSync(DIST_CLI);
const HAS_CREATE_DIST = fs.existsSync(CREATE_DIST);

const runCli = (args: string[], cwd: string): { status: number; stdout: string; stderr: string } => {
  try {
    const stdout = execFileSync(process.execPath, [DIST_CLI, ...args], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"]
    });
    return { status: 0, stdout, stderr: "" };
  } catch (err: any) {
    return {
      status: typeof err.status === "number" ? err.status : 1,
      stdout: String(err.stdout ?? ""),
      stderr: String(err.stderr ?? "")
    };
  }
};

describe.skipIf(!HAS_DIST)("Standalone built CLI (dist/cli/sitespec.js)", () => {
  let externalDir: string;

  beforeAll(() => {
    externalDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-dist-smoke-"));
  });

  afterAll(() => {
    fs.rmSync(externalDir, { recursive: true, force: true });
  });

  it("prints help without retired industry templates and rejects retired --template / --archetype flags", () => {
    const res = runCli(["--help"], externalDir);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("sitespec studio");
    expect(res.stdout).toContain("sitespec generate");
    expect(res.stdout).not.toContain("--archetype");
    expect(res.stdout).not.toContain("professional-services|local-business");

    const retiredInit = runCli(["init", "--name", "Retired Co", "--template", "saas"], externalDir);
    expect(retiredInit.status).not.toBe(0);
    expect(retiredInit.stderr).toMatch(/retired/i);

    const retiredSpin = runCli(["spin", "retired-app", "--archetype", "saas"], externalDir);
    expect(retiredSpin.status).not.toBe(0);
    expect(retiredSpin.stderr).toMatch(/retired/i);
  });

  it("initializes, validates, gates, and builds a draft Astro site from an external working directory", () => {
    const projDir = path.join(externalDir, "smoke-project");
    fs.mkdirSync(projDir, { recursive: true });

    const init = runCli(["init", "--name", "Standalone Smoke Co"], projDir);
    expect(init.status, init.stderr).toBe(0);
    expect(fs.existsSync(path.join(projDir, "sitespec.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(projDir, ".gitignore"))).toBe(true);

    const validate = runCli(["validate", "sitespec.yaml", "--verify-hash"], projDir);
    expect(validate.status, validate.stderr).toBe(0);

    // Unapproved draft with TODOs must be refused without --draft
    const gated = runCli(["generate", "sitespec.yaml", "--out", "site"], projDir);
    expect(gated.status).not.toBe(0);

    // Draft build must succeed using bundled templates inside dist/cli/
    const draft = runCli(["generate", "sitespec.yaml", "--out", "site", "--draft"], projDir);
    expect(draft.status, draft.stderr).toBe(0);
    expect(fs.existsSync(path.join(projDir, "site", "astro.config.mjs"))).toBe(true);
    expect(fs.existsSync(path.join(projDir, "site", "src", "pages", "index.astro"))).toBe(true);
    expect(fs.existsSync(path.join(projDir, "site", "src", "components", "registry", "BlockDispatcher.astro"))).toBe(true);
  });

  it("boots the Studio from an external directory and serves bundled client assets and project API", async () => {
    const projDir = path.join(externalDir, "studio-smoke");
    fs.mkdirSync(projDir, { recursive: true });
    expect(runCli(["init", "--name", "Standalone Studio Co"], projDir).status).toBe(0);

    const port = 4197;
    const child: ChildProcess = spawn(process.execPath, [DIST_CLI, "studio", "--port", String(port), "--dir", projDir], {
      cwd: projDir,
      stdio: ["ignore", "pipe", "pipe"]
    });

    try {
      // Wait for Studio server to listen
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error("Studio failed to start in 8s")), 8000);
        const onData = (chunk: Buffer) => {
          if (chunk.toString().includes(`localhost:${port}`)) {
            clearTimeout(timeout);
            resolve();
          }
        };
        child.stdout?.on("data", onData);
        child.stderr?.on("data", onData);
        child.once("exit", (code) => {
          clearTimeout(timeout);
          reject(new Error(`Studio exited prematurely with code ${code}`));
        });
      });

      const base = `http://127.0.0.1:${port}`;

      const htmlRes = await fetch(`${base}/`);
      expect(htmlRes.status).toBe(200);
      const html = await htmlRes.text();
      expect(html).toContain('id="tab-project"');
      expect(html).toContain("/studio/studio-shell.css");
      expect(html).toContain("/studio/studio-shell.js");
      expect(html).toContain("/studio/project-panel.js");

      const shellCss = await fetch(`${base}/studio/studio-shell.css`);
      expect(shellCss.status).toBe(200);
      expect(await shellCss.text()).toContain(":root");

      const shellJs = await fetch(`${base}/studio/studio-shell.js`);
      expect(shellJs.status).toBe(200);
      expect(await shellJs.text()).toContain("toggleProjectMenu");

      const panelJs = await fetch(`${base}/studio/project-panel.js`);
      expect(panelJs.status).toBe(200);
      expect(await panelJs.text()).toContain("SiteSpecProject");

      const bridgeJs = await fetch(`${base}/sitespec-preview-bridge.js`);
      expect(bridgeJs.status).toBe(200);
      expect(await bridgeJs.text()).toContain("sitespec:canvas");

      const projRes = await fetch(`${base}/api/studio/project`);
      expect(projRes.status).toBe(200);
      const projJson = await projRes.json();
      expect(projJson.success).toBe(true);
      expect(projJson.project.siteName).toBe("Standalone Studio Co");
    } finally {
      child.kill("SIGTERM");
      await new Promise<void>((resolve) => child.once("exit", () => resolve()));
    }
  });
});

describe.skipIf(!HAS_CREATE_DIST)("Standalone create-sitespec CLI (packages/create-sitespec/bin/create-sitespec.js)", () => {
  it("scaffolds and compiles a blank starter Astro project from an external working directory and rejects retired templates", () => {
    const externalDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-create-smoke-"));
    try {
      const stdout = execFileSync(
        process.execPath,
        [CREATE_CLI, "demo-beta-site", "-y"],
        { cwd: externalDir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
      );
      expect(stdout).toContain("Project created");
      const outDir = path.join(externalDir, "demo-beta-site");
      expect(fs.existsSync(path.join(outDir, "sitespec.yaml"))).toBe(true);
      expect(fs.existsSync(path.join(outDir, "astro.config.mjs"))).toBe(true);
      expect(fs.existsSync(path.join(outDir, "src", "pages", "index.astro"))).toBe(true);

      let retiredFailed = false;
      try {
        execFileSync(process.execPath, [CREATE_CLI, "bad-site", "--template", "saas", "-y"], {
          cwd: externalDir,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"]
        });
      } catch (err: any) {
        retiredFailed = true;
        expect(String(err.stderr ?? "")).toMatch(/retired/i);
      }
      expect(retiredFailed).toBe(true);
    } finally {
      fs.rmSync(externalDir, { recursive: true, force: true });
    }
  });
});
