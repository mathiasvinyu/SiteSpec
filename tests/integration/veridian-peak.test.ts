import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateSiteSpec } from "../../src/validator/index.js";

const EXAMPLE_PATH = path.resolve(process.cwd(), "tests/fixtures/golden-veridian-peak.sitespec.yaml");

describe("Veridian Peak Advisory Golden Blueprint Validation (User Story 1 & 2)", () => {
  it("validates the complete Veridian Peak Advisory specification with zero errors and readyForGeneration: true", () => {
    const content = fs.readFileSync(EXAMPLE_PATH, "utf8");
    const result = validateSiteSpec(content, { verifyContentHash: true });

    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(result.readyForGeneration).toBe(true);
    expect(result.document?.site.name).toBe("Veridian Peak Advisory");
    expect(result.document?.contentModel.contentTypes).toHaveLength(5);
    expect(result.document?.pages).toHaveLength(8);
  });
});

