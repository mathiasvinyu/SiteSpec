import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { StudioCopilotEngine } from "../../src/studio/copilot-engine.js";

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
