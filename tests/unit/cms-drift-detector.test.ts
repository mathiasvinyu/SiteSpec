import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CMSDriftDetector } from "../../src/studio/cms-drift-detector.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { REFERENCE_PROJECT_SPEC } from "../../src/cli/reference-project.js";
import { validateSiteSpec } from "../../src/validator/index.js";

describe("CMSDriftDetector", () => {
  const testDir = path.resolve(process.cwd(), "tmp/test-cms-drift");
  const specPath = path.join(testDir, "sitespec.yaml");
  const cmsDir = path.join(testDir, "apps/cms/src/collections");

  const sampleSpec = `
site:
  id: test-site
  name: CMS Sync Test
collections:
  services:
    name: Services
    schema:
      type: object
      properties:
        title:
          type: string
        description:
          type: string
        durationMinutes:
          type: string
`;

  const samplePayloadCollection = `
export const Services = {
  slug: 'services',
  fields: [
    { name: 'title', type: 'text' },
    { name: 'description', type: 'textarea' },
    { name: 'durationMinutes', type: 'number' },
    { name: 'pricingStartingAt', type: 'number' }
  ]
};
`;

  beforeEach(() => {
    fs.mkdirSync(cmsDir, { recursive: true });
    fs.writeFileSync(specPath, sampleSpec, "utf8");
    fs.writeFileSync(path.join(cmsDir, "services.ts"), samplePayloadCollection, "utf8");
  });

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it("introspects collections from Payload CMS directory", () => {
    const detector = new CMSDriftDetector(testDir);
    const result = detector.introspectCMSSchema();

    expect(result.connected).toBe(true);
    expect(result.type).toBe("payload");
    expect(result.collections.length).toBe(1);

    const srv = result.collections[0];
    expect(srv.slug).toBe("services");
    expect(srv.fields.some(f => f.name === "pricingStartingAt")).toBe(true);
  });

  it("computes schema drift between CMS and sitespec.yaml accurately", () => {
    const detector = new CMSDriftDetector(testDir);
    const report = detector.computeDrift();

    expect(report.success).toBe(true);
    expect(report.overallStatus).toBe("drift_detected");
    expect(report.totalDriftedFields).toBe(2);

    const srvReport = report.collections.find(c => c.collectionSlug === "services");
    expect(srvReport).toBeDefined();
    expect(srvReport?.inSync).toBe(false);

    // 1. Check added field
    const added = srvReport?.driftedFields.find(f => f.fieldName === "pricingStartingAt");
    expect(added?.driftType).toBe("ADDED_IN_CMS");

    // 2. Check type mismatch (spec has string/text, CMS has number)
    const mismatch = srvReport?.driftedFields.find(f => f.fieldName === "durationMinutes");
    expect(mismatch?.driftType).toBe("TYPE_MISMATCH");
    expect(mismatch?.breaking).toBe(true);
  });

  it("reconciles accepted CMS fields back into sitespec.yaml non-destructively", () => {
    const detector = new CMSDriftDetector(testDir);
    const reconcileRes = detector.reconcileSpec([
      {
        collectionSlug: "services",
        fieldName: "pricingStartingAt",
        action: "accept_cms",
        fieldDefinition: {
          name: "pricingStartingAt",
          label: "Pricing Starting At",
          type: "number"
        }
      }
    ]);

    expect(reconcileRes.success).toBe(true);
    expect(reconcileRes.appliedCount).toBe(1);

    const updatedSpec = fs.readFileSync(specPath, "utf8");
    expect(updatedSpec).toContain("pricingStartingAt");
    expect(updatedSpec).toContain("type: number");
  });
});


describe("CMS Sync & Drift HTTP API Endpoints", () => {
  const testWorkspace = path.resolve(process.cwd(), "tmp/test-cms-api");
  const specPath = path.join(testWorkspace, "sitespec.yaml");
  const cmsDir = path.join(testWorkspace, "apps/cms/src/collections");
  let server: any;

  beforeEach(() => {
    fs.mkdirSync(cmsDir, { recursive: true });
    fs.writeFileSync(
      specPath,
      `
site:
  id: site-cms-api
  name: CMS API Test
collections:
  articles:
    name: Articles
    schema:
      type: object
      properties:
        title:
          type: string
`,
      "utf8"
    );
    fs.writeFileSync(
      path.join(cmsDir, "articles.ts"),
      `
export const Articles = {
  slug: 'articles',
  fields: [
    { name: 'title', type: 'text' },
    { name: 'publishedAt', type: 'text' }
  ]
};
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

  it("returns drift report via POST /api/studio/cms/drift", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8983, workspaceDir: testWorkspace });

    const res = await fetch("http://127.0.0.1:8983/api/studio/cms/drift", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: testWorkspace })
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.overallStatus).toBe("drift_detected");
    expect(data.totalDriftedFields).toBe(1);

    const art = data.collections.find((c: any) => c.collectionSlug === "articles");
    expect(art).toBeDefined();
    expect(art.driftedFields[0].fieldName).toBe("publishedAt");
  });

  it("reconciles spec via POST /api/studio/cms/reconcile", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8983, workspaceDir: testWorkspace });

    const res = await fetch("http://127.0.0.1:8983/api/studio/cms/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        actions: [
          {
            collectionSlug: "articles",
            fieldName: "publishedAt",
            action: "accept_cms",
            fieldDefinition: {
              name: "publishedAt",
              label: "Published At",
              type: "text"
            }
          }
        ]
      })
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.appliedCount).toBe(1);

    const updatedYaml = fs.readFileSync(specPath, "utf8");
    expect(updatedYaml).toContain("publishedAt");
  });

  it("acknowledges webhooks via POST /api/studio/cms/sync", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8983, workspaceDir: testWorkspace });

    const res = await fetch("http://127.0.0.1:8983/api/studio/cms/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "update",
        collection: "articles",
        id: "art-1"
      })
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.acknowledged).toBe(true);
    expect(data.collection).toBe("articles");
  });
});

describe("CMSDriftDetector canonical SiteSpec v1 safety & SpecEditor enforcement", () => {
  const testWorkspace = path.resolve(process.cwd(), "tmp/test-cms-canonical");
  const specPath = path.join(testWorkspace, "sitespec.yaml");
  const cmsDir = path.join(testWorkspace, "apps/cms/src/collections");
  let server: any;

  beforeEach(() => {
    fs.rmSync(testWorkspace, { recursive: true, force: true });
    fs.mkdirSync(cmsDir, { recursive: true });
    fs.writeFileSync(
      path.join(cmsDir, "services.ts"),
      `
export const Services = {
  slug: 'service',
  fields: [
    { name: 'title', type: 'text' },
    { name: 'startingPrice', type: 'number' }
  ]
};
`,
      "utf8"
    );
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

  it("reconciles CMS fields into canonical contentModel.contentTypes with valid schema, real hash, and preserved comments", () => {
    initializeSiteSpec({ name: "CMS Canonical Co", outDir: testWorkspace });
    const beforeComments = fs.readFileSync(specPath, "utf8").split("\n").filter((l) => l.startsWith("#")).length;

    const detector = new CMSDriftDetector(testWorkspace);
    const drift = detector.computeDrift();
    expect(drift.overallStatus).toBe("drift_detected");

    const res = detector.reconcileSpec([
      {
        collectionSlug: "service",
        fieldName: "startingPrice",
        action: "accept_cms",
        fieldDefinition: { name: "startingPrice", label: "Starting Price", type: "number" }
      }
    ]);

    expect(res.success).toBe(true);
    expect(res.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    const afterRaw = fs.readFileSync(specPath, "utf8");
    expect(afterRaw).toContain("startingPrice");
    expect(afterRaw.split("\n").filter((l) => l.startsWith("#")).length).toBe(beforeComments);
    expect(validateSiteSpec(afterRaw, { verifyContentHash: true }).errors).toEqual([]);
  });

  it("refuses reconciling into an approved spec without confirmation via HTTP API", async () => {
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, specPath);
    const before = fs.readFileSync(specPath, "utf8");

    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8984, workspaceDir: testWorkspace });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));

    const actions = [
      {
        collectionSlug: "service",
        fieldName: "startingPrice",
        action: "accept_cms",
        fieldDefinition: { name: "startingPrice", label: "Starting Price", type: "number" }
      }
    ];

    const refused = await fetch("http://127.0.0.1:8984/api/studio/cms/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: testWorkspace, actions })
    });
    expect(refused.status).toBe(409);
    expect((await refused.json()).code).toBe("APPROVAL_WOULD_BE_REVOKED");
    expect(fs.readFileSync(specPath, "utf8")).toBe(before);

    const confirmed = await fetch("http://127.0.0.1:8984/api/studio/cms/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: testWorkspace, actions, confirmRevokeApproval: true })
    });
    expect(confirmed.status).toBe(200);
    const data = await confirmed.json();
    expect(data.revokedApproval).toBe(true);
    expect(data.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(validateSiteSpec(fs.readFileSync(specPath, "utf8"), { verifyContentHash: true }).errors).toEqual([]);
  });
});
