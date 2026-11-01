import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import fs from "node:fs";

describe("CLI Visualizer Integration", () => {
  it("exports standalone HTML review bundle via CLI command", () => {
    const outPath = "dist/cli-test-review.html";
    if (fs.existsSync(outPath)) fs.unlinkSync(outPath);

    const output = execSync("node ./dist/cli/sitespec.js visualize examples/veridian-peak-advisory.sitespec.yaml --out dist/cli-test-review.html").toString();
    expect(output).toContain("Exported standalone review bundle");
    expect(fs.existsSync(outPath)).toBe(true);

    const html = fs.readFileSync(outPath, "utf-8");
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("SiteSpec Visualizer");
    expect(html).toContain("Architecture Sitemap");
  });
});

