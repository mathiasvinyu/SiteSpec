import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createSiteSpecProject } from "../src/index";

describe("createSiteSpecProject Scaffolder", () => {
  const testOutDir = path.resolve(process.cwd(), "tmp/test-create-sitespec-output");

  afterEach(() => {
    if (fs.existsSync(testOutDir)) {
      fs.rmSync(testOutDir, { recursive: true, force: true });
    }
  });

  it("scaffolds a clean blank starter website project with canonical sitespec and astro files", async () => {
    const result = await createSiteSpecProject({
      projectName: "my-test-agency",
      businessName: "Horizon Digital Partners",
      targetDir: testOutDir
    });

    expect(result.targetDir).toBe(testOutDir);
    expect(fs.existsSync(path.join(testOutDir, "sitespec.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(testOutDir, "package.json"))).toBe(true);
    expect(fs.existsSync(path.join(testOutDir, "README.md"))).toBe(true);
    expect(fs.existsSync(path.join(testOutDir, "astro.config.mjs"))).toBe(true);
    expect(fs.existsSync(path.join(testOutDir, "src/pages/index.astro"))).toBe(true);
    expect(result.generatedFilesCount).toBeGreaterThan(10);

    const specContent = fs.readFileSync(path.join(testOutDir, "sitespec.yaml"), "utf8");
    expect(specContent).toContain("Horizon Digital Partners");
    expect(specContent).toContain("status: draft");
  });

  it("rejects retired pre-made industry template names with a clear migration error", async () => {
    await expect(
      createSiteSpecProject({
        projectName: "retired-test",
        businessName: "Retired Template Co",
        template: "professional-services",
        targetDir: testOutDir
      })
    ).rejects.toThrow(/retired/i);
  });
});
