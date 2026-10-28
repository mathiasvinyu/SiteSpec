import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { exportJsonSchema } from "../../src/schema/index.js";

describe("JSON Schema Draft 2020-12 Export Contract (User Story 4)", () => {
  it("exports a valid Draft 2020-12 JSON Schema matching contracts/sitespec.schema.json", () => {
    const exported = exportJsonSchema();
    const contractPath = path.resolve(
      process.cwd(),
      "specs/001-define-sitespec-v1/contracts/sitespec.schema.json"
    );
    const expected = JSON.parse(fs.readFileSync(contractPath, "utf8"));

    expect(exported.$schema).toBe("https://json-schema.org/draft/2020-12/schema");
    expect(exported.$id).toBe("https://schemas.sitespec.org/v1/sitespec.schema.json");
    expect(exported).toEqual(expected);
  });
});

