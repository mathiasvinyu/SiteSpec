import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { StudioDeploymentCoordinator } from "../../src/studio/deployment-coordinator.js";

describe("StudioDeploymentCoordinator", () => {
  const testDir = path.resolve(process.cwd(), "tmp/test-deployer");
  const specPath = path.join(testDir, "sitespec.yaml");

  const validSpec = `
site:
  id: deploy-site
  name: Enterprise Production App
design:
  tokens:
    colors:
      bgPrimary: "#ffffff"
      textPrimary: "#111827"
pages:
  home:
    slug: /
    title: Home | Enterprise App
    sections:
      - id: hero-1
        type: Hero
`;

  const failingContrastSpec = `
site:
  id: deploy-failing
  name: Inaccessible App
design:
  tokens:
    colors:
      bgPrimary: "#888888"
      textPrimary: "#777777"
pages:
  home:
    slug: /
    title: Home | Inaccessible
`;

  beforeEach(() => {
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(specPath, validSpec, "utf8");
  });

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it("passes pre-flight audit for compliant specification", () => {
    const coordinator = new StudioDeploymentCoordinator(testDir);
    const report = coordinator.runPreflightAudit();

    expect(report.passed).toBe(true);
    expect(report.canDeploy).toBe(true);
    expect(report.wcagContrastRatio).toBeGreaterThanOrEqual(4.5);
    expect(report.failedChecks).toBe(0);
  });

  it("fails pre-flight audit and blocks deployment when WCAG AA contrast fails", () => {
    fs.writeFileSync(specPath, failingContrastSpec, "utf8");
    const coordinator = new StudioDeploymentCoordinator(testDir);
    const report = coordinator.runPreflightAudit();

    expect(report.passed).toBe(false);
    expect(report.canDeploy).toBe(false);
    expect(report.wcagContrastRatio).toBeLessThan(4.5);

    // Verify deployment is blocked
    const deployRes = coordinator.triggerDeployment({
      provider: "cloudflare"
    });
    expect(deployRes.success).toBe(false);
    expect(deployRes.deployment.status).toBe("failed");
  });

  it("generates edge provider configurations (Cloudflare & Vercel) and logs history", () => {
    const coordinator = new StudioDeploymentCoordinator(testDir);

    // 1. Cloudflare deployment
    const cfRes = coordinator.triggerDeployment({
      provider: "cloudflare",
      customDomain: "mytest.pages.dev"
    });

    expect(cfRes.success).toBe(true);
    expect(cfRes.deployment.status).toBe("live");
    expect(fs.existsSync(path.join(testDir, "wrangler.toml"))).toBe(true);
    expect(fs.existsSync(path.join(testDir, "_headers"))).toBe(true);

    // 2. Vercel deployment
    const vercelRes = coordinator.triggerDeployment({
      provider: "vercel",
      customDomain: "mytest.vercel.app"
    });

    expect(vercelRes.success).toBe(true);
    expect(fs.existsSync(path.join(testDir, "vercel.json"))).toBe(true);

    // 3. Deployment history verified
    const history = coordinator.getDeploymentHistory();
    expect(history.length).toBe(2);
    expect(history[0].provider).toBe("vercel");
    expect(history[1].provider).toBe("cloudflare");
  });
});


describe("Studio Deployer HTTP API Endpoints", () => {
  const testWorkspace = path.resolve(process.cwd(), "tmp/test-deploy-api");
  const specPath = path.join(testWorkspace, "sitespec.yaml");
  let server: any;

  beforeEach(() => {
    fs.mkdirSync(testWorkspace, { recursive: true });
    fs.writeFileSync(
      specPath,
      `
site:
  id: site-deploy-http
  name: Deploy HTTP Test
design:
  tokens:
    colors:
      bgPrimary: "#ffffff"
      textPrimary: "#111827"
pages:
  home:
    slug: /
    title: Home | Deploy Test
`,
      "utf8"
    );
  });

  afterEach(() => {
    if (server) {
      server.close();
    }
    if (fs.existsSync(testWorkspace)) {
      fs.rmSync(testWorkspace, { recursive: true, force: true });
    }
  });

  it("runs preflight audit via POST /api/studio/deploy/preflight", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8987, workspaceDir: testWorkspace });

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

  it("triggers deployment and logs history via API", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8987, workspaceDir: testWorkspace });

    // 1. Trigger deployment
    const deployRes = await fetch("http://127.0.0.1:8987/api/studio/deploy/trigger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        provider: "cloudflare",
        customDomain: "production-app.pages.dev"
      })
    });

    expect(deployRes.status).toBe(200);
    const deployData = await deployRes.json();
    expect(deployData.success).toBe(true);
    expect(deployData.deployment.status).toBe("live");
    expect(deployData.deployment.productionUrl).toBe("https://production-app.pages.dev");

    // 2. Fetch history
    const historyRes = await fetch("http://127.0.0.1:8987/api/studio/deploy/history?dir=" + encodeURIComponent(testWorkspace));
    expect(historyRes.status).toBe(200);
    const historyData = await historyRes.json();
    expect(historyData.success).toBe(true);
    expect(historyData.deployments.length).toBeGreaterThanOrEqual(1);
    expect(historyData.deployments[0].provider).toBe("cloudflare");
  });
});
