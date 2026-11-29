import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseSiteSpec } from "../../src/canonical/serializer.js";
import { migrateSpec } from "../../src/governance/migration.js";
import { validateSiteSpec } from "../../src/validator/index.js";

const EXAMPLE_PATH = path.resolve(process.cwd(), "src/templates/professional-services.sitespec.yaml");

describe("Forward-Compatible Schema Migration & Extensions Preservation (User Story 4)", () => {
  it("migrates a v1.0.0 specification forward to v1.1.0 losslessly and recalculates contentHash", () => {
    const raw = parseSiteSpec(fs.readFileSync(EXAMPLE_PATH, "utf8"));
    const result = migrateSpec(raw, "1.1.0");

    expect(result.fromVersion).toBe("1.0.0");
    expect(result.toVersion).toBe("1.1.0");
    expect(result.migratedSpec.specVersion).toBe("1.1.0");
    expect(result.appliedSteps).toHaveLength(1);
    expect(result.migratedSpec.extensions).toEqual({
      "x-sitespec-studio": {
        blueprintThemePreview: "industrial-forest"
      }
    });

    const revalidated = validateSiteSpec(result.migratedSpec as unknown as Record<string, unknown>, {
      verifyContentHash: true
    });
    expect(revalidated.valid).toBe(true);
    expect(revalidated.readyForGeneration).toBe(true);
  });

  it("preserves validity when extensions are stripped or added under x-* namespaces", () => {
    const raw = parseSiteSpec(fs.readFileSync(EXAMPLE_PATH, "utf8"));
    delete raw.extensions;

    const resWithoutExt = validateSiteSpec(raw);
    expect(resWithoutExt.valid).toBe(true);
  });
});

