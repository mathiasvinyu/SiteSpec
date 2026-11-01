import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { WorkflowEngine } from "@sitespec/cli-orchestration";
import { runPipeline } from "@sitespec/cli-orchestration/dist/orchestrator/run-pipeline.js";

describe("E2E sitespec run Pipeline Execution", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-e2e-"));
  });

  afterEach(() => {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  });

  it("should run end-to-end pipeline from business description to Astro generation", async () => {
    const businessMd = path.join(tmpDir, "business.md");
    fs.writeFileSync(
      businessMd,
      "# Apex Wealth Management\nFull service financial planning, asset allocation, and tax advisory for private clients."
    );

    const engine = new WorkflowEngine({
      cwd: tmpDir,
      target: "astro",
      approve: "TestEngineer"
    });

    const result = await runPipeline(engine, {
      input: businessMd,
      target: "astro"
    });

    expect(result.success).toBe(true);
    expect(result.stagesCompleted).toEqual([
      "discovery",
      "architecture",
      "content",
      "design",
      "synthesis",
      "validation",
      "generation"
    ]);

    // Verify all 5 YAML artefacts exist on disk
    expect(fs.existsSync(path.join(tmpDir, "business-profile.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "architecture-blueprint.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "content-model.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "design-system.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "site.spec.yaml"))).toBe(true);

    // Verify Astro code generated in generated/astro/
    const astroDir = path.join(tmpDir, "generated/astro");
    expect(fs.existsSync(astroDir)).toBe(true);
    expect(fs.existsSync(path.join(astroDir, "astro.config.mjs"))).toBe(true);
  });
});

