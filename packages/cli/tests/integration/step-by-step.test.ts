import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

describe("Step-by-Step Granular Pipeline Commands Execution (US2)", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-step-"));
  });

  afterEach(() => {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  });

  it("should execute discovery, architecture, content, design, synthesize, and validate in sequence", async () => {
    const businessMd = path.join(tmpDir, "business.md");
    fs.writeFileSync(
      businessMd,
      "# Meridian Maritime Solutions\nOffshore shipping logistics, harbor piloting, and supply vessel coordination."
    );

    const engine = new WorkflowEngine({ cwd: tmpDir, approve: "LeadArchitect" });

    // Step 1: Discover
    const discOut = await engine.runDiscovery({ inputFile: businessMd });
    expect(discOut.length).toBe(1);
    expect(fs.existsSync(path.join(tmpDir, "business-profile.yaml"))).toBe(true);

    // Step 2: Architecture
    const archOut = await engine.runArchitecture();
    expect(archOut.length).toBe(1);
    expect(fs.existsSync(path.join(tmpDir, "architecture-blueprint.yaml"))).toBe(true);

    // Step 3: Content
    const contentOut = await engine.runContent();
    expect(contentOut.length).toBe(1);
    expect(fs.existsSync(path.join(tmpDir, "content-model.yaml"))).toBe(true);

    // Step 4: Design
    const designOut = await engine.runDesign();
    expect(designOut.length).toBe(1);
    expect(fs.existsSync(path.join(tmpDir, "design-system.yaml"))).toBe(true);

    // Step 5: Synthesize
    const synthOut = await engine.runSynthesize();
    expect(synthOut.length).toBe(1);
    expect(fs.existsSync(path.join(tmpDir, "site.spec.yaml"))).toBe(true);

    // Step 6: Validate
    const valOut = await engine.runValidation();
    expect(valOut.length).toBe(1);
  });
});

