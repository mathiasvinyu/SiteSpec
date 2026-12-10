import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { StudioCopilotEngine } from "../../src/studio/copilot-engine.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { REFERENCE_PROJECT_SPEC } from "../../src/cli/reference-project.js";
import { validateSiteSpec } from "../../src/validator/index.js";
import { etagOf } from "../../src/blueprint/spec-editor.js";

describe("StudioCopilotEngine", () => {
  const testDir = path.resolve(process.cwd(), "tmp/test-copilot-engine");
  const specPath = path.join(testDir, "sitespec.yaml");

  const sampleSpec = `
site:
  id: site-copilot-test
  name: Copilot Test Site
pages:
  home:
    slug: /
    sections:
      - id: hero-1
        type: Hero
        content:
          headline: "Welcome"
design:
  tokens:
    colors:
      bgPrimary: "#ffffff"
      textPrimary: "#111827"
`;

  beforeEach(() => {
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(specPath, sampleSpec, "utf8");
  });

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it("synthesizes PricingTable proposal when prompted with pricing request", () => {
    const engine = new StudioCopilotEngine(testDir);
    const res = engine.processMessage({
      message: "Add a 3-tier pricing table for our products",
      pageSlug: "home"
    });

    expect(res.sender).toBe("assistant");
    expect(res.proposal).toBeDefined();
    expect(res.proposal?.title).toContain("Pricing");
    expect(res.proposal?.patchValue.type).toBe("PricingTable");
    expect(res.proposal?.diffLines.some(l => l.type === "add" && l.content.includes("PricingTable"))).toBe(true);
    expect(res.quickActions?.length).toBeGreaterThan(0);
  });

  it("synthesizes FAQ accordion proposal when prompted with FAQ request", () => {
    const engine = new StudioCopilotEngine(testDir);
    const res = engine.processMessage({
      message: "Please add an FAQ section with common questions",
      pageSlug: "home"
    });

    expect(res.proposal).toBeDefined();
    expect(res.proposal?.patchValue.type).toBe("FAQ");
    expect(res.proposal?.diffLines.some(l => l.type === "add" && l.content.includes("FAQ"))).toBe(true);
  });

  it("applies proposal atomically and updates sitespec.yaml on disk", () => {
    const engine = new StudioCopilotEngine(testDir);
    const chatRes = engine.processMessage({
      message: "Add Pricing Table",
      pageSlug: "home"
    });

    expect(chatRes.proposal).toBeDefined();
    const applyRes = engine.applyProposal({
      proposalId: chatRes.proposal!.proposalId,
      proposal: chatRes.proposal!
    });

    expect(applyRes.success).toBe(true);
    const updatedYaml = fs.readFileSync(specPath, "utf8");
    expect(updatedYaml).toContain("PricingTable");
    expect(updatedYaml).toContain("pricing-tier");
    // Original hero section preserved
    expect(updatedYaml).toContain("hero-1");
  });
});


describe("Studio Copilot HTTP API Endpoints", () => {
  const testWorkspace = path.resolve(process.cwd(), "tmp/test-copilot-api");
  const specPath = path.join(testWorkspace, "sitespec.yaml");
  let server: any;

  beforeEach(() => {
    fs.mkdirSync(testWorkspace, { recursive: true });
    fs.writeFileSync(
      specPath,
      `
site:
  id: site-copilot-http
  name: Copilot HTTP Test
pages:
  home:
    slug: /
    sections:
      - id: hero-1
        type: Hero
        content:
          headline: "Welcome to Copilot"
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

  it("processes prompt via POST /api/studio/copilot/chat", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8985, workspaceDir: testWorkspace });

    const res = await fetch("http://127.0.0.1:8985/api/studio/copilot/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        message: "Add a 3-tier pricing table"
      })
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.message.sender).toBe("assistant");
    expect(data.message.proposal).toBeDefined();
    expect(data.message.proposal.title).toContain("Pricing");
  });

  it("applies proposal via POST /api/studio/copilot/apply", async () => {
    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8985, workspaceDir: testWorkspace });

    const chatRes = await fetch("http://127.0.0.1:8985/api/studio/copilot/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        message: "Add FAQ Accordion"
      })
    });

    const chatData = await chatRes.json();
    const proposal = chatData.message.proposal;

    const applyRes = await fetch("http://127.0.0.1:8985/api/studio/copilot/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        proposalId: proposal.proposalId,
        proposal
      })
    });

    expect(applyRes.status).toBe(200);
    const applyData = await applyRes.json();
    expect(applyData.success).toBe(true);

    const updatedSpec = fs.readFileSync(specPath, "utf8");
    expect(updatedSpec).toContain("FAQ");
    expect(updatedSpec).toContain("faq-section");
  });
});

describe("StudioCopilotEngine canonical SiteSpec v1 safety & SpecEditor enforcement", () => {
  const testWorkspace = path.resolve(process.cwd(), "tmp/test-copilot-canonical");
  const specPath = path.join(testWorkspace, "sitespec.yaml");
  let server: any;

  beforeEach(() => {
    fs.rmSync(testWorkspace, { recursive: true, force: true });
    fs.mkdirSync(testWorkspace, { recursive: true });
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

  it("applies canonical pricing, FAQ, social proof, contact, and dark palette proposals with valid schema, real hash, and preserved comments", () => {
    initializeSiteSpec({ name: "Canonical Co", outDir: testWorkspace });
    const beforeComments = fs.readFileSync(specPath, "utf8").split("\n").filter((l) => l.startsWith("#")).length;
    const engine = new StudioCopilotEngine(testWorkspace);

    for (const prompt of ["Add pricing table", "Add FAQ accordion", "Add social proof", "Add contact CTA", "Apply dark palette"]) {
      const chat = engine.processMessage({ message: prompt, pageSlug: "home" });
      expect(chat.proposal, prompt).toBeDefined();
      const applied = engine.applyProposal({ proposalId: chat.proposal!.proposalId, proposal: chat.proposal! });
      expect(applied.success, prompt).toBe(true);
      expect(applied.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      const raw = fs.readFileSync(specPath, "utf8");
      const result = validateSiteSpec(raw, { verifyContentHash: true });
      expect(result.errors, prompt).toEqual([]);
      expect(raw.split("\n").filter((l) => l.startsWith("#")).length).toBe(beforeComments);
    }
  });

  it("refuses applying a copilot proposal to an approved spec without confirmation, and enforces ETag conflict protection", async () => {
    fs.copyFileSync(REFERENCE_PROJECT_SPEC, specPath);
    const before = fs.readFileSync(specPath, "utf8");
    const staleEtag = etagOf(before);

    const { startStudioServer } = await import("../../src/studio/server.js");
    server = startStudioServer({ port: 8986, workspaceDir: testWorkspace });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));

    const chatRes = await fetch("http://127.0.0.1:8986/api/studio/copilot/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: testWorkspace, message: "Add FAQ accordion" })
    });
    const proposal = (await chatRes.json()).message.proposal;

    // 1. Approved spec refused with 409 APPROVAL_WOULD_BE_REVOKED
    const refused = await fetch("http://127.0.0.1:8986/api/studio/copilot/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: testWorkspace, proposalId: proposal.proposalId, proposal })
    });
    expect(refused.status).toBe(409);
    expect((await refused.json()).code).toBe("APPROVAL_WOULD_BE_REVOKED");
    expect(fs.readFileSync(specPath, "utf8")).toBe(before);

    // 2. Stale ETag refused with 409 CONFLICT
    const conflict = await fetch("http://127.0.0.1:8986/api/studio/copilot/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: testWorkspace, proposalId: proposal.proposalId, proposal, confirmRevokeApproval: true, ifMatch: "0000000000000000" })
    });
    expect(conflict.status).toBe(409);
    expect((await conflict.json()).code).toBe("CONFLICT");
    expect(fs.readFileSync(specPath, "utf8")).toBe(before);

    // 3. Confirmed with matching ETag succeeds, revokes approval, and stays valid
    const applied = await fetch("http://127.0.0.1:8986/api/studio/copilot/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceDir: testWorkspace, proposalId: proposal.proposalId, proposal, confirmRevokeApproval: true, ifMatch: staleEtag })
    });
    expect(applied.status).toBe(200);
    const appliedJson = await applied.json();
    expect(appliedJson.revokedApproval).toBe(true);
    expect(appliedJson.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(validateSiteSpec(fs.readFileSync(specPath, "utf8"), { verifyContentHash: true }).errors).toEqual([]);
  });
});
