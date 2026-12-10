import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { StudioDeploymentCoordinator } from "../../src/studio/deployment-coordinator.js";
import { REFERENCE_PROJECT_SPEC } from "../../src/cli/reference-project.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { SpecEditor } from "../../src/blueprint/spec-editor.js";

describe("StudioDeploymentCoordinator", () => {
  const testDir = path.resolve(process.cwd(), "tmp/test-deployer");
  const specPath = path.join(testDir, "sitespec.yaml");

  beforeEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
    fs.mkdirSync(testDir, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, specPath);
  });

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it("passes pre-flight audit for an approved, valid canonical specification", () => {
    const coordinator = new StudioDeploymentCoordinator(testDir);
    const report = coordinator.runPreflightAudit();

    expect(report.passed).toBe(true);
    expect(report.canDeploy).toBe(true);
    expect(report.wcagContrastRatio).toBeGreaterThanOrEqual(4.5);
    expect(report.failedChecks).toBe(0);
    expect(report.checks.map((c) => c.id)).toEqual([
      "wcag-contrast",
      "seo-completeness",
      "schema-validity",
      "release-gate"
    ]);
  });

  it("blocks an unapproved draft specification in pre-flight and production packaging, unless draft mode is requested", async () => {
    fs.rmSync(specPath, { force: true });
    initializeSiteSpec({ name: "Draft Co", outDir: testDir });

    const coordinator = new StudioDeploymentCoordinator(testDir);
    const report = coordinator.runPreflightAudit();
    expect(report.passed).toBe(false);
    expect(report.canDeploy).toBe(false);
    const gateCheck = report.checks.find((c) => c.id === "release-gate");
    expect(gateCheck?.passed).toBe(false);

    const refused = await coordinator.triggerDeployment({ provider: "cloudflare" });
    expect(refused.success).toBe(false);
    expect(refused.deployment.status).toBe("failed");

    const draftBuild = await coordinator.triggerDeployment({ provider: "cloudflare", draft: true });
    expect(draftBuild.success).toBe(true);
    expect(draftBuild.deployment.status).toBe("prepared");
    expect(draftBuild.deployment.draft).toBe(true);
    expect(fs.existsSync(path.join(testDir, "dist", "astro.config.mjs"))).toBe(true);
  });

  it("fails pre-flight audit and blocks packaging when WCAG AA contrast fails", async () => {
    const raw = fs.readFileSync(specPath, "utf8");
    const parsed = YAML.parse(raw);
    parsed.designSystem.colors.semantic.light.backgroundPrimary = "#888888";
    parsed.designSystem.colors.semantic.light.textPrimary = "#777777";
    fs.writeFileSync(specPath, YAML.stringify(parsed), "utf8");

    const coordinator = new StudioDeploymentCoordinator(testDir);
    const report = coordinator.runPreflightAudit();

    expect(report.passed).toBe(false);
    expect(report.canDeploy).toBe(false);
    expect(report.wcagContrastRatio).toBeLessThan(4.5);

    const deployRes = await coordinator.triggerDeployment({
      provider: "cloudflare"
    });
    expect(deployRes.success).toBe(false);
    expect(deployRes.deployment.status).toBe("failed");
  });

  it("builds the real Astro site, emits edge configs (Cloudflare & Vercel), reports honest prepared status, and logs history", async () => {
    const coordinator = new StudioDeploymentCoordinator(testDir);

    // 1. Cloudflare release bundle
    const cfRes = await coordinator.triggerDeployment({
      provider: "cloudflare",
      customDomain: "mytest.pages.dev"
    });

    expect(cfRes.success).toBe(true);
    expect(cfRes.deployment.status).toBe("prepared");
    expect(cfRes.deployment.productionUrl).toBeUndefined();
    expect(cfRes.deployment.deployCommand).toContain("wrangler");
    expect(cfRes.deployment.filesGenerated).toBeGreaterThan(5);
    expect(fs.existsSync(path.join(testDir, "dist", "astro.config.mjs"))).toBe(true);
    expect(fs.existsSync(path.join(testDir, "dist", "src", "pages", "index.astro"))).toBe(true);
    expect(fs.existsSync(path.join(testDir, "wrangler.toml"))).toBe(true);
    expect(fs.existsSync(path.join(testDir, "_headers"))).toBe(true);

    // 2. Vercel release bundle
    const vercelRes = await coordinator.triggerDeployment({
      provider: "vercel",
      customDomain: "mytest.vercel.app"
    });

    expect(vercelRes.success).toBe(true);
    expect(vercelRes.deployment.status).toBe("prepared");
    expect(vercelRes.deployment.deployCommand).toContain("vercel");
    expect(fs.existsSync(path.join(testDir, "vercel.json"))).toBe(true);

    // 3. History verified
    const history = coordinator.getDeploymentHistory();
    expect(history.length).toBe(2);
    expect(history[0].provider).toBe("vercel");
    expect(history[1].provider).toBe("cloudflare");
  });

  it("detects tampered content hashes in preflight", () => {
    const raw = fs.readFileSync(specPath, "utf8");
    // Direct edit to spec content (not just a comment) without re-stamping hash
    fs.writeFileSync(specPath, raw.replace("name: Meridian Facility Services", "name: Tampered Brand"), "utf8");
    const report = new StudioDeploymentCoordinator(testDir).runPreflightAudit();
    expect(report.canDeploy).toBe(false);
    expect(typeof SpecEditor).toBe("function");
  });
});

describe("Studio Deployer HTTP API Endpoints", () => {
  const testWorkspace = path.resolve(process.cwd(), "tmp/test-deploy-api");
  const specPath = path.join(testWorkspace, "sitespec.yaml");
  let server: any;

  beforeEach(() => {
    fs.rmSync(testWorkspace, { recursive: true, force: true });
    fs.mkdirSync(testWorkspace, { recursive: true });
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, specPath);
  });

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      server = undefined;
    }
    if (fs.existsSync(testWorkspace)) {
      fs.rmSync(testWorkspace, { recursive: true, force: true });
    }
  });

  it("runs preflight audit via POST /api/studio/deploy/preflight", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8987, workspaceDir: testWorkspace });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));

    const res = await fetch("http://127.0.0.1:8987/api/studio/deploy/preflight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: testWorkspace })
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.report.canDeploy).toBe(true);
    expect(data.report.wcagContrastRatio).toBeGreaterThanOrEqual(4.5);
  });

  it("prepares release bundle and logs history via API, and refuses unapproved specs with 422", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8987, workspaceDir: testWorkspace });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));

    // 1. Approved spec packages cleanly
    const deployRes = await fetch("http://127.0.0.1:8987/api/studio/deploy/trigger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        provider: "cloudflare"
      })
    });

    expect(deployRes.status).toBe(200);
    const deployData = await deployRes.json();
    expect(deployData.success).toBe(true);
    expect(deployData.deployment.status).toBe("prepared");
    expect(deployData.deployment.productionUrl).toBeUndefined();
    expect(deployData.deployment.filesGenerated).toBeGreaterThan(5);

    // 2. Fetch history
    const historyRes = await fetch("http://127.0.0.1:8987/api/studio/deploy/history?dir=" + encodeURIComponent(testWorkspace));
    expect(historyRes.status).toBe(200);
    const historyData = await historyRes.json();
    expect(historyData.success).toBe(true);
    expect(historyData.deployments.length).toBeGreaterThanOrEqual(1);
    expect(historyData.deployments[0].provider).toBe("cloudflare");

    // 3. Unapproved draft is refused with 422
    const draftDir = path.join(testWorkspace, "draft-sub");
    initializeSiteSpec({ name: "Blocked Draft", outDir: draftDir });
    const blockedRes = await fetch("http://127.0.0.1:8987/api/studio/deploy/trigger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: draftDir, provider: "cloudflare" })
    });
    expect(blockedRes.status).toBe(422);
    const blockedData = await blockedRes.json();
    expect(blockedData.success).toBe(false);
    expect(blockedData.deployment.status).toBe("failed");
  });
});
