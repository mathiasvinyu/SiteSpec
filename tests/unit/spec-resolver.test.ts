import { describe, it, expect } from "vitest";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { resolveSpecFile } from "../../src/canonical/spec-resolver.js";

describe("resolveSpecFile", () => {
  it("returns the exact file path when pointing directly to a spec file", () => {
    const filePath = path.resolve("fixtures/reference-project/sitespec.yaml");
    expect(resolveSpecFile(filePath)).toBe(filePath);
  });

  it("resolves sitespec.yaml when pointing to a project directory", () => {
    const dirPath = path.resolve("fixtures/reference-project");
    const expected = path.resolve("fixtures/reference-project/sitespec.yaml");
    expect(resolveSpecFile(dirPath)).toBe(expected);
  });

  it("resolves sitespec.yml or sitespec.json in directory when yaml is absent", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-test-resolve-"));
    try {
      const jsonSpec = path.join(tmpDir, "sitespec.json");
      fs.writeFileSync(jsonSpec, "{}", "utf8");
      expect(resolveSpecFile(tmpDir)).toBe(jsonSpec);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("resolves custom name like *.sitespec.yaml in directory", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-test-custom-"));
    try {
      const customSpec = path.join(tmpDir, "my-app.sitespec.yaml");
      fs.writeFileSync(customSpec, "site: { name: 'Test' }", "utf8");
      expect(resolveSpecFile(tmpDir)).toBe(customSpec);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("throws a clear error if directory does not contain a spec file", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-empty-dir-"));
    try {
      expect(() => resolveSpecFile(tmpDir)).toThrow(
        /does not contain a specification file/
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("returns non-existent paths as-is to allow downstream not-found handling", () => {
    const notFound = path.resolve("non-existent-path.yaml");
    expect(resolveSpecFile(notFound)).toBe(notFound);
  });
});
