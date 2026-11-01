import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

describe("Generation, Build and Deploy Execution (US3)", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-gen-"));
    const businessMd = path.join(tmpDir, "business.md");
    fs.writeFileSync(businessMd, "# Horizon Health\nPrimary and urgent healthcare services.");

    const engine = new WorkflowEngine({ cwd: tmpDir, approve: "ReleaseManager" });
    await engine.runDiscovery({ inputFile: businessMd });
    await engine.runArchitecture();
    await engine.runContent();
    await engine.runDesign();
    await engine.runSynthesize();
  });

  afterEach(() => {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  });

  it("should generate Astro target code", async () => {
    const engine = new WorkflowEngine({ cwd: tmpDir });
    const outs = await engine.runGeneration({ target: "astro", clean: true });
    expect(outs.length).toBe(1);
    expect(fs.existsSync(path.join(tmpDir, "generated/astro/astro.config.mjs"))).toBe(true);
  });

  it("should generate WordPress target bundle", async () => {
    const engine = new WorkflowEngine({ cwd: tmpDir });
    const outs = await engine.runGeneration({ target: "wordpress", clean: true });
    expect(outs.length).toBe(1);
    expect(fs.existsSync(path.join(tmpDir, "generated/wordpress"))).toBe(true);
  });
});

