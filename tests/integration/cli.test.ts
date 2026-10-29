import { describe, expect, it } from "vitest";
import { execSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";

describe("CLI Validate integration tests", () => {
  const cliPath = path.resolve(__dirname, "../../dist/cli/sitespec.js");
  const validSpecPath = path.resolve(__dirname, "../../examples/veridian-peak-advisory.sitespec.yaml");

  it("exits with status 0 on a valid specification", () => {
    const stdout = execSync(`node "${cliPath}" validate "${validSpecPath}"`, {
      encoding: "utf8"
    });
    expect(stdout).toContain("SiteSpec v1 Validation: PASS");
    expect(stdout).toContain("Errors: 0");
  });

  it("emits valid JSON when invoked with --json", () => {
    const stdout = execSync(`node "${cliPath}" validate "${validSpecPath}" --json`, {
      encoding: "utf8"
    });
    const parsed = JSON.parse(stdout);
    expect(parsed.valid).toBe(true);
    expect(Array.isArray(parsed.errors)).toBe(true);
    expect(parsed.errors.length).toBe(0);
  });

  it("exits with status 1 on an invalid specification file", () => {
    const tempInvalidPath = path.resolve(__dirname, "../fixtures/temp-invalid.sitespec.yaml");
    fs.writeFileSync(tempInvalidPath, "site: {}\nsitespec_version: '1.0.0'\n", "utf8");

    try {
      expect(() => {
        execSync(`node "${cliPath}" validate "${tempInvalidPath}"`, {
          encoding: "utf8",
          stdio: "pipe"
        });
      }).toThrow();
    } finally {
      if (fs.existsSync(tempInvalidPath)) {
        fs.unlinkSync(tempInvalidPath);
      }
    }
  });

  it("exits with non-zero when target file is missing", () => {
    expect(() => {
      execSync(`node "${cliPath}" validate non-existent-file.yaml`, {
        encoding: "utf8",
        stdio: "pipe"
      });
    }).toThrow();
  });
});

